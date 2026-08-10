import { db } from '../config/db.js';
import { calculateGrade } from '../utils/helpers.js';

export const getAllExams = (req, res) => {
  try {
    const { className } = req.query;
    let exams = db.getCollection('exams');

    if (className) {
      exams = exams.filter(e => String(e.className) === String(className));
    }

    res.json({ exams });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch exams.' });
  }
};

export const createExam = (req, res) => {
  try {
    const { title, className, examDate, maxMarks, status } = req.body;

    if (!title || !className || !examDate) {
      return res.status(400).json({ message: 'Title, Class Name, and Exam Date are required.' });
    }

    const newExam = db.insert('exams', {
      title,
      className,
      examDate,
      maxMarks: Number(maxMarks) || 100,
      status: status || 'Upcoming'
    });

    res.status(201).json({ message: 'Exam created successfully', exam: newExam });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create exam.' });
  }
};

export const updateExam = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const exam = db.findById('exams', id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    const updated = db.updateById('exams', id, {
      ...updates,
      maxMarks: Number(updates.maxMarks || exam.maxMarks)
    });

    res.json({ message: 'Exam updated successfully', exam: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update exam.' });
  }
};

export const deleteExam = (req, res) => {
  try {
    const { id } = req.params;
    const deletedCount = db.deleteById('exams', id);

    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    // Clean up associated marks for this exam
    db.data.marks = (db.data.marks || []).filter(m => String(m.examId) !== String(id));
    db.save();

    res.json({ message: 'Exam deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete exam.' });
  }
};

export const getExamMarks = (req, res) => {
  try {
    const { examId, rollNo, studentId } = req.query;
    let marks = db.getCollection('marks');

    if (examId) {
      marks = marks.filter(m => String(m.examId) === String(examId));
    }
    if (rollNo) {
      marks = marks.filter(m => String(m.rollNo) === String(rollNo));
    }
    if (studentId) {
      marks = marks.filter(m => String(m.studentId) === String(studentId));
    }

    res.json({ marks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch exam marks.' });
  }
};

export const saveExamMarks = (req, res) => {
  try {
    const { examId, markEntries } = req.body;

    if (!examId || !Array.isArray(markEntries)) {
      return res.status(400).json({ message: 'Exam ID and mark entries array are required.' });
    }

    const savedMarks = [];

    markEntries.forEach(entry => {
      db.delete('marks', m => String(m.examId) === String(examId) && String(m.rollNo) === String(entry.rollNo) && m.subject === entry.subject);

      const mark = db.insert('marks', {
        examId,
        studentId: entry.studentId || null,
        rollNo: entry.rollNo,
        studentName: entry.studentName,
        subject: entry.subject,
        marksObtained: Number(entry.marksObtained),
        maxMarks: Number(entry.maxMarks) || 100
      });
      savedMarks.push(mark);
    });

    res.json({ message: `Successfully recorded ${savedMarks.length} subject marks.`, marks: savedMarks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save marks.' });
  }
};

export const generateReportCard = (req, res) => {
  try {
    const { rollNo } = req.params;

    const student = db.findOne('students', s => String(s.rollNo) === String(rollNo));
    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const studentMarks = db.find('marks', m => String(m.rollNo) === String(rollNo));
    const attendanceRecords = db.find('attendance', a => String(a.rollNo) === String(rollNo));

    let totalObtained = 0;
    let totalMax = 0;

    const subjectBreakdown = studentMarks.map(m => {
      const pct = (m.marksObtained / m.maxMarks) * 100;
      const { grade } = calculateGrade(pct);
      totalObtained += m.marksObtained;
      totalMax += m.maxMarks;

      return {
        subject: m.subject,
        marksObtained: m.marksObtained,
        maxMarks: m.maxMarks,
        percentage: pct.toFixed(1),
        grade
      };
    });

    const overallPercentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : 0;
    const overallGrade = calculateGrade(Number(overallPercentage));

    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(a => a.status === 'PRESENT').length;
    const attendancePct = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : 100;

    res.json({
      reportCard: {
        student: {
          name: student.name,
          rollNo: student.rollNo,
          className: student.className,
          section: student.section,
          parentName: student.parentName,
          dob: student.dob
        },
        subjects: subjectBreakdown,
        summary: {
          totalObtained,
          totalMax,
          overallPercentage: Number(overallPercentage),
          grade: overallGrade.grade,
          gpa: overallGrade.gpa,
          status: overallGrade.status,
          attendancePercentage: Number(attendancePct)
        },
        issueDate: new Date().toISOString().split('T')[0]
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate report card.' });
  }
};
