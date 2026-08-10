import express from 'express';
import { getAttendance, markBatchAttendance, getStudentAttendanceSummary } from '../controllers/attendanceController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getAttendance);
router.post('/batch', requireRole(['ADMIN', 'TEACHER']), markBatchAttendance);
router.get('/summary/:rollNo', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getStudentAttendanceSummary);

export default router;
