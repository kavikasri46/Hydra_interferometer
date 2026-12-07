import { z } from 'zod';
import { PlayerProgress } from '../models/PlayerProgress.js';
import { isDatabaseConnected } from '../config/database.js';

const memoryProgress = new Map();

const progressSchema = z.object({
  playerId: z.string().min(1),
  unlockedLevels: z.array(z.number().int().min(1).max(5)).optional(),
  completedLevels: z.array(z.number().int().min(1).max(5)).optional(),
  selectedDifficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  totalScore: z.number().min(0).optional(),
  bestScores: z.record(z.string(), z.number()).optional(),
  lastPlayedLevel: z.number().int().min(1).max(5).optional()
});

export async function saveProgress(req, res, next) {
  try {
    const data = progressSchema.parse(req.body);
    if (!isDatabaseConnected()) {
      const existing = memoryProgress.get(data.playerId) || {
        playerId: data.playerId,
        unlockedLevels: [1],
        completedLevels: [],
        selectedDifficulty: 'medium',
        totalScore: 0,
        bestScores: {},
        lastPlayedLevel: 1
      };
      const updated = { ...existing, ...data };
      memoryProgress.set(data.playerId, updated);
      return res.json({ success: true, progress: updated });
    }
    const updated = await PlayerProgress.findOneAndUpdate(
      { playerId: data.playerId },
      { $set: data },
      { upsert: true, new: true }
    );
    res.json({ success: true, progress: updated });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid progress payload', details: err.errors });
    }
    next(err);
  }
}

export async function getProgress(req, res, next) {
  try {
    const defaults = {
      playerId: req.params.playerId,
      unlockedLevels: [1],
      completedLevels: [],
      selectedDifficulty: 'medium',
      totalScore: 0,
      lastPlayedLevel: 1
    };
    if (!isDatabaseConnected()) {
      return res.json(memoryProgress.get(req.params.playerId) || defaults);
    }
    const progress = await PlayerProgress.findOne({ playerId: req.params.playerId });
    if (!progress) {
      return res.json(defaults);
    }
    res.json(progress);
  } catch (err) {
    next(err);
  }
}
