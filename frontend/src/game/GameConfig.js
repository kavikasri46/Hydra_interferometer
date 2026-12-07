export const GameConfig = {
  GAME_ID: 'G0890',
  GAME_TITLE: 'Hydra Interferometer',
  LOGICAL_WIDTH: 540,
  LOGICAL_HEIGHT: 960,
  TARGET_FPS: 60,
  COLORS: {
    DEEP_OCEAN: '#041322',
    CANAL_TURQUOISE: '#0d7c8c',
    CANAL_DARK: '#073b4c',
    WAVE_CYAN: '#22e6ff',
    WAVE_ROYAL: '#2d6bff',
    INTERFEROMETER_VIOLET: '#9d5cff',
    CANCEL_AQUA: '#2ef2b8',
    BUDGET_AMBER: '#ffb84d',
    REWARD_GOLD: '#ffd700',
    DANGER_CRIMSON: '#ff3b5c',
    WHITE: '#f4fbff'
  },
  DIFFICULTIES: {
    easy: {
      label: 'Easy',
      moveMultiplier: 1.4,
      tolerance: 0.25,
      waveSpeed: 0.85,
      assistEnabled: true
    },
    medium: {
      label: 'Medium',
      moveMultiplier: 1.0,
      tolerance: 0.15,
      waveSpeed: 1.0,
      assistEnabled: true
    },
    hard: {
      label: 'Hard',
      moveMultiplier: 0.8,
      tolerance: 0.08,
      waveSpeed: 1.2,
      assistEnabled: false
    }
  }
};
