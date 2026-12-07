import { STATES } from '../game/GameState.js';
import { GameConfig } from '../game/GameConfig.js';

export class UIManager {
  constructor(rootEl, engine, levelManager, saveManager, scoreManager) {
    this.root = rootEl;
    this.engine = engine;
    this.levelManager = levelManager;
    this.saveManager = saveManager;
    this.scoreManager = scoreManager;
    this.hudData = null;
    this.resultData = null;
  }

  renderLoadingScreen(onComplete) {
    const stages = [
      { at: 0, text: 'Igniting Quantum Core...' },
      { at: 24, text: 'Calibrating Bioluminescent Canals...' },
      { at: 52, text: 'Synchronizing Phase Splitters...' },
      { at: 78, text: 'Charging Interference Harmonics...' },
      { at: 96, text: 'Resonance Lock Ready!' }
    ];

    this.root.innerHTML = `
      <div class="screen loading-screen" id="loading-screen">
        <div class="panel loading-panel">
          <div class="glow-badge">G0890 • Quantum Aqueduct Engine</div>
          <div class="hydra-emblem">
            <div class="hydra-ring outer"></div>
            <div class="hydra-ring mid"></div>
            <div class="hydra-ring inner"></div>
            <div class="hydra-core"></div>
          </div>
          <div class="title-logo">HYDRA INTERFEROMETER</div>
          <p class="subtitle">Luminous Wave-Cancellation Puzzle</p>

          <div class="loading-wave-bars" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
          </div>

          <div class="loading-progress-meta">
            <span class="loading-status" id="loading-status">${stages[0].text}</span>
            <span class="loading-percent" id="loading-percent">0%</span>
          </div>
          <div class="loading-track">
            <div class="loading-fill" id="loading-fill"></div>
          </div>

          <div class="loading-color-chips" aria-hidden="true">
            <span class="color-orb" style="background:#00f5ff;box-shadow:0 0 12px #00f5ff;"></span>
            <span class="color-orb" style="background:#b266ff;box-shadow:0 0 12px #b266ff;"></span>
            <span class="color-orb" style="background:#ff2e93;box-shadow:0 0 12px #ff2e93;"></span>
            <span class="color-orb" style="background:#ffbe0b;box-shadow:0 0 12px #ffbe0b;"></span>
            <span class="color-orb" style="background:#00ffaa;box-shadow:0 0 12px #00ffaa;"></span>
          </div>

          <button class="btn btn-secondary" id="btn-skip-load" style="width:100%;font-size:0.85rem;padding:10px 14px;">
            Enter Confluence Now ▸
          </button>
        </div>
      </div>
    `;

    const fillEl = this.root.querySelector('#loading-fill');
    const percentEl = this.root.querySelector('#loading-percent');
    const statusEl = this.root.querySelector('#loading-status');
    const screenEl = this.root.querySelector('#loading-screen');
    const skipBtn = this.root.querySelector('#btn-skip-load');

    let finished = false;
    let rafId = null;
    const durationMs = 2400;
    const startTime = performance.now();

    const finish = () => {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      screenEl.classList.add('fade-out');
      setTimeout(() => {
        onComplete?.();
      }, 360);
    };

    skipBtn.onclick = finish;

    const tick = (now) => {
      if (finished) return;
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / durationMs);
      // Smooth ease-out cubic progress curve
      const eased = 1 - Math.pow(1 - raw, 2.2);
      const pct = Math.min(100, Math.round(eased * 100));

      fillEl.style.width = `${pct}%`;
      percentEl.textContent = `${pct}%`;

      let stageText = stages[0].text;
      for (const s of stages) {
        if (pct >= s.at) stageText = s.text;
      }
      statusEl.textContent = stageText;

      if (raw >= 1) {
        skipBtn.textContent = 'Entering Confluence...';
        skipBtn.classList.add('btn-aqua');
        setTimeout(finish, 420);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
  }

  renderMainMenu() {
    const progress = this.saveManager.loadLocal();
    const diff = this.engine.state.difficulty;
    this.root.innerHTML = `
      <div class="screen">
        <div class="panel">
          <div class="glow-badge">G0890 • Wave Interference</div>
          <div class="title-logo">HYDRA INTERFEROMETER</div>
          <p class="subtitle">Braided Delta Wave-Cancellation Puzzle</p>
          <div class="btn-stack">
            <button class="btn btn-aqua" id="btn-start">▶ Start Game (Level ${progress.lastPlayedLevel || 1})</button>
            <button class="btn" id="btn-levels">✦ Level Selection (5 Aqueducts)</button>
            <button class="btn btn-secondary" id="btn-tutorial">◈ How to Play / Tutorial</button>
            <button class="btn btn-secondary" id="btn-diff">⚡ Difficulty: ${GameConfig.DIFFICULTIES[diff].label}</button>
            <button class="btn btn-secondary" id="btn-mute">${this.engine.systems.audio?.muted ? '🔇 Unmute Audio' : '🔊 Mute Audio'}</button>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector('#btn-start').onclick = () => this.onStartLevel?.(progress.lastPlayedLevel || 1);
    this.root.querySelector('#btn-levels').onclick = () => this.renderLevelSelect();
    this.root.querySelector('#btn-tutorial').onclick = () => this.renderTutorial();
    this.root.querySelector('#btn-diff').onclick = () => {
      const order = ['easy', 'medium', 'hard'];
      const next = order[(order.indexOf(this.engine.state.difficulty) + 1) % order.length];
      this.engine.state.difficulty = next;
      this.renderMainMenu();
    };
    this.root.querySelector('#btn-mute').onclick = () => {
      if (this.engine.systems.audio) {
        this.engine.systems.audio.muted = !this.engine.systems.audio.muted;
      }
      this.renderMainMenu();
    };
  }

  renderLevelSelect() {
    const progress = this.saveManager.loadLocal();
    const levels = this.levelManager.getAllLevels();
    const cards = levels.map((lvl) => {
      const unlocked = progress.unlockedLevels.includes(lvl.id);
      const best = progress.bestScores?.[lvl.id] || 0;
      return `
        <div class="level-card ${unlocked ? '' : 'locked'}" data-id="${lvl.id}">
          <div style="display:flex;justify-content:space-between;">
            <strong>L${lvl.id}: ${lvl.title}</strong>
            <span>${unlocked ? (best > 0 ? `Best: ${best}` : lvl.difficultyLabel) : '🔒 Locked'}</span>
          </div>
          <div style="font-size:0.78rem;opacity:0.8;margin-top:4px;">${lvl.description}</div>
        </div>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="screen">
        <div class="panel">
          <div class="title-logo" style="font-size:1.4rem;">SELECT AQUEDUCT</div>
          <div class="level-grid">${cards}</div>
          <button class="btn btn-secondary" id="btn-back" style="width:100%;">Back to Menu</button>
        </div>
      </div>
    `;
    this.root.querySelectorAll('.level-card:not(.locked)').forEach((el) => {
      el.onclick = () => this.onStartLevel?.(Number(el.dataset.id));
    });
    this.root.querySelector('#btn-back').onclick = () => this.renderMainMenu();
  }

  renderTutorial() {
    this.root.innerHTML = `
      <div class="screen">
        <div class="panel" style="text-align:left;">
          <div class="title-logo" style="font-size:1.3rem;text-align:center;">HOW TO PLAY</div>
          <p style="font-size:0.85rem;line-height:1.45;margin:12px 0;">
            1. <strong>Wave Sources</strong> send cyan ripples through braided canals.<br/><br/>
            2. <strong>Wave-Splitters</strong> (violet crystals) shift wave phase. Drag them or use Arrow/WASD keys to move between glowing slots.<br/><br/>
            3. <strong>Destructive Interference</strong> occurs when two waves meet in opposite phase (180°), cancelling the ripple at the target zone.<br/><br/>
            4. <strong>Move Budget & Refunds:</strong> Each valid move costs 1 move. Exact cancellation refunds +1 move!<br/><br/>
            5. <strong>Silted Floodgates</strong> periodically block canals—route around them!
          </p>
          <button class="btn" id="btn-tut-back" style="width:100%;">Got It</button>
        </div>
      </div>
    `;
    this.root.querySelector('#btn-tut-back').onclick = () => this.renderMainMenu();
  }

  renderHUD(data) {
    this.hudData = data;
    const moveClass = data.isFinal ? 'hud-danger' : data.isLow ? 'hud-warning' : '';
    this.root.innerHTML = `
      <div class="hud-bar">
        <div class="hud-stat"><span>L${data.levelId}</span><strong>${data.difficulty.toUpperCase()}</strong></div>
        <div class="hud-stat"><span>Moves</span><strong class="${moveClass}">${data.remainingMoves}/${data.maxMoves}</strong></div>
        <div class="hud-stat"><span>Targets</span><strong>${data.completedTargets}/${data.totalTargets}</strong></div>
        <div class="hud-stat"><span>Accuracy</span><strong>${data.accuracy}%</strong></div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-secondary" id="hud-restart" style="padding:6px 10px;font-size:0.75rem;">↻</button>
          <button class="btn btn-secondary" id="hud-pause" style="padding:6px 10px;font-size:0.75rem;">⏸</button>
        </div>
      </div>
    `;
    this.root.querySelector('#hud-restart').onclick = () => this.onRestart?.();
    this.root.querySelector('#hud-pause').onclick = () => this.onPauseToggle?.();
  }

  renderPauseMenu() {
    this.root.innerHTML = `
      <div class="screen">
        <div class="panel">
          <div class="title-logo" style="font-size:1.5rem;">PAUSED</div>
          <div class="btn-stack" style="margin-top:14px;">
            <button class="btn" id="btn-resume">Resume</button>
            <button class="btn btn-secondary" id="btn-p-restart">Restart Level</button>
            <button class="btn btn-secondary" id="btn-p-menu">Main Menu</button>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector('#btn-resume').onclick = () => this.onPauseToggle?.();
    this.root.querySelector('#btn-p-restart').onclick = () => this.onRestart?.();
    this.root.querySelector('#btn-p-menu').onclick = () => {
      this.engine.state.setState(STATES.MAIN_MENU);
      this.onReturnToMenu?.();
      this.renderMainMenu();
    };
  }

  renderLevelComplete(result, levelData) {
    const isFinal = levelData.id >= this.levelManager.getTotalLevels();
    this.root.innerHTML = `
      <div class="screen">
        <div class="panel">
          <div class="glow-badge">${isFinal ? 'All Aqueducts Harmonized' : 'Target Zone Cancelled'}</div>
          <div class="title-logo" style="font-size:1.45rem;">${isFinal ? 'GRAND VICTORY!' : 'CONFLUENCE RESTORED'}</div>
          <p class="subtitle" style="margin-bottom:8px;">${levelData.title}</p>
          <div class="star-glow" style="font-size:1.75rem;margin-bottom:10px;">${'★'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)}</div>
          <p style="font-size:0.86rem;margin-bottom:10px;">
            Score: <strong style="color:#00f5ff;">${result.score}</strong> | Accuracy: <strong style="color:#00ffaa;">${result.accuracy}%</strong> | Moves Left: <strong style="color:#ffe14d;">${result.remainingMoves}</strong>
          </p>
          <p style="font-size:0.78rem;color:#00ffaa;margin-bottom:16px;text-shadow:0 0 10px rgba(0,255,170,0.4);">${levelData.concept}</p>
          <div class="btn-stack">
            ${!isFinal ? `<button class="btn btn-aqua" id="btn-next">Next Level (L${levelData.id + 1}) ▸</button>` : ''}
            <button class="btn btn-secondary" id="btn-replay">↻ Replay Level</button>
            <button class="btn btn-secondary" id="btn-lc-menu">Main Menu</button>
          </div>
        </div>
      </div>
    `;
    const nextBtn = this.root.querySelector('#btn-next');
    if (nextBtn) nextBtn.onclick = () => this.onStartLevel?.(levelData.id + 1);
    this.root.querySelector('#btn-replay').onclick = () => this.onStartLevel?.(levelData.id);
    this.root.querySelector('#btn-lc-menu').onclick = () => {
      this.engine.state.setState(STATES.MAIN_MENU);
      this.onReturnToMenu?.();
      this.renderMainMenu();
    };
  }

  renderGameOver(info, levelId) {
    this.root.innerHTML = `
      <div class="screen">
        <div class="panel">
          <div class="glow-badge" style="color:#ff3366;border-color:rgba(255,51,102,0.6);background:rgba(255,51,102,0.12);box-shadow:0 0 14px rgba(255,51,102,0.35);">Resonance Overload</div>
          <div class="title-logo" style="font-size:1.5rem;background:linear-gradient(90deg,#ff3366,#ffbe0b,#ff2e93);-webkit-background-clip:text;filter:drop-shadow(0 0 14px rgba(255,51,102,0.6));">AQUEDUCT OVERFLOW</div>
          <p class="subtitle">${info.reason}</p>
          <p style="font-size:0.85rem;margin-bottom:16px;">Targets Cancelled: <strong style="color:#ffbe0b;">${info.targetsCompleted}/${info.totalTargets}</strong></p>
          <div class="btn-stack">
            <button class="btn" id="btn-go-retry">↻ Retry Level</button>
            <button class="btn btn-secondary" id="btn-go-menu">Main Menu</button>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector('#btn-go-retry').onclick = () => this.onStartLevel?.(levelId);
    this.root.querySelector('#btn-go-menu').onclick = () => {
      this.engine.state.setState(STATES.MAIN_MENU);
      this.onReturnToMenu?.();
      this.renderMainMenu();
    };
  }
}
