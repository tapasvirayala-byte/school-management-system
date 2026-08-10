import express from 'express';
import {
  getAllStudents,
  getStudentById,
  createStudent,
  bulkUploadStudents,
  updateStudent,
  deleteStudent
} from '../controllers/studentController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getAllStudents);
router.get('/:id', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getStudentById);
router.post('/', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER']), createStudent);
router.post('/bulk-upload', requireRole(['ADMIN', 'PRINCIPAL']), bulkUploadStudents);
router.put('/:id', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER']), updateStudent);
router.delete('/:id', requireRole(['ADMIN', 'PRINCIPAL']), deleteStudent);

export default router;
