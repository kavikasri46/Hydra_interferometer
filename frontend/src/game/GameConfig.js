export const GameConfig = {
  GAME_ID: 'G0890',
  GAME_TITLE: 'Hydra Interferometer',
  LOGICAL_WIDTH: 540,
  LOGICAL_HEIGHT: 960,
  TARGET_FPS: 60,
  COLORS: {
    DEEP_OCEAN: '#030a18',
    ABYSSAL_INDIGO: '#081230',
    CANAL_TURQUOISE: '#00d4e6',
    CANAL_DARK: '#062c43',
    WAVE_CYAN: '#00f5ff',
    WAVE_ROYAL: '#3b82f6',
    INTERFEROMETER_VIOLET: '#b266ff',
    NEON_MAGENTA: '#ff2e93',
    CANCEL_AQUA: '#00ffaa',
    BUDGET_AMBER: '#ffbe0b',
    REWARD_GOLD: '#ffe14d',
    DANGER_CRIMSON: '#ff3366',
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
