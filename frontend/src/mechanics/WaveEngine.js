import { GameConfig } from '../game/GameConfig.js';

export class WaveSignal {
  constructor({ id, sourceId, amplitude = 1.0, phase = 0, frequency = 4.0, k = 0.06, path = [], isSplit = false }) {
    this.id = id;
    this.sourceId = sourceId;
    this.amplitude = amplitude;
    this.phase = phase;
    this.frequency = frequency;
    this.k = k;
    this.path = path; // Array of { x, y }
    this.isSplit = isSplit;
  }

  evaluate(distance, time) {
    return this.amplitude * Math.sin(this.k * distance - this.frequency * time + this.phase);
  }
}

export class WaveEngine {
  constructor() {
    this.time = 0;
    this.waves = [];
    this.speedMultiplier = 1.0;
  }

  setSpeedMultiplier(mult) {
    this.speedMultiplier = mult;
  }

  setWaves(waves) {
    this.waves = waves;
  }

  update(dt) {
    this.time += dt * this.speedMultiplier;
  }

  render(ctx) {
    ctx.save();
    for (const wave of this.waves) {
      if (!wave.path || wave.path.length < 2) continue;
      const baseColor = wave.isSplit
        ? GameConfig.COLORS.INTERFEROMETER_VIOLET
        : GameConfig.COLORS.WAVE_CYAN;
      const accentColor = wave.isSplit
        ? GameConfig.COLORS.NEON_MAGENTA
        : GameConfig.COLORS.CANCEL_AQUA;

      const points = [];
      let totalDist = 0;
      for (let i = 0; i < wave.path.length - 1; i++) {
        const p0 = wave.path[i];
        const p1 = wave.path[i + 1];
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 1) continue;

        const nx = -dy / segLen;
        const ny = dx / segLen;
        const steps = Math.max(10, Math.floor(segLen / 5));

        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const x = p0.x + dx * t;
          const y = p0.y + dy * t;
          const dist = totalDist + segLen * t;
          const disp = wave.evaluate(dist, this.time) * 8.5;
          points.push({ x: x + nx * disp, y: y + ny * disp });
        }
        totalDist += segLen;
      }

      if (points.length < 2) continue;

      const tracePath = () => {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(points[i].x, points[i].y);
        }
      };

      // Pass 1: Wide outer neon bloom
      ctx.strokeStyle = accentColor;
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 5.5;
      ctx.globalAlpha = 0.28;
      tracePath();
      ctx.stroke();

      // Pass 2: Main vibrant wave beam
      ctx.strokeStyle = baseColor;
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2.8;
      ctx.globalAlpha = 0.92;
      tracePath();
      ctx.stroke();

      // Pass 3: Luminous white-hot inner filament
      ctx.strokeStyle = '#ffffff';
      ctx.shadowBlur = 4;
      ctx.lineWidth = 1.0;
      ctx.globalAlpha = 0.78;
      tracePath();
      ctx.stroke();
    }
    ctx.restore();
  }
}
