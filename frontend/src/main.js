import { GameEngine } from './game/GameEngine.js';
import { STATES } from './game/GameState.js';
import { ParticleSystem } from './systems/ParticleSystem.js';
import { AnimationManager } from './systems/AnimationManager.js';
import { AudioManager } from './systems/AudioManager.js';
import { LevelManager } from './systems/LevelManager.js';
import { ScoreManager } from './systems/ScoreManager.js';
import { SaveManager } from './systems/SaveManager.js';
import { LevelScene } from './scenes/LevelScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { UIManager } from './ui/UIManager.js';

const canvas = document.getElementById('game-canvas');
const uiRoot = document.getElementById('ui-layer');

const engine = new GameEngine(canvas);
const particles = new ParticleSystem();
const animation = new AnimationManager(particles);
const audio = new AudioManager();
const levelManager = new LevelManager();
const scoreManager = new ScoreManager();
const defaultApiUrl =
  typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')
    ? '/api'
    : '';
const apiUrl =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
  (typeof window !== 'undefined' && window.__HYDRA_API_URL__) ||
  defaultApiUrl;
const saveManager = new SaveManager(apiUrl);
const menuScene = new MenuScene();

engine.systems = { particles, animation, audio };

const ui = new UIManager(uiRoot, engine, levelManager, saveManager, scoreManager);

function startLevel(levelId) {
  const levelData = levelManager.getLevel(levelId);
  engine.state.currentLevelId = levelData.id;
  engine.state.setState(STATES.PLAYING);

  const scene = new LevelScene(engine, levelData, {
    onHudUpdate: (hud) => ui.renderHUD(hud),
    onRestart: () => startLevel(levelData.id),
    onPauseToggle: () => {
      if (engine.state.isPlaying()) {
        engine.state.setState(STATES.PAUSED);
        ui.renderPauseMenu();
      } else if (engine.state.isPaused()) {
        engine.state.setState(STATES.PLAYING);
        if (ui.hudData) ui.renderHUD(ui.hudData);
      }
    },
    onLevelComplete: (info) => {
      const score = scoreManager.calculateScore(info);
      const stars = scoreManager.calculateStars(info.accuracy, info.remainingMoves);

      const prog = saveManager.loadLocal();
      if (!prog.completedLevels.includes(levelData.id)) {
        prog.completedLevels.push(levelData.id);
      }
      const nextId = levelData.id + 1;
      if (nextId <= levelManager.getTotalLevels() && !prog.unlockedLevels.includes(nextId)) {
        prog.unlockedLevels.push(nextId);
      }
      prog.bestScores[levelData.id] = Math.max(prog.bestScores[levelData.id] || 0, score);
      prog.lastPlayedLevel = Math.min(nextId, levelManager.getTotalLevels());
      prog.totalScore = Object.values(prog.bestScores).reduce((a, b) => a + b, 0);

      saveManager.syncProgress(prog);
      saveManager.submitScore({
        playerId: prog.playerId,
        levelId: levelData.id,
        difficulty: engine.state.difficulty,
        completedTargets: info.targetsCompleted,
        remainingMoves: info.remainingMoves,
        exactCancellationCount: info.targetsCompleted,
        accuracy: info.accuracy,
        score,
        completionTime: Math.round(info.timeSeconds)
      });

      ui.renderLevelComplete({ ...info, score, stars }, levelData);
    },
    onGameOver: (info) => {
      ui.renderGameOver(info, levelData.id);
    }
  });

  engine.setScene(scene);
}

ui.onStartLevel = (id) => startLevel(id);
ui.onRestart = () => startLevel(engine.state.currentLevelId);
ui.onReturnToMenu = () => engine.setScene(menuScene);
ui.onGuideToggle = () => {
  if (engine.activeScene && typeof engine.activeScene.toggleGuide === 'function') {
    engine.activeScene.toggleGuide();
  }
};
ui.onPauseToggle = () => {
  if (engine.state.isPlaying()) {
    engine.state.setState(STATES.PAUSED);
    ui.renderPauseMenu();
  } else if (engine.state.isPaused()) {
    engine.state.setState(STATES.PLAYING);
    if (ui.hudData) ui.renderHUD(ui.hudData);
  }
};

engine.setScene(menuScene);
engine.start();
engine.state.setState(STATES.BOOT);
ui.renderLoadingScreen(() => {
  engine.state.setState(STATES.MAIN_MENU);
  ui.renderMainMenu();
});
