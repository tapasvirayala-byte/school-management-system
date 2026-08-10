import express from 'express';
import {
  getNotices,
  createNotice,
  deleteNotice,
  clearAllNotices,
  broadcastNoticeSMS,
  getGatewayConfig,
  updateGatewayConfig
} from '../controllers/noticeController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getNotices);
router.post('/', requireRole(['ADMIN', 'PRINCIPAL']), createNotice);
router.delete('/clear/all', requireRole(['ADMIN', 'PRINCIPAL']), clearAllNotices);
router.delete('/:id', requireRole(['ADMIN', 'PRINCIPAL']), deleteNotice);

// Official Gateway Broadcast & Settings Endpoints (Admin & Principal Access Only)
router.post('/broadcast-sms', requireRole(['ADMIN', 'PRINCIPAL']), broadcastNoticeSMS);
router.get('/gateway-config', requireRole(['ADMIN', 'PRINCIPAL']), getGatewayConfig);
router.post('/gateway-config', requireRole(['ADMIN', 'PRINCIPAL']), updateGatewayConfig);

export default router;
