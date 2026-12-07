export class ParticleSystem {
  constructor(maxParticles = 140) {
    this.maxParticles = maxParticles;
    this.particles = [];
  }

  spawn(x, y, opts = {}) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    this.particles.push({
      x,
      y,
      vx: opts.vx ?? (Math.random() - 0.5) * 20,
      vy: opts.vy ?? -10 - Math.random() * 25,
      radius: opts.radius ?? 1.5 + Math.random() * 2.5,
      alpha: opts.alpha ?? 0.7,
      life: opts.life ?? 1.5 + Math.random() * 1.5,
      maxLife: opts.life ?? 2.0,
      color: opts.color ?? '#22e6ff',
      glow: opts.glow ?? false
    });
  }

  burst(x, y, count = 18, color = '#2ef2b8') {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 35 + Math.random() * 85;
      this.spawn(x, y, {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3,
        life: 0.6 + Math.random() * 0.6,
        color,
        glow: true
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const ratio = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = p.alpha * ratio;
      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
