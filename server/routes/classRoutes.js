import express from 'express';
import {
  getAllClasses,
  createClass,
  updateClassTeacher,
  batchGenerateClasses,
  getAllSubjects,
  createSubject,
  getTimetable,
  addTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
  getAcademicCalendar,
  addCalendarEvent,
  deleteCalendarEvent
} from '../controllers/classController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/classes', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getAllClasses);
router.post('/classes', requireRole(['ADMIN', 'PRINCIPAL']), createClass);
router.put('/classes/:id/assign-teacher', requireRole(['ADMIN', 'PRINCIPAL']), updateClassTeacher);
router.post('/classes/batch-generate', requireRole(['ADMIN', 'PRINCIPAL']), batchGenerateClasses);

router.get('/subjects', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getAllSubjects);
router.post('/subjects', requireRole(['ADMIN', 'PRINCIPAL']), createSubject);

router.get('/timetable', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getTimetable);
router.post('/timetable', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER']), addTimetableEntry);
router.put('/timetable/:id', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER']), updateTimetableEntry);
router.delete('/timetable/:id', requireRole(['ADMIN', 'PRINCIPAL']), deleteTimetableEntry);

router.get('/calendar', requireRole(['ADMIN', 'PRINCIPAL', 'TEACHER', 'PARENT']), getAcademicCalendar);
router.post('/calendar', requireRole(['ADMIN', 'PRINCIPAL']), addCalendarEvent);
router.delete('/calendar/:id', requireRole(['ADMIN', 'PRINCIPAL']), deleteCalendarEvent);

export default router;
