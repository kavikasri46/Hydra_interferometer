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
      const baseColor = wave.isSplit ? GameConfig.COLORS.INTERFEROMETER_VIOLET : GameConfig.COLORS.WAVE_CYAN;

      ctx.strokeStyle = baseColor;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = baseColor;
      ctx.shadowBlur = 10;

      let totalDist = 0;
      ctx.beginPath();
      for (let i = 0; i < wave.path.length - 1; i++) {
        const p0 = wave.path[i];
        const p1 = wave.path[i + 1];
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 1) continue;

        const nx = -dy / segLen;
        const ny = dx / segLen;
        const steps = Math.max(8, Math.floor(segLen / 6));

        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const x = p0.x + dx * t;
          const y = p0.y + dy * t;
          const dist = totalDist + segLen * t;
          const disp = wave.evaluate(dist, this.time) * 8;
          const wx = x + nx * disp;
          const wy = y + ny * disp;

          if (i === 0 && s === 0) {
            ctx.moveTo(wx, wy);
          } else {
            ctx.lineTo(wx, wy);
          }
        }
        totalDist += segLen;
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}
