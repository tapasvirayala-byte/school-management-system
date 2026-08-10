import express from 'express';
import {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  bulkUploadTeachers,
  updateTeacher,
  deleteTeacher
} from '../controllers/teacherController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getAllTeachers);
router.get('/:id', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getTeacherById);
router.post('/', requireRole(['ADMIN', 'PRINCIPAL']), createTeacher);
router.post('/bulk-upload', requireRole(['ADMIN', 'PRINCIPAL']), bulkUploadTeachers);
router.put('/:id', requireRole(['ADMIN', 'PRINCIPAL']), updateTeacher);
router.delete('/:id', requireRole(['ADMIN', 'PRINCIPAL']), deleteTeacher);

export default router;
