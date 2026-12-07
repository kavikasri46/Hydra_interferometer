export const STATES = {
  BOOT: 'BOOT',
  MAIN_MENU: 'MAIN_MENU',
  TUTORIAL: 'TUTORIAL',
  LEVEL_SELECT: 'LEVEL_SELECT',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  FINAL_VICTORY: 'FINAL_VICTORY'
};

export class GameState {
  constructor() {
    this.current = STATES.BOOT;
    this.previous = null;
    this.difficulty = 'medium';
    this.currentLevelId = 1;
    this.listeners = new Set();
  }

  setState(nextState) {
    if (this.current === nextState) return;
    this.previous = this.current;
    this.current = nextState;
    for (const cb of this.listeners) {
      cb(this.current, this.previous);
    }
  }

  onChange(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  isPlaying() {
    return this.current === STATES.PLAYING;
  }

  isPaused() {
    return this.current === STATES.PAUSED;
  }
}
