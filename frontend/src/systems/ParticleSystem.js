export class ParticleSystem {
  constructor(maxParticles = 220) {
    this.maxParticles = maxParticles;
    this.particles = [];
    this.rings = [];
  }

  spawn(x, y, opts = {}) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    const life = opts.life ?? 1.5 + Math.random() * 1.5;
    this.particles.push({
      x,
      y,
      vx: opts.vx ?? (Math.random() - 0.5) * 20,
      vy: opts.vy ?? -10 - Math.random() * 25,
      radius: opts.radius ?? 1.5 + Math.random() * 2.8,
      alpha: opts.alpha ?? 0.85,
      life,
      maxLife: life,
      color: opts.color ?? '#00f5ff',
      glow: opts.glow ?? true,
      halo: opts.halo ?? true
    });
  }

  spawnRing(x, y, opts = {}) {
    this.rings.push({
      x,
      y,
      radius: opts.startRadius ?? 10,
      maxRadius: opts.maxRadius ?? 68,
      life: opts.life ?? 0.65,
      maxLife: opts.life ?? 0.65,
      color: opts.color ?? '#00ffaa',
      lineWidth: opts.lineWidth ?? 3
    });
  }

  clear() {
    this.particles.length = 0;
    this.rings.length = 0;
  }

  celebrationBurst(x, y) {
    const palette = ['#00f5ff', '#b266ff', '#ff2e93', '#00ffaa', '#ffe14d'];
    palette.forEach((color, idx) => {
      this.spawnRing(x, y, {
        color,
        maxRadius: 60 + idx * 22,
        life: 0.7 + idx * 0.1
      });
    });
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.2;
      const speed = 55 + Math.random() * 140;
      this.spawn(x, y, {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2.2 + Math.random() * 3.5,
        life: 0.8 + Math.random() * 0.7,
        color: palette[i % palette.length],
        glow: true,
        halo: true
      });
    }
  }

  burst(x, y, count = 24, color = '#00ffaa') {
    this.spawnRing(x, y, { color, maxRadius: 72, life: 0.6 });
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 40 + Math.random() * 105;
      this.spawn(x, y, {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3.5,
        life: 0.55 + Math.random() * 0.65,
        color,
        glow: true,
        halo: true
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.99;
      p.vy *= 0.99;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const r of this.rings) {
      const progress = 1 - Math.max(0, r.life / r.maxLife);
      const currRadius = r.radius + (r.maxRadius - r.radius) * progress;
      ctx.globalAlpha = (1 - progress) * 0.85;
      ctx.strokeStyle = r.color;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = r.lineWidth * (1 - progress * 0.6);
      ctx.beginPath();
      ctx.arc(r.x, r.y, currRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of this.particles) {
      const ratio = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = p.alpha * ratio;
      if (p.halo) {
        const haloR = p.radius * 2.8;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloR);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.32, p.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.shadowBlur = 0;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.glow ? 12 : 0;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
