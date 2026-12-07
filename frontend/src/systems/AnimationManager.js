import { GameConfig } from '../game/GameConfig.js';

export class AnimationManager {
  constructor(particleSystem) {
    this.time = 0;
    this.particles = particleSystem;
    this.ambientTimer = 0;
    this.themes = {
      1: {
        bgTop: '#030b1e',
        bgMid: '#071f3d',
        bgBottom: '#06334c',
        accent: '#00f5ff',
        secondary: '#00ffaa',
        stone: '#134c66'
      },
      2: {
        bgTop: '#050b24',
        bgMid: '#0d2352',
        bgBottom: '#0c3b5e',
        accent: '#3b82f6',
        secondary: '#ff2e93',
        stone: '#1a4273'
      },
      3: {
        bgTop: '#090922',
        bgMid: '#181847',
        bgBottom: '#1c2f5c',
        accent: '#b266ff',
        secondary: '#00f5ff',
        stone: '#2d2666'
      },
      4: {
        bgTop: '#08111f',
        bgMid: '#15283d',
        bgBottom: '#1a3c42',
        accent: '#ffbe0b',
        secondary: '#ff3366',
        stone: '#2a4a52'
      },
      5: {
        bgTop: '#050821',
        bgMid: '#101f4a',
        bgBottom: '#0b3b4a',
        accent: '#00ffaa',
        secondary: '#b266ff',
        stone: '#1f4263'
      }
    };
  }

  update(dt, levelId = 1) {
    this.time += dt;
    this.ambientTimer += dt;
    if (this.ambientTimer > 0.08) {
      this.ambientTimer = 0;
      const theme = this.themes[levelId] || this.themes[1];
      const useSecondary = Math.random() > 0.55;
      this.particles.spawn(
        Math.random() * GameConfig.LOGICAL_WIDTH,
        GameConfig.LOGICAL_HEIGHT + 10,
        {
          vx: (Math.random() - 0.5) * 16,
          vy: -20 - Math.random() * 28,
          radius: 1.4 + Math.random() * 2.4,
          alpha: 0.6,
          life: 4 + Math.random() * 3,
          color: useSecondary ? theme.secondary : theme.accent,
          halo: true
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
    grad.addColorStop(0.55, theme.bgMid);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Glowing radial nebula blooms
    ctx.save();
    this._drawRadialGlow(ctx, w * 0.25, h * 0.25 + Math.sin(this.time * 0.5) * 18, 220, theme.accent, 0.14);
    this._drawRadialGlow(ctx, w * 0.78, h * 0.7 + Math.cos(this.time * 0.45) * 20, 240, theme.secondary, 0.13);

    // Subtle geometric harmonic grid
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.06;
    const grid = 45;
    for (let x = 0; x <= w; x += grid) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += grid) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Parallax luminous aqueduct arches
    ctx.strokeStyle = theme.stone;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.42;
    for (let i = 0; i < 6; i++) {
      const y = 110 + i * 150 + Math.sin(this.time * 0.5 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y - 38, w * 0.66, y + 38, w, y);
      ctx.stroke();
    }

    // Flowing glowing water caustics
    ctx.strokeStyle = theme.accent;
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.14;
    for (let i = 0; i < 8; i++) {
      const offset = (this.time * 28 + i * 120) % (h + 100) - 50;
      ctx.beginPath();
      ctx.moveTo(20, offset);
      ctx.quadraticCurveTo(w * 0.5, offset + Math.sin(this.time * 1.2 + i) * 26, w - 20, offset);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawRadialGlow(ctx, x, y, radius, hexColor, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, hexColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
