const STORAGE_KEY = 'hydra_interferometer_save_v1';

export class SaveManager {
  constructor(apiUrl = '') {
    this.apiUrl = apiUrl;
  }

  getPlayerId() {
    let id = localStorage.getItem('hydra_player_id');
    if (!id) {
      id = 'player_' + Math.random().toString(36).slice(2, 11);
      localStorage.setItem('hydra_player_id', id);
    }
    return id;
  }

  loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return {
      playerId: this.getPlayerId(),
      unlockedLevels: [1],
      completedLevels: [],
      bestScores: {},
      lastPlayedLevel: 1,
      totalScore: 0
    };
  }

  saveLocal(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }

  async syncProgress(progress) {
    this.saveLocal(progress);
    if (!this.apiUrl) return;
    try {
      await fetch(`${this.apiUrl}/progress/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(progress)
      });
    } catch {
      // offline fallback
    }
  }

  async submitScore(scorePayload) {
    if (!this.apiUrl) return;
    try {
      await fetch(`${this.apiUrl}/scores/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scorePayload)
      });
    } catch {
      // offline fallback
    }
  }
}
