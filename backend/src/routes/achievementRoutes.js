import { Router } from 'express';
import { getAchievements } from '../controllers/achievementController.js';

const router = Router();
router.get('/:playerId', getAchievements);
export default router;
