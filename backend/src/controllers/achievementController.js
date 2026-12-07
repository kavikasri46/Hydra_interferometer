import { Achievement } from '../models/Achievement.js';
import { isDatabaseConnected } from '../config/database.js';

export async function getAchievements(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      return res.json({ achievements: [] });
    }
    const achievements = await Achievement.find({ playerId: req.params.playerId });
    res.json({ achievements });
  } catch (err) {
    next(err);
  }
}
