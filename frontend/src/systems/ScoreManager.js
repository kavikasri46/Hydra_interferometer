export const ACHIEVEMENTS = [
  { id: 'first_confluence', name: 'First Confluence', desc: 'Complete Level 1' },
  { id: 'twin_current', name: 'Twin Current Master', desc: 'Complete Level 2' },
  { id: 'delta_restorer', name: 'Delta Restorer', desc: 'Complete Level 3' },
  { id: 'floodgate_nav', name: 'Floodgate Navigator', desc: 'Complete Level 4' },
  { id: 'hydra_expert', name: 'Hydra Expert', desc: 'Complete Level 5' },
  { id: 'perfect_interference', name: 'Perfect Interference', desc: 'Achieve 95%+ cancellation accuracy' },
  { id: 'move_strategist', name: 'Move Strategist', desc: 'Finish a level with moves remaining' },
  { id: 'wave_scientist', name: 'Wave Scientist', desc: 'Complete the entire 5-level campaign' }
];

export class ScoreManager {
  calculateScore({ accuracy, remainingMoves, targetsCompleted, refunds, timeSeconds }) {
    const base = targetsCompleted * 250;
    const accuracyBonus = Math.round(accuracy * 5);
    const moveBonus = remainingMoves * 120;
    const refundBonus = refunds * 80;
    const timePenalty = Math.min(200, Math.floor(timeSeconds * 1.5));
    return Math.max(100, base + accuracyBonus + moveBonus + refundBonus - timePenalty);
  }

  calculateStars(accuracy, remainingMoves) {
    if (accuracy >= 90 && remainingMoves >= 1) return 3;
    if (accuracy >= 70) return 2;
    return 1;
  }
}
