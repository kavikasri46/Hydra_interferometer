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
      isFinal: this.moveBudget.isFinal()
    });
  }

  update(dt) {
    if (!this.engine.state.isPlaying()) return;
    this.elapsedTime += dt;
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
    this.engine.systems.particles?.render(ctx);
  }
}
