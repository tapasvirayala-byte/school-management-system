import express from 'express';
import {
  getAllFees,
  createFeeInvoice,
  updateFeeInvoice,
  deleteFeeInvoice,
  recordInPersonPayment,
  getFeeReceipt
} from '../controllers/feeController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', requireRole(['ADMIN', 'PRINCIPAL', 'PARENT', 'TEACHER']), getAllFees);
router.post('/', requireRole(['ADMIN', 'PRINCIPAL']), createFeeInvoice);
router.put('/:id', requireRole(['ADMIN', 'PRINCIPAL']), updateFeeInvoice);
router.delete('/:id', requireRole(['ADMIN', 'PRINCIPAL']), deleteFeeInvoice);

router.post('/:id/record-payment', requireRole(['ADMIN', 'PRINCIPAL']), recordInPersonPayment);
router.get('/:id/receipt', requireRole(['ADMIN', 'PRINCIPAL', 'PARENT', 'TEACHER']), getFeeReceipt);

export default router;
