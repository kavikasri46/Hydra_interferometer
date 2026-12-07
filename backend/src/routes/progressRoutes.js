import { Router } from 'express';
import { saveProgress, getProgress } from '../controllers/progressController.js';

const router = Router();
router.post('/save', saveProgress);
router.get('/:playerId', getProgress);
export default router;
