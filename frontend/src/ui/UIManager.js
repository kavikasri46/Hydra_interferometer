import { STATES } from '../game/GameState.js';
import { GameConfig } from '../game/GameConfig.js';
import { Loader3D } from './Loader3D.js';

export class UIManager {
  constructor(rootEl, engine, levelManager, saveManager, scoreManager) {
    this.root = rootEl;
    this.engine = engine;
    this.levelManager = levelManager;
    this.saveManager = saveManager;
    this.scoreManager = scoreManager;
    this.hudData = null;
    this.resultData = null;
    this.activeLoader3D = null;
  }

  renderLoadingScreen(onComplete) {
    const stages = [
      { at: 0, text: 'Igniting 3D Quantum Core...' },
      { at: 24, text: 'Calibrating Bioluminescent Canals...' },
      { at: 52, text: 'Synchronizing Phase Splitters...' },
      { at: 78, text: 'Charging Interference Harmonics...' },
      { at: 96, text: 'Resonance Lock Ready!' }
    ];

    if (this.activeLoader3D) {
      this.activeLoader3D.destroy();
      this.activeLoader3D = null;
    }

    this.root.innerHTML = `
      <div class="screen loading-screen" id="loading-screen">
        <div class="panel loading-panel">
          <div class="glow-badge">G0890 • 3D Quantum Aqueduct Engine</div>
          <div class="loader-3d-wrap">
            <canvas class="loader-3d-canvas" id="loader-3d-canvas" width="220" height="196"></canvas>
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

    const canvas3d = this.root.querySelector('#loader-3d-canvas');
    if (canvas3d) {
      this.activeLoader3D = new Loader3D(canvas3d);
      this.activeLoader3D.start();
    }

    const fillEl = this.root.querySelector('#loading-fill');
    const percentEl = this.root.querySelector('#loading-percent');
    const statusEl = this.root.querySelector('#loading-status');
    const screenEl = this.root.querySelector('#loading-screen');
    const skipBtn = this.root.querySelector('#btn-skip-load');

    let finished = false;
    let rafId = null;
    const durationMs = 2600;
    const startTime = performance.now();

    const finish = () => {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      screenEl.classList.add('fade-out');
      setTimeout(() => {
        if (this.activeLoader3D) {
          this.activeLoader3D.destroy();
          this.activeLoader3D = null;
        }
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
        <div class="panel tutorial-panel">
          <div class="glow-badge" style="display:table;margin:0 auto 8px;">Visual Arrow Guide</div>
          <div class="title-logo" style="font-size:1.38rem;text-align:center;">HOW TO PLAY</div>

          <div class="tutorial-grid">
            <!-- Step 1: Wave Flow Arrows -->
            <div class="tut-card">
              <div class="tut-diagram">
                <svg width="88" height="62" viewBox="0 0 88 62">
                  <defs>
                    <marker id="arr-cyan" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 Z" fill="#00f5ff" />
                    </marker>
                  </defs>
                  <circle cx="18" cy="31" r="10" fill="#00f5ff" opacity="0.9" />
                  <circle cx="18" cy="31" r="14" fill="none" stroke="#00f5ff" stroke-width="1.5" opacity="0.5" />
                  <path d="M32 31 Q 44 21, 54 31 T 74 31" fill="none" stroke="#00f5ff" stroke-width="2.5" marker-end="url(#arr-cyan)" />
                  <circle cx="78" cy="31" r="6" fill="none" stroke="#ff3366" stroke-width="2" />
                </svg>
              </div>
              <div class="tut-text">
                <h4>1. Follow Wave Flow <span class="tut-arrow-inline">➔</span></h4>
                <p>Glowing cyan sources pulse waves along canal arrows toward pulsing crimson target rings.</p>
              </div>
            </div>

            <!-- Step 2: Move Crystal with Arrows / Drag -->
            <div class="tut-card">
              <div class="tut-diagram">
                <svg width="88" height="62" viewBox="0 0 88 62">
                  <defs>
                    <marker id="arr-gold" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 Z" fill="#ffe14d" />
                    </marker>
                  </defs>
                  <polygon points="22,18 33,31 22,44 11,31" fill="#b266ff" stroke="#ffe14d" stroke-width="2" />
                  <path d="M36 31 L62 31" stroke="#ffe14d" stroke-width="2.5" stroke-dasharray="4 3" marker-end="url(#arr-gold)" />
                  <circle cx="72" cy="31" r="10" fill="rgba(0,245,255,0.2)" stroke="#00f5ff" stroke-width="2" stroke-dasharray="3 2" />
                </svg>
              </div>
              <div class="tut-text">
                <h4>2. Shift Crystals via Arrows <span class="tut-arrow-inline">⇄</span></h4>
                <p>Drag violet crystals into open glowing slots, or use directional keys:</p>
                <div class="keycap-cluster">
                  <span class="keycap">←</span><span class="keycap">↑</span><span class="keycap">↓</span><span class="keycap">→</span>
                  <span class="keycap">W</span><span class="keycap">A</span><span class="keycap">S</span><span class="keycap">D</span>
                </div>
              </div>
            </div>

            <!-- Step 3: Destructive Interference -->
            <div class="tut-card">
              <div class="tut-diagram">
                <svg width="88" height="62" viewBox="0 0 88 62">
                  <defs>
                    <marker id="arr-mag" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 Z" fill="#ff2e93" />
                    </marker>
                  </defs>
                  <path d="M8 18 L34 28" stroke="#00f5ff" stroke-width="2.3" marker-end="url(#arr-cyan)" />
                  <path d="M8 44 L34 34" stroke="#ff2e93" stroke-width="2.3" marker-end="url(#arr-mag)" />
                  <circle cx="52" cy="31" r="13" fill="rgba(0,255,170,0.22)" stroke="#00ffaa" stroke-width="2.5" />
                  <path d="M46 31 L50 35 L58 26" fill="none" stroke="#00ffaa" stroke-width="2.5" stroke-linecap="round" />
                  <text x="73" y="35" fill="#00ffaa" font-size="11" font-weight="bold">180°</text>
                </svg>
              </div>
              <div class="tut-text">
                <h4>3. Cancel Opposite Waves <span class="tut-arrow-inline">✓</span></h4>
                <p>When a cyan wave and a π-shifted violet wave meet (180°), they cancel out and turn the target aqua!</p>
              </div>
            </div>

            <!-- Step 4: Refunds & Floodgate Reroute -->
            <div class="tut-card">
              <div class="tut-diagram">
                <svg width="88" height="62" viewBox="0 0 88 62">
                  <defs>
                    <marker id="arr-aqua" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                      <path d="M0,0 L6,3 L0,6 Z" fill="#00ffaa" />
                    </marker>
                  </defs>
                  <rect x="34" y="14" width="12" height="16" rx="2" fill="#3a1024" stroke="#ff3366" stroke-width="2" />
                  <line x1="12" y1="22" x2="32" y2="22" stroke="#ff3366" stroke-width="2" stroke-dasharray="3 2" />
                  <path d="M12 44 Q 44 54, 74 36" fill="none" stroke="#00ffaa" stroke-width="2.4" marker-end="url(#arr-aqua)" />
                  <text x="54" y="20" fill="#ffe14d" font-size="10" font-weight="bold">+1 MV</text>
                </svg>
              </div>
              <div class="tut-text">
                <h4>4. Refunds & Floodgates <span class="tut-arrow-inline">↱</span></h4>
                <p>Each cancellation refunds <strong style="color:#ffe14d;">+1 move</strong>. Watch for red floodgates and route along open arrows!</p>
              </div>
            </div>
          </div>

          <div class="btn-stack">
            <button class="btn btn-aqua" id="btn-tut-play">▶ Play Guided Level 1</button>
            <button class="btn btn-secondary" id="btn-tut-back">Back to Menu</button>
          </div>
        </div>
      </div>
    `;
    this.root.querySelector('#btn-tut-play').onclick = () => this.onStartLevel?.(1);
    this.root.querySelector('#btn-tut-back').onclick = () => this.renderMainMenu();
  }

  renderHUD(data) {
    this.hudData = data;
    const moveClass = data.isFinal ? 'hud-danger' : data.isLow ? 'hud-warning' : '';
    const guideClass = data.showGuide ? 'hud-btn-active' : '';
    this.root.innerHTML = `
      <div class="hud-bar">
        <div class="hud-stat"><span>L${data.levelId}</span><strong>${data.difficulty.toUpperCase()}</strong></div>
        <div class="hud-stat"><span>Moves</span><strong class="${moveClass}">${data.remainingMoves}/${data.maxMoves}</strong></div>
        <div class="hud-stat"><span>Targets</span><strong>${data.completedTargets}/${data.totalTargets}</strong></div>
        <div class="hud-stat"><span>Accuracy</span><strong>${data.accuracy}%</strong></div>
        <div style="display:flex;gap:5px;">
          <button class="btn btn-secondary ${guideClass}" id="hud-guide" title="Toggle Arrow Guide" style="padding:6px 9px;font-size:0.78rem;">?</button>
          <button class="btn btn-secondary" id="hud-restart" title="Restart" style="padding:6px 9px;font-size:0.78rem;">↻</button>
          <button class="btn btn-secondary" id="hud-pause" title="Pause" style="padding:6px 9px;font-size:0.78rem;">⏸</button>
        </div>
      </div>
    `;
    this.root.querySelector('#hud-guide').onclick = () => this.onGuideToggle?.();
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
