import express from 'express';
import { getAIPerformancePrediction, handleAIChat } from '../controllers/analyticsController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/predict/:rollNo', getAIPerformancePrediction);
router.post('/ai-chat', handleAIChat);

export default router;
