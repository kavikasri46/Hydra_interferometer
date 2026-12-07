export const LEVELS = [
  {
    id: 1,
    title: 'The First Confluence',
    difficultyLabel: 'Easy',
    description: 'Redirect the secondary wave through the splitter to cancel the destructive ripple.',
    concept: 'Destructive Interference: Two waves of equal amplitude and opposite phase (180° / π rad) cancel each other completely.',
    baseMoves: 5,
    nodes: [
      { id: 's1', type: 'source', x: 150, y: 180, amplitude: 1.0, phase: 0 },
      { id: 's2', type: 'source', x: 390, y: 180, amplitude: 1.0, phase: 0 },
      { id: 'j1', type: 'junction', x: 150, y: 420 },
      { id: 'slot1', type: 'slot', x: 450, y: 340 },
      { id: 'slot2', type: 'slot', x: 390, y: 420 },
      { id: 'slot3', type: 'slot', x: 270, y: 340 },
      { id: 't1', type: 'target', x: 270, y: 700 }
    ],
    edges: [
      { from: 's1', to: 'j1' },
      { from: 'j1', to: 't1' },
      { from: 's2', to: 'slot2' },
      { from: 'slot2', to: 't1' }
    ],
    splitters: [
      { id: 'sp1', nodeId: 'slot1', phaseShift: Math.PI, amplitudeFactor: 1.0 }
    ],
    floodgates: []
  },
  {
    id: 2,
    title: 'The Twin Current Chambers',
    difficultyLabel: 'Easy–Medium',
    description: 'Align two wave-splitters across twin aqueduct chambers to silence both target zones.',
    concept: 'Parallel Interferometers: Independent wave paths can be phase-shifted simultaneously to cancel multiple ripple zones.',
    baseMoves: 6,
    nodes: [
      { id: 's1', type: 'source', x: 110, y: 160, amplitude: 1.0, phase: 0 },
      { id: 's2', type: 'source', x: 230, y: 160, amplitude: 1.0, phase: 0 },
      { id: 's3', type: 'source', x: 310, y: 160, amplitude: 1.0, phase: 0 },
      { id: 's4', type: 'source', x: 430, y: 160, amplitude: 1.0, phase: 0 },
      { id: 'slot1', type: 'slot', x: 80, y: 380 },
      { id: 'slot2', type: 'slot', x: 230, y: 400 },
      { id: 'slot3', type: 'slot', x: 310, y: 400 },
      { id: 'slot4', type: 'slot', x: 460, y: 380 },
      { id: 't1', type: 'target', x: 170, y: 720 },
      { id: 't2', type: 'target', x: 370, y: 720 }
    ],
    edges: [
      { from: 's1', to: 't1' },
      { from: 's2', to: 'slot2' },
      { from: 'slot2', to: 't1' },
      { from: 's3', to: 'slot3' },
      { from: 'slot3', to: 't2' },
      { from: 's4', to: 't2' }
    ],
    splitters: [
      { id: 'sp1', nodeId: 'slot1', phaseShift: Math.PI, amplitudeFactor: 1.0 },
      { id: 'sp2', nodeId: 'slot4', phaseShift: Math.PI, amplitudeFactor: 1.0 }
    ],
    floodgates: []
  },
  {
    id: 3,
    title: 'The Broken Delta',
    difficultyLabel: 'Medium',
    description: 'Restore phase alignment across three damaged delta channels.',
    concept: 'Phase Matching: Waves with arbitrary initial phases require matching complementary phase shifts to achieve destructive interference.',
    baseMoves: 8,
    nodes: [
      { id: 's1', type: 'source', x: 90, y: 150, amplitude: 1.0, phase: Math.PI / 2 },
      { id: 's2', type: 'source', x: 190, y: 150, amplitude: 1.0, phase: 0 },
      { id: 's3', type: 'source', x: 270, y: 150, amplitude: 1.0, phase: 0 },
      { id: 's4', type: 'source', x: 350, y: 150, amplitude: 1.0, phase: 0 },
      { id: 's5', type: 'source', x: 450, y: 150, amplitude: 1.0, phase: Math.PI },
      { id: 'slot1', type: 'slot', x: 90, y: 360 },
      { id: 'slot2', type: 'slot', x: 190, y: 420 },
      { id: 'slot3', type: 'slot', x: 270, y: 360 },
      { id: 'slot4', type: 'slot', x: 350, y: 420 },
      { id: 'slot5', type: 'slot', x: 450, y: 360 },
      { id: 'slot6', type: 'slot', x: 140, y: 520 },
      { id: 't1', type: 'target', x: 140, y: 740 },
      { id: 't2', type: 'target', x: 270, y: 740 },
      { id: 't3', type: 'target', x: 400, y: 740 }
    ],
    edges: [
      { from: 's1', to: 'slot1' },
      { from: 'slot1', to: 't1' },
      { from: 's2', to: 't1' },
      { from: 's2', to: 'slot3' },
      { from: 'slot3', to: 't2' },
      { from: 's3', to: 't2' },
      { from: 's4', to: 'slot4' },
      { from: 'slot4', to: 't3' },
      { from: 's5', to: 't3' }
    ],
    splitters: [
      { id: 'sp1', nodeId: 'slot6', phaseShift: Math.PI / 2, amplitudeFactor: 1.0 },
      { id: 'sp2', nodeId: 'slot2', phaseShift: Math.PI, amplitudeFactor: 1.0 },
      { id: 'sp3', nodeId: 'slot5', phaseShift: 0, amplitudeFactor: 1.0 }
    ],
    floodgates: []
  },
  {
    id: 4,
    title: 'The Silted Floodgates',
    difficultyLabel: 'Hard',
    description: 'Navigate silted floodgate locks and route waves through alternative aqueducts.',
    concept: 'Dynamic Routing: Obstacles block direct paths, requiring wave-splitters to be positioned along unobstructed alternative channels.',
    baseMoves: 9,
    nodes: [
      { id: 's1', type: 'source', x: 80, y: 150, amplitude: 1.0, phase: 0 },
      { id: 's2', type: 'source', x: 200, y: 150, amplitude: 1.0, phase: 0 },
      { id: 's3', type: 'source', x: 340, y: 150, amplitude: 1.0, phase: Math.PI },
      { id: 's4', type: 'source', x: 460, y: 150, amplitude: 1.0, phase: 0 },
      { id: 'slot1', type: 'slot', x: 80, y: 360 },
      { id: 'slot2', type: 'slot', x: 160, y: 420 },
      { id: 'slot3', type: 'slot', x: 240, y: 360 },
      { id: 'slot4', type: 'slot', x: 320, y: 420 },
      { id: 'slot5', type: 'slot', x: 400, y: 360 },
      { id: 'slot6', type: 'slot', x: 460, y: 420 },
      { id: 't1', type: 'target', x: 110, y: 740 },
      { id: 't2', type: 'target', x: 220, y: 740 },
      { id: 't3', type: 'target', x: 330, y: 740 },
      { id: 't4', type: 'target', x: 430, y: 740 }
    ],
    edges: [
      { from: 's1', to: 'slot1' },
      { from: 'slot1', to: 't1' },
      { from: 's2', to: 't1' },
      { from: 's2', to: 'slot3' },
      { from: 'slot3', to: 't2' },
      { from: 's3', to: 't2' },
      { from: 's3', to: 'slot4' },
      { from: 'slot4', to: 't3' },
      { from: 's4', to: 't3' },
      { from: 's4', to: 'slot5' },
      { from: 'slot5', to: 't4' },
      { from: 's1', to: 't4' }
    ],
    splitters: [
      { id: 'sp1', nodeId: 'slot2', phaseShift: Math.PI, amplitudeFactor: 1.0 },
      { id: 'sp2', nodeId: 'slot6', phaseShift: Math.PI, amplitudeFactor: 1.0 }
    ],
    floodgates: [
      { edgeIndex: 1, closed: false, toggleEveryMoves: 3, siltLevel: 0.7 }
    ]
  },
  {
    id: 5,
    title: 'The Grand Hydra Convergence',
    difficultyLabel: 'Expert',
    description: 'Synchronize all five delta aqueducts in the grand central chamber.',
    concept: 'Grand Convergence: Mastering amplitude, phase, and dynamic routing across a multi-channel interferometer network.',
    baseMoves: 10,
    nodes: [
      { id: 's1', type: 'source', x: 70, y: 140, amplitude: 1.0, phase: 0 },
      { id: 's2', type: 'source', x: 170, y: 140, amplitude: 1.0, phase: 0 },
      { id: 's3', type: 'source', x: 270, y: 140, amplitude: 1.0, phase: Math.PI },
      { id: 's4', type: 'source', x: 370, y: 140, amplitude: 1.0, phase: Math.PI },
      { id: 's5', type: 'source', x: 470, y: 140, amplitude: 1.0, phase: 0 },
      { id: 'slot1', type: 'slot', x: 70, y: 360 },
      { id: 'slot2', type: 'slot', x: 170, y: 360 },
      { id: 'slot3', type: 'slot', x: 270, y: 360 },
      { id: 'slot4', type: 'slot', x: 370, y: 360 },
      { id: 'slot5', type: 'slot', x: 470, y: 360 },
      { id: 'slot6', type: 'slot', x: 270, y: 500 },
      { id: 't1', type: 'target', x: 90, y: 760 },
      { id: 't2', type: 'target', x: 180, y: 760 },
      { id: 't3', type: 'target', x: 270, y: 760 },
      { id: 't4', type: 'target', x: 360, y: 760 },
      { id: 't5', type: 'target', x: 450, y: 760 }
    ],
    edges: [
      { from: 's1', to: 'slot1' }, { from: 'slot1', to: 't1' }, { from: 's2', to: 't1' },
      { from: 's2', to: 'slot2' }, { from: 'slot2', to: 't2' }, { from: 's3', to: 't2' },
      { from: 's3', to: 'slot3' }, { from: 'slot3', to: 't3' }, { from: 's4', to: 't3' },
      { from: 's4', to: 'slot4' }, { from: 'slot4', to: 't4' }, { from: 's5', to: 't4' },
      { from: 's5', to: 'slot5' }, { from: 'slot5', to: 't5' }, { from: 's1', to: 't5' }
    ],
    splitters: [
      { id: 'sp1', nodeId: 'slot6', phaseShift: Math.PI, amplitudeFactor: 1.0 },
      { id: 'sp2', nodeId: 'slot2', phaseShift: Math.PI, amplitudeFactor: 1.0 },
      { id: 'sp3', nodeId: 'slot4', phaseShift: Math.PI, amplitudeFactor: 1.0 }
    ],
    floodgates: [
      { edgeIndex: 4, closed: false, toggleEveryMoves: 4, siltLevel: 0.8 },
      { edgeIndex: 10, closed: false, toggleEveryMoves: 5, siltLevel: 0.8 }
    ]
  }
];

export class LevelManager {
  constructor() {
    this.levels = LEVELS;
  }

  getLevel(id) {
    return this.levels.find((l) => l.id === id) || this.levels[0];
  }

  getAllLevels() {
    return this.levels;
  }

  getTotalLevels() {
    return this.levels.length;
  }
}
