export class Loader3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rafId = null;
    this.running = false;
    this.time = 0;
    this.tiltX = 0;
    this.tiltY = 0;

    this.particles = Array.from({ length: 24 }, (_, i) => {
      const palette = ['#00f5ff', '#b266ff', '#ff2e93', '#00ffaa', '#ffe14d'];
      return {
        angle: (Math.PI * 2 * i) / 24,
        radius: 68 + (i % 3) * 14,
        inclination: ((i % 5) - 2) * 0.38,
        speed: 0.9 + (i % 4) * 0.28,
        size: 1.8 + (i % 3) * 0.9,
        color: palette[i % palette.length]
      };
    });

    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      this.tiltY = nx * 0.45;
      this.tiltX = ny * 0.45;
    };
    window.addEventListener('pointermove', this._onPointerMove);
  }

  start() {
    if (this.running) return;
    this.running = true;
    let last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.time += dt;
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  destroy() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('pointermove', this._onPointerMove);
  }

  _rotate3D(p, rx, ry, rz) {
    // Rotate X
    let y = p.y * Math.cos(rx) - p.z * Math.sin(rx);
    let z = p.y * Math.sin(rx) + p.z * Math.cos(rx);
    let x = p.x;
    // Rotate Y
    const x2 = x * Math.cos(ry) + z * Math.sin(ry);
    const z2 = -x * Math.sin(ry) + z * Math.cos(ry);
    x = x2;
    z = z2;
    // Rotate Z
    const x3 = x * Math.cos(rz) - y * Math.sin(rz);
    const y3 = x * Math.sin(rz) + y * Math.cos(rz);
    return { x: x3, y: y3, z };
  }

  _project(p, cx, cy, fov = 290) {
    const scale = fov / (fov + p.z + 180);
    return {
      x: cx + p.x * scale,
      y: cy + p.y * scale,
      scale,
      z: p.z
    };
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    ctx.clearRect(0, 0, w, h);

    // Ambient central 3D aura
    const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, 108);
    aura.addColorStop(0, 'rgba(0, 245, 255, 0.42)');
    aura.addColorStop(0.42, 'rgba(178, 102, 255, 0.24)');
    aura.addColorStop(0.75, 'rgba(255, 46, 147, 0.12)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, Math.PI * 2);
    ctx.fill();

    // 3D Gyroscope Rings
    const rings = [
      { r: 82, rx: 0.9 + this.time * 0.8 + this.tiltX, ry: this.time * 0.6 + this.tiltY, rz: 0.2, color: '#00f5ff' },
      { r: 69, rx: -0.7 + this.time * 0.5, ry: 0.8 - this.time * 1.1 + this.tiltY, rz: 0.6, color: '#ff2e93' },
      { r: 56, rx: 0.4 - this.time * 0.9 + this.tiltX, ry: 0.3 + this.time * 0.7, rz: -0.5, color: '#00ffaa' }
    ];

    // Collect renderables for painter's depth sorting
    const backItems = [];
    const frontItems = [];

    for (const ring of rings) {
      const segs = 44;
      for (let i = 0; i < segs; i++) {
        const a0 = (Math.PI * 2 * i) / segs;
        const a1 = (Math.PI * 2 * (i + 1)) / segs;
        const p0 = this._rotate3D({ x: Math.cos(a0) * ring.r, y: Math.sin(a0) * ring.r, z: 0 }, ring.rx, ring.ry, ring.rz);
        const p1 = this._rotate3D({ x: Math.cos(a1) * ring.r, y: Math.sin(a1) * ring.r, z: 0 }, ring.rx, ring.ry, ring.rz);
        const avgZ = (p0.z + p1.z) * 0.5;
        const item = {
          type: 'seg',
          p0: this._project(p0, cx, cy),
          p1: this._project(p1, cx, cy),
          color: ring.color,
          z: avgZ
        };
        if (avgZ > 0) backItems.push(item);
        else frontItems.push(item);
      }
    }

    // Orbiting 3D particles
    for (const pt of this.particles) {
      const a = pt.angle + this.time * pt.speed;
      const raw = {
        x: Math.cos(a) * pt.radius,
        y: Math.sin(a) * Math.sin(pt.inclination) * pt.radius,
        z: Math.sin(a) * Math.cos(pt.inclination) * pt.radius
      };
      const rot = this._rotate3D(raw, this.tiltX, this.tiltY, 0);
      const proj = this._project(rot, cx, cy);
      const item = { type: 'orb', proj, size: pt.size, color: pt.color, z: rot.z };
      if (rot.z > 0) backItems.push(item);
      else frontItems.push(item);
    }

    const drawRingAndOrbs = (list) => {
      list.sort((a, b) => b.z - a.z);
      for (const it of list) {
        if (it.type === 'seg') {
          const depthAlpha = Math.max(0.22, Math.min(0.95, 0.62 - it.z / 170));
          ctx.save();
          ctx.globalAlpha = depthAlpha;
          ctx.strokeStyle = it.color;
          ctx.shadowColor = it.color;
          ctx.shadowBlur = it.z < 0 ? 12 : 4;
          ctx.lineWidth = it.z < 0 ? 2.4 : 1.3;
          ctx.beginPath();
          ctx.moveTo(it.p0.x, it.p0.y);
          ctx.lineTo(it.p1.x, it.p1.y);
          ctx.stroke();
          ctx.restore();
        } else if (it.type === 'orb') {
          const r = it.size * it.proj.scale * 2.6;
          const g = ctx.createRadialGradient(it.proj.x, it.proj.y, 0, it.proj.x, it.proj.y, r);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.35, it.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.save();
          ctx.globalAlpha = it.z < 0 ? 0.95 : 0.45;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(it.proj.x, it.proj.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    // Draw back half of rings & orbs
    drawRingAndOrbs(backItems);

    // 3D Octahedron Crystal Core
    const bob = Math.sin(this.time * 2.4) * 4;
    const rx = 0.45 + Math.sin(this.time * 0.7) * 0.25 + this.tiltX;
    const ry = this.time * 1.25 + this.tiltY;
    const rz = Math.cos(this.time * 0.5) * 0.2;
    const S = 38;
    const verts3D = [
      { x: 0, y: -S * 1.25, z: 0 }, // 0 top
      { x: S, y: 0, z: 0 },         // 1 right
      { x: 0, y: 0, z: S },         // 2 front
      { x: -S, y: 0, z: 0 },        // 3 left
      { x: 0, y: 0, z: -S },        // 4 back
      { x: 0, y: S * 1.25, z: 0 }   // 5 bottom
    ].map((v) => {
      const r = this._rotate3D(v, rx, ry, rz);
      r.y += bob;
      return r;
    });

    const projVerts = verts3D.map((v) => this._project(v, cx, cy));

    const faces = [
      { idx: [0, 1, 2], color: 'rgba(0, 245, 255, 0.42)', edge: '#00f5ff' },
      { idx: [0, 2, 3], color: 'rgba(178, 102, 255, 0.42)', edge: '#b266ff' },
      { idx: [0, 3, 4], color: 'rgba(255, 46, 147, 0.36)', edge: '#ff2e93' },
      { idx: [0, 4, 1], color: 'rgba(0, 255, 170, 0.38)', edge: '#00ffaa' },
      { idx: [5, 2, 1], color: 'rgba(59, 130, 246, 0.42)', edge: '#00f5ff' },
      { idx: [5, 3, 2], color: 'rgba(255, 46, 147, 0.42)', edge: '#ff2e93' },
      { idx: [5, 4, 3], color: 'rgba(178, 102, 255, 0.36)', edge: '#b266ff' },
      { idx: [5, 1, 4], color: 'rgba(0, 255, 170, 0.40)', edge: '#ffe14d' }
    ];

    // Sort faces back-to-front by average Z
    const sortedFaces = faces
      .map((f) => {
        const zAvg = (verts3D[f.idx[0]].z + verts3D[f.idx[1]].z + verts3D[f.idx[2]].z) / 3;
        return { ...f, zAvg };
      })
      .sort((a, b) => b.zAvg - a.zAvg);

    ctx.save();
    for (const f of sortedFaces) {
      const pA = projVerts[f.idx[0]];
      const pB = projVerts[f.idx[1]];
      const pC = projVerts[f.idx[2]];

      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.lineTo(pC.x, pC.y);
      ctx.closePath();

      ctx.fillStyle = f.color;
      ctx.fill();

      ctx.strokeStyle = f.edge;
      ctx.shadowColor = f.edge;
      ctx.shadowBlur = f.zAvg < 0 ? 14 : 6;
      ctx.lineWidth = f.zAvg < 0 ? 1.8 : 1.0;
      ctx.stroke();
    }

    // Inner white-hot glowing core
    const coreGrad = ctx.createRadialGradient(cx, cy + bob * 0.6, 1, cx, cy + bob * 0.6, 15);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.45, '#00f5ff');
    coreGrad.addColorStop(1, 'rgba(178, 102, 255, 0)');
    ctx.fillStyle = coreGrad;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(cx, cy + bob * 0.6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw front half of rings & orbs
    drawRingAndOrbs(frontItems);
  }
}
