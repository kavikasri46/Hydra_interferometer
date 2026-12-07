import { GameConfig } from '../game/GameConfig.js';

export class MenuScene {
  constructor() {
    this.time = 0;
    this.orbs = Array.from({ length: 34 }, (_, i) => {
      const palette = ['#00f5ff', '#b266ff', '#ff2e93', '#00ffaa', '#ffe14d'];
      return {
        x: Math.random() * GameConfig.LOGICAL_WIDTH,
        y: Math.random() * GameConfig.LOGICAL_HEIGHT,
        r: 2 + Math.random() * 4.5,
        vy: -14 - Math.random() * 26,
        vx: (Math.random() - 0.5) * 14,
        phase: Math.random() * Math.PI * 2,
        color: palette[i % palette.length]
      };
    });

    this.ripples = [
      { x: 140, y: 240, phase: 0, color: '#00f5ff' },
      { x: 400, y: 310, phase: 1.7, color: '#ff2e93' },
      { x: 270, y: 740, phase: 3.1, color: '#00ffaa' }
    ];
  }

  update(dt) {
    this.time += dt;
    const w = GameConfig.LOGICAL_WIDTH;
    const h = GameConfig.LOGICAL_HEIGHT;

    for (const orb of this.orbs) {
      orb.x += (orb.vx + Math.sin(this.time * 1.3 + orb.phase) * 8) * dt;
      orb.y += orb.vy * dt;
      if (orb.y < -20) {
        orb.y = h + 20;
        orb.x = Math.random() * w;
      }
      if (orb.x < -20) orb.x = w + 20;
      if (orb.x > w + 20) orb.x = -20;
    }
  }

  render(ctx) {
    const w = GameConfig.LOGICAL_WIDTH;
    const h = GameConfig.LOGICAL_HEIGHT;

    // Deep luminous abyssal gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#03081a');
    bg.addColorStop(0.5, '#071436');
    bg.addColorStop(1, '#040a1e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Glowing aurora nebula blobs
    this._drawGlowBlob(ctx, w * 0.22, h * 0.24 + Math.sin(this.time * 0.6) * 24, 210, 'rgba(0, 245, 255, 0.20)');
    this._drawGlowBlob(ctx, w * 0.78, h * 0.34 + Math.cos(this.time * 0.5) * 28, 230, 'rgba(178, 102, 255, 0.20)');
    this._drawGlowBlob(ctx, w * 0.5, h * 0.78 + Math.sin(this.time * 0.7) * 20, 240, 'rgba(255, 46, 147, 0.16)');
    this._drawGlowBlob(ctx, w * 0.2, h * 0.75, 170, 'rgba(0, 255, 170, 0.14)');

    // Faint glowing harmonic grid
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.08)';
    ctx.lineWidth = 1;
    const step = 45;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();

    // Expanding interference ripples
    ctx.save();
    for (const r of this.ripples) {
      for (let k = 0; k < 3; k++) {
        const progress = ((this.time * 0.45 + r.phase + k * 0.33) % 1);
        const radius = 16 + progress * 140;
        ctx.globalAlpha = (1 - progress) * 0.45;
        ctx.strokeStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Multi-layered glowing wave ribbons across canvas
    const ribbons = [
      { yBase: h * 0.19, amp: 24, freq: 0.018, speed: 2.2, color: '#00f5ff', alpha: 0.65 },
      { yBase: h * 0.22, amp: 20, freq: 0.022, speed: -1.9, color: '#b266ff', alpha: 0.6 },
      { yBase: h * 0.78, amp: 26, freq: 0.016, speed: 1.7, color: '#ff2e93', alpha: 0.6 },
      { yBase: h * 0.82, amp: 18, freq: 0.024, speed: -2.4, color: '#00ffaa', alpha: 0.55 }
    ];

    for (const rib of ribbons) {
      this._drawGlowingWave(ctx, w, rib);
    }

    // Floating bioluminescent orbs
    ctx.save();
    for (const orb of this.orbs) {
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 3 + orb.phase);
      const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r * 3.4);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.28, orb.color);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = pulse * 0.85;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawGlowBlob(ctx, x, y, radius, color) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawGlowingWave(ctx, width, rib) {
    ctx.save();
    ctx.beginPath();
    for (let x = 0; x <= width; x += 6) {
      const y =
        rib.yBase +
        Math.sin(x * rib.freq + this.time * rib.speed) * rib.amp +
        Math.cos(x * rib.freq * 0.5 - this.time * rib.speed * 0.7) * (rib.amp * 0.45);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    // Outer neon bloom
    ctx.strokeStyle = rib.color;
    ctx.shadowColor = rib.color;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4;
    ctx.globalAlpha = rib.alpha * 0.65;
    ctx.stroke();

    // Inner bright core
    ctx.shadowBlur = 6;
    ctx.strokeStyle = '#f4fbff';
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = rib.alpha * 0.85;
    ctx.stroke();
    ctx.restore();
  }
}
