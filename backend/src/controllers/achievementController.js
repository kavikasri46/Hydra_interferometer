import { Achievement } from '../models/Achievement.js';

export async function getAchievements(req, res, next) {
  try {
    const achievements = await Achievement.find({ playerId: req.params.playerId });
    res.json({ achievements });
  } catch (err) {
    next(err);
  }
}
