import { GameConfig } from '../game/GameConfig.js';
import { STATES } from '../game/GameState.js';
import { CanalNetwork } from '../mechanics/CanalNetwork.js';
import { WaveSplitter } from '../mechanics/WaveSplitter.js';
import { InterferometerSystem } from '../mechanics/InterferometerSystem.js';
import { InterferenceCalculator } from '../mechanics/InterferenceCalculator.js';
import { WaveEngine } from '../mechanics/WaveEngine.js';
import { MoveBudget } from '../mechanics/MoveBudget.js';
import { FloodgateSystem } from '../mechanics/FloodgateSystem.js';
import { CollisionSystem } from '../mechanics/CollisionSystem.js';
import { InputManager } from '../systems/InputManager.js';

export class LevelScene {
  constructor(engine, levelData, callbacks = {}) {
    this.engine = engine;
    this.levelData = levelData;
    this.callbacks = callbacks;

    const diff = GameConfig.DIFFICULTIES[engine.state.difficulty] || GameConfig.DIFFICULTIES.medium;

    this.network = new CanalNetwork(levelData.nodes, levelData.edges);
    this.splitters = levelData.splitters.map((sp) => {
      const node = this.network.getNode(sp.nodeId);
      return new WaveSplitter({
        ...sp,
        x: node ? node.x : 0,
        y: node ? node.y : 0
      });
    });

    this.selectedSplitter = this.splitters[0] || null;
    if (this.selectedSplitter) this.selectedSplitter.selected = true;

    this.interferometer = new InterferometerSystem(this.network, this.splitters);
    this.calculator = new InterferenceCalculator(diff.tolerance);
    this.waveEngine = new WaveEngine();
    this.waveEngine.setSpeedMultiplier(diff.waveSpeed);

    const maxMoves = Math.max(2, Math.round(levelData.baseMoves * diff.moveMultiplier));
    this.moveBudget = new MoveBudget(maxMoves);
    this.floodgates = new FloodgateSystem(this.network, levelData.floodgates || []);
    this.collision = new CollisionSystem(this.network, this.splitters);

    this.elapsedTime = 0;
    this.guideTime = 0;
    this.showGuide = levelData.id === 1;
    this.cancelledTargets = new Set();
    this.lastAccuracy = 0;
    this.draggingSplitter = null;

    this.input = new InputManager(engine, {
      onPointerDown: (pos) => this.onPointerDown(pos),
      onPointerMove: (pos) => this.onPointerMove(pos),
      onPointerUp: (pos) => this.onPointerUp(pos),
      onDirectionalMove: (dx, dy) => this.onDirectionalMove(dx, dy),
      onRestart: () => this.callbacks.onRestart?.(),
      onPauseToggle: () => this.callbacks.onPauseToggle?.()
    });

    this.recalculate();
  }

  enter() {
    this.engine.systems.particles?.clear();
    this.emitHud();
  }

  exit() {
    this.input.destroy();
  }

  onPointerDown(pos) {
    const sp = this.collision.findSplitterAt(pos.x, pos.y);
    if (sp) {
      if (this.selectedSplitter) this.selectedSplitter.selected = false;
      this.selectedSplitter = sp;
      sp.selected = true;
      this.draggingSplitter = sp;
      return;
    }
    if (this.selectedSplitter) {
      const slot = this.collision.findNearestValidSlot(pos.x, pos.y, this.selectedSplitter.id, 36);
      if (slot) {
        this.moveSplitterToSlot(this.selectedSplitter, slot);
      }
    }
  }

  onPointerMove(pos) {
    if (!this.draggingSplitter) return;
    this.draggingSplitter.x = pos.x;
    this.draggingSplitter.y = pos.y;
  }

  onPointerUp(pos) {
    if (!this.draggingSplitter) return;
    const sp = this.draggingSplitter;
    this.draggingSplitter = null;
    const slot = this.collision.findNearestValidSlot(pos.x, pos.y, sp.id, 48);
    if (slot && slot.id !== sp.nodeId) {
      this.moveSplitterToSlot(sp, slot);
    } else {
      const orig = this.network.getNode(sp.nodeId);
      if (orig) sp.moveTo(orig);
    }
  }

  onDirectionalMove(dx, dy) {
    if (!this.selectedSplitter) return;
    const nextSlot = this.collision.findAdjacentSlotInDirection(
      this.selectedSplitter.nodeId,
      dx,
      dy,
      this.selectedSplitter.id
    );
    if (nextSlot) {
      this.moveSplitterToSlot(this.selectedSplitter, nextSlot);
    }
  }

  moveSplitterToSlot(splitter, slot) {
    if (this.moveBudget.isExhausted()) return;
    splitter.moveTo(slot);
    this.moveBudget.consumeMove();
    this.engine.systems.particles?.spawnRing(slot.x, slot.y, {
      color: GameConfig.COLORS.INTERFEROMETER_VIOLET,
      maxRadius: 46,
      life: 0.45
    });
    this.engine.systems.audio?.playSplitterMove();

    const gateChanged = this.floodgates.onMoveMade(this.moveBudget.consumed);
    if (gateChanged) {
      this.engine.systems.audio?.playWarning();
      this.engine.triggerShake(4, 0.2);
    }

    this.recalculate();
    this.emitHud();
    this.checkOutcome();
  }

  recalculate() {
    const { waves, targetArrivals } = this.interferometer.computeWavesAndTargets();
    this.waveEngine.setWaves(waves);

    let totalAcc = 0;
    const targets = this.network.getTargetNodes();
    for (const t of targets) {
      const arrivals = targetArrivals.get(t.id) || [];
      const res = this.calculator.evaluateTarget(arrivals);
      t.cancelled = res.cancelled;
      t.accuracy = res.accuracy;
      totalAcc += res.accuracy;

      if (res.cancelled && !this.cancelledTargets.has(t.id)) {
        this.cancelledTargets.add(t.id);
        const refunded = this.moveBudget.refundMove(1);
        this.engine.systems.particles?.burst(t.x, t.y, 20, GameConfig.COLORS.CANCEL_AQUA);
        this.engine.systems.audio?.playCancelSuccess();
        if (refunded > 0) {
          this.engine.systems.audio?.playMoveRefund();
        }
      } else if (!res.cancelled && this.cancelledTargets.has(t.id)) {
        this.cancelledTargets.delete(t.id);
      }
    }

    this.lastAccuracy = targets.length > 0 ? Math.round(totalAcc / targets.length) : 0;
  }

  checkOutcome() {
    const targets = this.network.getTargetNodes();
    const allCancelled = targets.length > 0 && targets.every((t) => t.cancelled);
    if (allCancelled) {
      for (const t of targets) {
        this.engine.systems.particles?.celebrationBurst(t.x, t.y);
      }
      this.engine.systems.audio?.playLevelComplete();
      this.engine.state.setState(STATES.LEVEL_COMPLETE);
      this.callbacks.onLevelComplete?.({
        levelId: this.levelData.id,
        accuracy: this.lastAccuracy,
        remainingMoves: this.moveBudget.remaining,
        targetsCompleted: targets.length,
        refunds: this.moveBudget.refunds,
        timeSeconds: this.elapsedTime
      });
      return;
    }

    if (this.moveBudget.isExhausted()) {
      this.engine.systems.audio?.playGameOver();
      this.engine.state.setState(STATES.GAME_OVER);
      this.callbacks.onGameOver?.({
        reason: 'Move budget exhausted before all destructive ripples were cancelled.',
        targetsCompleted: this.cancelledTargets.size,
        totalTargets: targets.length
      });
    }
  }

  toggleGuide() {
    this.showGuide = !this.showGuide;
    this.emitHud();
  }

  emitHud() {
    const targets = this.network.getTargetNodes();
    this.callbacks.onHudUpdate?.({
      levelId: this.levelData.id,
      title: this.levelData.title,
      difficulty: this.engine.state.difficulty,
      remainingMoves: this.moveBudget.remaining,
      maxMoves: this.moveBudget.maxMoves,
      refunds: this.moveBudget.refunds,
      completedTargets: this.cancelledTargets.size,
      totalTargets: targets.length,
      accuracy: this.lastAccuracy,
      isLow: this.moveBudget.isLow(),
      isFinal: this.moveBudget.isFinal(),
      showGuide: this.showGuide
    });
  }

  update(dt) {
    if (!this.engine.state.isPlaying()) return;
    this.elapsedTime += dt;
    this.guideTime += dt;
    this.engine.systems.animation?.update(dt, this.levelData.id);
    this.engine.systems.particles?.update(dt);
    this.network.update(dt);
    this.waveEngine.update(dt);
    this.floodgates.update(dt);
    for (const sp of this.splitters) {
      sp.update(dt);
    }
  }

  render(ctx) {
    this.engine.systems.animation?.renderBackground(ctx, this.levelData.id);
    this.network.render(ctx);
    this.waveEngine.render(ctx);
    this.floodgates.render(ctx);
    for (const sp of this.splitters) {
      sp.render(ctx);
    }
    if (this.showGuide) {
      this._renderGuideArrows(ctx);
    }
    this.engine.systems.particles?.render(ctx);
  }

  _renderGuideArrows(ctx) {
    if (!this.selectedSplitter) return;
    const sp = this.selectedSplitter;
    const allCancelled = this.network.getTargetNodes().every((t) => t.cancelled);
    if (allCancelled) return;

    ctx.save();
    const pulse = 0.72 + 0.28 * Math.sin(this.guideTime * 4.5);

    // On Level 1, highlight the exact tutorial destination slot with a direct arrow
    if (this.levelData.id === 1 && sp.nodeId !== 'slot2') {
      const dest = this.network.getNode('slot2');
      if (dest) {
        this._drawGlowArrow(ctx, sp.x, sp.y, dest.x, dest.y, '#ffe14d', 3.2, pulse);
        this._drawGuideBadge(ctx, (sp.x + dest.x) / 2, (sp.y + dest.y) / 2 - 22, 'Drag crystal or press ← / ↓', '#ffe14d');
      }
    } else {
      // On any level with Guide active, draw directional arrows to reachable adjacent slots
      const dirs = [
        { dx: -1, dy: 0, label: '←' },
        { dx: 1, dy: 0, label: '→' },
        { dx: 0, dy: -1, label: '↑' },
        { dx: 0, dy: 1, label: '↓' }
      ];
      const shown = new Set();
      for (const d of dirs) {
        const slot = this.collision.findAdjacentSlotInDirection(sp.nodeId, d.dx, d.dy, sp.id);
        if (slot && !shown.has(slot.id)) {
          shown.add(slot.id);
          this._drawGlowArrow(ctx, sp.x, sp.y, slot.x, slot.y, '#00ffaa', 2.2, pulse * 0.85);
          this._drawGuideBadge(
            ctx,
            sp.x + (slot.x - sp.x) * 0.5,
            sp.y + (slot.y - sp.y) * 0.5 - 12,
            d.label,
            '#00ffaa'
          );
        }
      }
    }

    // Point a pulsing caution arrow toward uncancelled target zones
    for (const t of this.network.getTargetNodes()) {
      if (t.cancelled) continue;
      const offsetY = Math.sin(this.guideTime * 5) * 4;
      this._drawGlowArrow(ctx, t.x, t.y + 52 + offsetY, t.x, t.y + 28, '#ff2e93', 2.4, pulse);
      this._drawGuideBadge(ctx, t.x, t.y + 66, 'CANCEL WAVE', '#ff2e93');
    }

    ctx.restore();
  }

  _drawGlowArrow(ctx, x1, y1, x2, y2, color, width = 2.6, alpha = 0.9) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 12) return;
    const ux = dx / len;
    const uy = dy / len;
    const startX = x1 + ux * 20;
    const startY = y1 + uy * 20;
    const endX = x2 - ux * 20;
    const endY = y2 - uy * 20;
    if (Math.hypot(endX - startX, endY - startY) < 8) return;

    const angle = Math.atan2(dy, dx);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.lineWidth = width;

    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -this.guideTime * 36;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Arrowhead
    const headLen = 10;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - headLen * Math.cos(angle - Math.PI / 6), endY - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(endX - headLen * Math.cos(angle + Math.PI / 6), endY - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _drawGuideBadge(ctx, x, y, text, color) {
    ctx.save();
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    const padX = 8;
    const w = ctx.measureText(text).width + padX * 2;
    const h = 20;
    ctx.fillStyle = 'rgba(3, 10, 26, 0.85)';
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
    } else {
      ctx.rect(x - w / 2, y - h / 2, w, h);
    }
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }
}
