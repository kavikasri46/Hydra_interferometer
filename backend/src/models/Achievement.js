import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema({
  playerId: { type: String, required: true, index: true },
  achievementId: { type: String, required: true },
  achievementName: { type: String, required: true },
  unlockedAt: { type: Date, default: Date.now }
});

achievementSchema.index({ playerId: 1, achievementId: 1 }, { unique: true });

export const Achievement = mongoose.model('Achievement', achievementSchema);
