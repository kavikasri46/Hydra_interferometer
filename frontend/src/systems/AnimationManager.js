import { GameConfig } from '../game/GameConfig.js';

export class AnimationManager {
  constructor(particleSystem) {
    this.time = 0;
    this.particles = particleSystem;
    this.ambientTimer = 0;
    this.themes = {
      1: { bgTop: '#041322', bgBottom: '#072a3d', accent: '#22e6ff', stone: '#12384a' },
      2: { bgTop: '#051629', bgBottom: '#0a3347', accent: '#2d6bff', stone: '#163f54' },
      3: { bgTop: '#081226', bgBottom: '#132642', accent: '#9d5cff', stone: '#1d2d4a' },
      4: { bgTop: '#061722', bgBottom: '#0f2e33', accent: '#ffb84d', stone: '#1a3b3e' },
      5: { bgTop: '#070e24', bgBottom: '#181e47', accent: '#2ef2b8', stone: '#202652' }
    };
  }

  update(dt, levelId = 1) {
    this.time += dt;
    this.ambientTimer += dt;
    if (this.ambientTimer > 0.12) {
      this.ambientTimer = 0;
      const theme = this.themes[levelId] || this.themes[1];
      this.particles.spawn(
        Math.random() * GameConfig.LOGICAL_WIDTH,
        GameConfig.LOGICAL_HEIGHT + 10,
        {
          vx: (Math.random() - 0.5) * 14,
          vy: -18 - Math.random() * 22,
          radius: 1.2 + Math.random() * 2,
          alpha: 0.45,
          life: 4 + Math.random() * 3,
          color: theme.accent
        }
      );
    }
  }

  renderBackground(ctx, levelId = 1) {
    const w = GameConfig.LOGICAL_WIDTH;
    const h = GameConfig.LOGICAL_HEIGHT;
    const theme = this.themes[levelId] || this.themes[1];

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Parallax braided delta aqueduct arches
    ctx.save();
    ctx.strokeStyle = theme.stone;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 6; i++) {
      const y = 120 + i * 150 + Math.sin(this.time * 0.4 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y - 35, w * 0.66, y + 35, w, y);
      ctx.stroke();
    }

    // Subtle flowing water caustics
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < 8; i++) {
      const offset = (this.time * 24 + i * 120) % (h + 100) - 50;
      ctx.beginPath();
      ctx.moveTo(20, offset);
      ctx.quadraticCurveTo(w * 0.5, offset + Math.sin(this.time + i) * 24, w - 20, offset);
      ctx.stroke();
    }
    ctx.restore();
  }
}
