export class CollisionSystem {
  constructor(network, splitters = []) {
    this.network = network;
    this.splitters = splitters;
  }

  findSplitterAt(x, y, radius = 26) {
    return this.splitters.find((s) => Math.hypot(s.x - x, s.y - y) <= radius) || null;
  }

  findNearestValidSlot(x, y, excludeSplitterId = null, maxDist = 42) {
    const slots = this.network.getSlotNodes();
    let best = null;
    let bestDist = maxDist;

    for (const slot of slots) {
      const occupied = this.splitters.some(
        (s) => s.nodeId === slot.id && s.id !== excludeSplitterId
      );
      if (occupied) continue;
      const d = Math.hypot(slot.x - x, slot.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = slot;
      }
    }
    return best;
  }

  findAdjacentSlotInDirection(currentNodeId, dx, dy, excludeSplitterId = null) {
    const cur = this.network.getNode(currentNodeId);
    if (!cur) return null;
    const slots = this.network.getSlotNodes();
    let best = null;
    let bestScore = Infinity;

    for (const slot of slots) {
      if (slot.id === currentNodeId) continue;
      const occupied = this.splitters.some(
        (s) => s.nodeId === slot.id && s.id !== excludeSplitterId
      );
      if (occupied) continue;

      const vx = slot.x - cur.x;
      const vy = slot.y - cur.y;
      const dist = Math.hypot(vx, vy);
      if (dist === 0) continue;
      const dot = (vx * dx + vy * dy) / dist;
      if (dot > 0.45 && dist < bestScore) {
        bestScore = dist;
        best = slot;
      }
    }
    return best;
  }
}
