import { z } from 'zod';
import { LevelScore } from '../models/LevelScore.js';
import { isDatabaseConnected } from '../config/database.js';

const memoryScores = [];

const scoreSchema = z.object({
  playerId: z.string().min(1),
  levelId: z.number().int().min(1).max(5),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  completedTargets: z.number().int().min(0),
  remainingMoves: z.number().int().min(0),
  exactCancellationCount: z.number().int().min(0),
  accuracy: z.number().min(0).max(100),
  score: z.number().min(0),
  completionTime: z.number().min(0)
});

export async function submitScore(req, res, next) {
  try {
    const data = scoreSchema.parse(req.body);
    if (!isDatabaseConnected()) {
      const created = { ...data, createdAt: new Date().toISOString() };
      memoryScores.unshift(created);
      return res.status(201).json({ success: true, score: created });
    }
    const created = await LevelScore.create(data);
    res.status(201).json({ success: true, score: created });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid score payload', details: err.errors });
    }
    next(err);
  }
}

export async function getScores(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const scores = memoryScores.filter((s) => s.playerId === req.params.playerId).slice(0, 50);
      return res.json({ scores });
    }
    const scores = await LevelScore.find({ playerId: req.params.playerId })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ scores });
  } catch (err) {
    next(err);
  }
}
