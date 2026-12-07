import { WaveSignal } from './WaveEngine.js';

export class InterferometerSystem {
  constructor(network, splitters = []) {
    this.network = network;
    this.splitters = splitters;
  }

  getSplitterAtNode(nodeId) {
    return this.splitters.find((s) => s.nodeId === nodeId);
  }

  computeWavesAndTargets() {
    const waves = [];
    const targetArrivals = new Map();
    for (const t of this.network.getTargetNodes()) {
      targetArrivals.set(t.id, []);
    }

    const sources = this.network.getSourceNodes();
    for (const src of sources) {
      const initialAmp = src.amplitude ?? 1.0;
      const initialPhase = src.phase ?? 0;
      this._trace(src.id, [src], initialAmp, initialPhase, false, waves, targetArrivals, new Set([src.id]));
    }

    return { waves, targetArrivals };
  }

  _trace(nodeId, pathNodes, amplitude, phase, isSplit, waves, targetArrivals, visited) {
    const node = this.network.getNode(nodeId);
    if (!node) return;

    const splitter = this.getSplitterAtNode(nodeId);
    let nextAmp = amplitude;
    let nextPhase = phase;
    let nextSplit = isSplit;

    if (splitter) {
      nextAmp *= splitter.amplitudeFactor;
      nextPhase += splitter.phaseShift;
      nextSplit = true;
    }

    if (node.type === 'target') {
      waves.push(new WaveSignal({
        id: `w_${pathNodes.map((n) => n.id).join('_')}`,
        sourceId: pathNodes[0].id,
        amplitude: nextAmp,
        phase: nextPhase,
        path: pathNodes,
        isSplit: nextSplit
      }));
      targetArrivals.get(node.id).push({ amplitude: nextAmp, phase: nextPhase });
      return;
    }

    const neighbors = this.network.getNeighbors(nodeId);
    if (neighbors.length === 0 && pathNodes.length > 1) {
      waves.push(new WaveSignal({
        id: `w_dead_${pathNodes.map((n) => n.id).join('_')}`,
        sourceId: pathNodes[0].id,
        amplitude: nextAmp,
        phase: nextPhase,
        path: pathNodes,
        isSplit: nextSplit
      }));
      return;
    }

    for (const nextId of neighbors) {
      if (visited.has(nextId)) continue;
      const nextNode = this.network.getNode(nextId);
      if (!nextNode) continue;
      const nextVisited = new Set(visited);
      nextVisited.add(nextId);
      this._trace(nextId, [...pathNodes, nextNode], nextAmp, nextPhase, nextSplit, waves, targetArrivals, nextVisited);
    }
  }
}
