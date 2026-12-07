import { GameConfig } from '../game/GameConfig.js';

export class FloodgateSystem {
  constructor(network, gates = []) {
    this.network = network;
    this.gates = gates.map((g) => ({
      edgeIndex: g.edgeIndex,
      closed: Boolean(g.closed),
      toggleEveryMoves: g.toggleEveryMoves || 0,
      siltLevel: g.siltLevel ?? 0.6,
      animProgress: g.closed ? 1 : 0
    }));
    this.time = 0;
    this.applyToNetwork();
  }

  onMoveMade(moveCount) {
    let changed = false;
    for (const gate of this.gates) {
      if (gate.toggleEveryMoves > 0 && moveCount % gate.toggleEveryMoves === 0) {
        gate.closed = !gate.closed;
        changed = true;
      }
    }
    if (changed) {
      this.applyToNetwork();
    }
    return changed;
  }

  applyToNetwork() {
    for (const gate of this.gates) {
      const edge = this.network.edges[gate.edgeIndex];
      if (edge) {
        edge.blocked = gate.closed;
      }
    }
  }

  update(dt) {
    this.time += dt;
    for (const gate of this.gates) {
      const target = gate.closed ? 1 : 0;
      gate.animProgress += (target - gate.animProgress) * Math.min(1, dt * 8);
    }
  }

  render(ctx) {
    ctx.save();
    for (const gate of this.gates) {
      const edge = this.network.edges[gate.edgeIndex];
      if (!edge) continue;
      const a = this.network.getNode(edge.from);
      const b = this.network.getNode(edge.to);
      if (!a || !b) continue;

      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const angle = Math.atan2(b.y - a.y, b.x - a.x);

      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(angle);

      const accent = gate.closed ? GameConfig.COLORS.DANGER_CRIMSON : GameConfig.COLORS.BUDGET_AMBER;
      ctx.shadowColor = accent;
      ctx.shadowBlur = gate.closed ? 18 : 12;

      // Gate housing
      ctx.fillStyle = gate.closed ? 'rgba(65, 16, 36, 0.9)' : 'rgba(42, 34, 24, 0.85)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.2;

      const gateWidth = 12 + gate.animProgress * 18;
      ctx.fillRect(-7, -gateWidth / 2, 14, gateWidth);
      ctx.strokeRect(-7, -gateWidth / 2, 14, gateWidth);

      // Glowing energy core / lock bar
      if (gate.closed) {
        const pulse = 0.7 + 0.3 * Math.sin(this.time * 7);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = GameConfig.COLORS.DANGER_CRIMSON;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = GameConfig.COLORS.BUDGET_AMBER;
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
