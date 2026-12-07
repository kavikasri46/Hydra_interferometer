import { GameConfig } from '../game/GameConfig.js';

export class CanalNetwork {
  constructor(nodes = [], edges = []) {
    this.nodes = new Map();
    for (const n of nodes) {
      this.nodes.set(n.id, { ...n });
    }
    this.edges = edges.map((e) => ({ ...e, blocked: Boolean(e.blocked) }));
    this.time = 0;
  }

  getNode(id) {
    return this.nodes.get(id);
  }

  getSlotNodes() {
    return Array.from(this.nodes.values()).filter((n) => n.type === 'slot');
  }

  getTargetNodes() {
    return Array.from(this.nodes.values()).filter((n) => n.type === 'target');
  }

  getSourceNodes() {
    return Array.from(this.nodes.values()).filter((n) => n.type === 'source');
  }

  getNeighbors(nodeId) {
    const result = [];
    for (const edge of this.edges) {
      if (edge.blocked) continue;
      if (edge.from === nodeId) result.push(edge.to);
    }
    return result;
  }

  update(dt) {
    this.time += dt;
  }

  render(ctx) {
    ctx.save();

    // Draw glowing canal beds
    for (const edge of this.edges) {
      const a = this.nodes.get(edge.from);
      const b = this.nodes.get(edge.to);
      if (!a || !b) continue;

      // Outer luminous rim
      ctx.shadowColor = edge.blocked ? GameConfig.COLORS.DANGER_CRIMSON : GameConfig.COLORS.WAVE_CYAN;
      ctx.shadowBlur = edge.blocked ? 10 : 14;
      ctx.strokeStyle = edge.blocked ? '#381224' : GameConfig.COLORS.CANAL_DARK;
      ctx.lineWidth = 24;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Inner water channel
      ctx.shadowBlur = edge.blocked ? 6 : 12;
      ctx.strokeStyle = edge.blocked ? 'rgba(255, 51, 102, 0.35)' : 'rgba(0, 212, 230, 0.52)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      if (!edge.blocked) {
        // Flowing neon current stream
        ctx.shadowColor = GameConfig.COLORS.WAVE_CYAN;
        ctx.shadowBlur = 10;
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 16]);
        ctx.lineDashOffset = -this.time * 48;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Traveling glowing energy beads & directional flow chevron along canal
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const angle = Math.atan2(dy, dx);
        for (let k = 0; k < 2; k++) {
          const t = ((this.time * 0.38 + k * 0.5) % 1);
          const px = a.x + dx * t;
          const py = a.y + dy * t;
          ctx.fillStyle = '#d8fbff';
          ctx.shadowColor = GameConfig.COLORS.WAVE_CYAN;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle glowing direction chevron at canal midpoint
        const mx = a.x + dx * 0.5;
        const my = a.y + dy * 0.5;
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(angle);
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.72)';
        ctx.shadowColor = GameConfig.COLORS.WAVE_CYAN;
        ctx.shadowBlur = 8;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.lineTo(4, 0);
        ctx.lineTo(-4, 5);
        ctx.stroke();
        ctx.restore();
      } else {
        // Blocked hazard pulse line
        ctx.strokeStyle = 'rgba(255, 51, 102, 0.65)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 8]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Draw nodes with rich glowing visuals
    for (const node of this.nodes.values()) {
      if (node.type === 'source') {
        const pulse = 1 + 0.14 * Math.sin(this.time * 4);
        // Outer aura
        ctx.shadowColor = GameConfig.COLORS.WAVE_CYAN;
        ctx.shadowBlur = 22;
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 19 * pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Core orb
        const grad = ctx.createRadialGradient(node.x - 3, node.y - 3, 2, node.x, node.y, 15);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, GameConfig.COLORS.WAVE_CYAN);
        grad.addColorStop(1, GameConfig.COLORS.WAVE_ROYAL);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 14, 0, Math.PI * 2);
        ctx.fill();
      } else if (node.type === 'slot') {
        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.rotate(this.time * 0.7);
        ctx.shadowColor = GameConfig.COLORS.INTERFEROMETER_VIOLET;
        ctx.shadowBlur = 12;
        ctx.fillStyle = 'rgba(13, 62, 92, 0.55)';
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(178, 102, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (node.type === 'junction') {
        ctx.shadowColor = GameConfig.COLORS.WAVE_CYAN;
        ctx.shadowBlur = 10;
        ctx.fillStyle = 'rgba(0, 245, 255, 0.35)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (node.type === 'target') {
        const isCancelled = Boolean(node.cancelled);
        const mainColor = isCancelled ? GameConfig.COLORS.CANCEL_AQUA : GameConfig.COLORS.DANGER_CRIMSON;
        const pulse = 1 + 0.1 * Math.sin(this.time * (isCancelled ? 3 : 6));

        // Outer halo ring
        ctx.shadowColor = mainColor;
        ctx.shadowBlur = isCancelled ? 24 : 20;
        ctx.fillStyle = isCancelled ? 'rgba(0, 255, 170, 0.22)' : 'rgba(255, 51, 102, 0.22)';
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 21 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Accuracy progress arc
        const acc = Math.max(0, Math.min(100, node.accuracy || 0));
        if (acc > 0) {
          ctx.beginPath();
          ctx.strokeStyle = isCancelled ? '#ffffff' : GameConfig.COLORS.BUDGET_AMBER;
          ctx.shadowColor = isCancelled ? '#00ffaa' : GameConfig.COLORS.BUDGET_AMBER;
          ctx.shadowBlur = 12;
          ctx.lineWidth = 3;
          const startA = -Math.PI / 2;
          ctx.arc(node.x, node.y, 26, startA, startA + (Math.PI * 2 * acc) / 100);
          ctx.stroke();
        }

        // Inner core indicator
        ctx.fillStyle = mainColor;
        ctx.beginPath();
        ctx.arc(node.x, node.y, isCancelled ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
