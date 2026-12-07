import { LEVELS } from '../src/systems/LevelManager.js';
import { CanalNetwork } from '../src/mechanics/CanalNetwork.js';
import { WaveSplitter } from '../src/mechanics/WaveSplitter.js';
import { InterferometerSystem } from '../src/mechanics/InterferometerSystem.js';
import { InterferenceCalculator } from '../src/mechanics/InterferenceCalculator.js';

const solutions = {
  1: { sp1: 'slot2' },
  2: { sp1: 'slot2', sp2: 'slot3' },
  3: { sp1: 'slot1', sp2: 'slot3' },
  4: { sp1: 'slot1', sp2: 'slot5' },
  5: { sp1: 'slot1', sp2: 'slot3', sp3: 'slot5' }
};

for (const lvl of LEVELS) {
  const net = new CanalNetwork(lvl.nodes, lvl.edges);
  const splitters = lvl.splitters.map((sp) => {
    const sol = solutions[lvl.id][sp.id] || sp.nodeId;
    const node = net.getNode(sol);
    return new WaveSplitter({ ...sp, nodeId: sol, x: node.x, y: node.y });
  });
  const sys = new InterferometerSystem(net, splitters);
  const calc = new InterferenceCalculator(0.08);
  const { targetArrivals } = sys.computeWavesAndTargets();
  const targets = net.getTargetNodes();
  const results = targets.map((t) => ({ id: t.id, ...calc.evaluateTarget(targetArrivals.get(t.id)) }));
  const allOk = results.every((r) => r.cancelled);
  console.log(`Level ${lvl.id} (${lvl.title}): ${allOk ? 'PASS' : 'FAIL'}`);
  if (!allOk) process.exit(1);
}
