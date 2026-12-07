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

      // Gate housing
      ctx.fillStyle = '#3a2d28';
      ctx.strokeStyle = gate.closed ? GameConfig.COLORS.DANGER_CRIMSON : GameConfig.COLORS.BUDGET_AMBER;
      ctx.lineWidth = 2;

      const gateWidth = 10 + gate.animProgress * 16;
      ctx.fillRect(-6, -gateWidth / 2, 12, gateWidth);
      ctx.strokeRect(-6, -gateWidth / 2, 12, gateWidth);

      // Silt warning indicator
      if (gate.closed) {
        ctx.fillStyle = GameConfig.COLORS.DANGER_CRIMSON;
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
