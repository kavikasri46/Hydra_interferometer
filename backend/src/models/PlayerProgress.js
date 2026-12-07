import mongoose from 'mongoose';

const playerProgressSchema = new mongoose.Schema({
  playerId: { type: String, required: true, unique: true, index: true },
  unlockedLevels: { type: [Number], default: [1] },
  completedLevels: { type: [Number], default: [] },
  selectedDifficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  totalScore: { type: Number, default: 0 },
  bestScores: { type: Map, of: Number, default: {} },
  lastPlayedLevel: { type: Number, default: 1 }
}, { timestamps: true });

export const PlayerProgress = mongoose.model('PlayerProgress', playerProgressSchema);
