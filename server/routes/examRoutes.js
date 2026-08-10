import express from 'express';
import {
  getAllExams,
  createExam,
  updateExam,
  deleteExam,
  getExamMarks,
  saveExamMarks,
  generateReportCard
} from '../controllers/examController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getAllExams);
router.post('/', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER']), createExam);
router.put('/:id', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER']), updateExam);
router.delete('/:id', requireRole(['ADMIN', 'PRINCIPAL']), deleteExam);

router.get('/marks', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getExamMarks);
router.post('/marks', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER']), saveExamMarks);
router.get('/report-card/:rollNo', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), generateReportCard);

export default router;
