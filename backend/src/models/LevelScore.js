import mongoose from 'mongoose';

const levelScoreSchema = new mongoose.Schema({
  playerId: { type: String, required: true, index: true },
  levelId: { type: Number, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  completedTargets: { type: Number, required: true },
  remainingMoves: { type: Number, required: true },
  exactCancellationCount: { type: Number, required: true },
  accuracy: { type: Number, required: true },
  score: { type: Number, required: true },
  completionTime: { type: Number, required: true }
}, { timestamps: true });

export const LevelScore = mongoose.model('LevelScore', levelScoreSchema);
