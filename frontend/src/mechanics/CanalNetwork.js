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
    // Draw canal beds
    for (const edge of this.edges) {
      const a = this.nodes.get(edge.from);
      const b = this.nodes.get(edge.to);
      if (!a || !b) continue;

      ctx.strokeStyle = edge.blocked ? '#2a1824' : GameConfig.COLORS.CANAL_DARK;
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = edge.blocked ? 'rgba(255, 59, 92, 0.25)' : GameConfig.COLORS.CANAL_TURQUOISE;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      if (!edge.blocked) {
        ctx.strokeStyle = 'rgba(34, 230, 255, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 14]);
        ctx.lineDashOffset = -this.time * 40;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Draw nodes
    for (const node of this.nodes.values()) {
      ctx.beginPath();
      if (node.type === 'source') {
        ctx.fillStyle = GameConfig.COLORS.WAVE_ROYAL;
        ctx.shadowColor = GameConfig.COLORS.WAVE_CYAN;
        ctx.shadowBlur = 12;
        ctx.arc(node.x, node.y, 14, 0, Math.PI * 2);
        ctx.fill();
      } else if (node.type === 'slot') {
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(13, 124, 140, 0.5)';
        ctx.strokeStyle = 'rgba(244, 251, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.arc(node.x, node.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (node.type === 'target') {
        ctx.shadowColor = node.cancelled ? GameConfig.COLORS.CANCEL_AQUA : GameConfig.COLORS.DANGER_CRIMSON;
        ctx.shadowBlur = 14;
        ctx.fillStyle = node.cancelled ? 'rgba(46, 242, 184, 0.25)' : 'rgba(255, 59, 92, 0.2)';
        ctx.strokeStyle = node.cancelled ? GameConfig.COLORS.CANCEL_AQUA : GameConfig.COLORS.DANGER_CRIMSON;
        ctx.lineWidth = 2.5;
        ctx.arc(node.x, node.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
