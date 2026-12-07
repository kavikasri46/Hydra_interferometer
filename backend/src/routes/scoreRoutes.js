import { Router } from 'express';
import { submitScore, getScores } from '../controllers/scoreController.js';

const router = Router();
router.post('/submit', submitScore);
router.get('/:playerId', getScores);
export default router;
