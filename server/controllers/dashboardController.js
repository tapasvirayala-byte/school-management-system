import { db } from '../config/db.js';

function normalizeGrade(g) {
  if (!g) return '10th';
  const str = String(g).trim();
  if (/^lkg$/i.test(str)) return 'LKG';
  if (/^ukg$/i.test(str)) return 'UKG';
  if (/^1(st)?$/i.test(str)) return '1st';
  if (/^2(nd)?$/i.test(str)) return '2nd';
  if (/^3(rd)?$/i.test(str)) return '3rd';
  if (/^4(th)?$/i.test(str)) return '4th';
  if (/^5(th)?$/i.test(str)) return '5th';
  if (/^6(th)?$/i.test(str)) return '6th';
  if (/^7(th)?$/i.test(str)) return '7th';
  if (/^8(th)?$/i.test(str)) return '8th';
  if (/^9(th)?$/i.test(str)) return '9th';
  if (/^10(th)?$/i.test(str)) return '10th';
  return str;
}

function normalizeSection(s) {
  if (!s) return 'sec-A';
  const str = String(s).trim();
  if (/^a$/i.test(str) || /^sec-?a$/i.test(str)) return 'sec-A';
  if (/^b$/i.test(str) || /^sec-?b$/i.test(str)) return 'sec-B';
  return str;
}

export const getDashboardStats = (req, res) => {
  try {
    let students = db.getCollection('students');
    const teachers = db.getCollection('teachers');
    const classes = db.getCollection('classes');
    const exams = db.getCollection('exams');
    const fees = db.getCollection('fees');
    const attendance = db.getCollection('attendance');
    const marks = db.getCollection('marks');
    const notices = db.getCollection('notices');

    const isTeacher = req.user && req.user.role === 'TEACHER';
    let teacherAssignedClass = '10th sec-A';

    if (isTeacher) {
      const teacher = db.findOne('teachers', t => t.email.toLowerCase() === req.user.email.toLowerCase());
      teacherAssignedClass = teacher?.assignedClasses?.[0] || req.user.assignedClass || '10th sec-A';
      
      const parts = teacherAssignedClass.split(' ');
      const tGrade = normalizeGrade(parts[0] || '10th');
      const tSec = normalizeSection(parts[1] || 'sec-A');

      // Filter students to ONLY teacher's assigned class
      students = students.filter(s =>
        normalizeGrade(s.className).toLowerCase() === tGrade.toLowerCase() &&
        normalizeSection(s.section).toLowerCase() === tSec.toLowerCase()
      );
    }

    // Filter attendance to ONLY active existing students
    const activeStudentRolls = new Set(students.map(s => String(s.rollNo)));
    const relevantAttendance = attendance.filter(a => activeStudentRolls.has(String(a.rollNo)));

    const totalAtt = relevantAttendance.length;
    const presentAtt = relevantAttendance.filter(a => a.status === 'PRESENT').length;

    // If no active students exist or no attendance is recorded for active students, rate is 0
    const attendanceRate = (students.length > 0 && totalAtt > 0)
      ? Number(((presentAtt / totalAtt) * 100).toFixed(1))
      : 0;

    // Fees calculation
    const totalFeesCollected = fees
      .filter(f => f.status === 'PAID')
      .reduce((sum, f) => sum + (Number(f.amount) || 0), 0);

    const totalFeesPending = fees
      .filter(f => f.status === 'PENDING' || f.status === 'OVERDUE')
      .reduce((sum, f) => sum + (Number(f.amount) || 0), 0);

    // Average GPA calculation from actual marks for active students
    let averageSchoolGpa = 0.0;
    const relevantMarks = marks.filter(m => activeStudentRolls.has(String(m.rollNo)));

    if (students.length > 0 && relevantMarks.length > 0) {
      const totalObtained = relevantMarks.reduce((sum, m) => sum + (Number(m.marksObtained) || 0), 0);
      const totalMax = relevantMarks.reduce((sum, m) => sum + (Number(m.maxMarks) || 100), 0);
      const overallPct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
      averageSchoolGpa = Number(((overallPct / 100) * 4.0).toFixed(2));
    }

    // Upcoming exams
    const today = new Date().toISOString().split('T')[0];
    const upcomingExams = exams.filter(e => e.examDate >= today).slice(0, 4);

    // Low attendance alerts (< 75%) for active student scope
    const studentAttendanceMap = {};
    relevantAttendance.forEach(a => {
      if (!studentAttendanceMap[a.rollNo]) {
        studentAttendanceMap[a.rollNo] = { name: a.studentName, total: 0, present: 0 };
      }
      studentAttendanceMap[a.rollNo].total++;
      if (a.status === 'PRESENT') studentAttendanceMap[a.rollNo].present++;
    });

    const lowAttendanceList = Object.entries(studentAttendanceMap)
      .map(([rollNo, val]) => ({
        rollNo,
        name: val.name,
        pct: Number(((val.present / val.total) * 100).toFixed(1))
      }))
      .filter(item => item.pct < 75);

    // Dynamic Teacher Activities
    const teacherActivities = [];

    // Calculate Dynamic Class Performance Matrix
    const targetClasses = isTeacher
      ? classes.filter(c => `${c.className} ${c.section}`.toLowerCase() === teacherAssignedClass.toLowerCase())
      : classes;

    const classPerformance = targetClasses.map(c => {
      const classStudents = db.getCollection('students').filter(s =>
        normalizeGrade(s.className).toLowerCase() === normalizeGrade(c.className).toLowerCase() &&
        normalizeSection(s.section).toLowerCase() === normalizeSection(c.section).toLowerCase()
      );

      const classMarks = marks.filter(m =>
        classStudents.some(s => String(s.rollNo) === String(m.rollNo))
      );

      let avgPct = 0;
      if (classStudents.length > 0 && classMarks.length > 0) {
        const totalScore = classMarks.reduce((sum, m) => sum + (Number(m.marksObtained) || 0), 0);
        const maxScore = classMarks.reduce((sum, m) => sum + (Number(m.maxMarks) || 100), 0);
        avgPct = maxScore > 0 ? Number(((totalScore / maxScore) * 100).toFixed(1)) : 0;
      }

      const classAtt = attendance.filter(a =>
        classStudents.some(s => String(s.rollNo) === String(a.rollNo))
      );
      let attendancePct = 0;
      if (classStudents.length > 0 && classAtt.length > 0) {
        const pres = classAtt.filter(a => a.status === 'PRESENT').length;
        attendancePct = Number(((pres / classAtt.length) * 100).toFixed(1));
      }

      return {
        className: `${c.className}-${c.section}`,
        classTeacher: c.classTeacher || 'Unassigned',
        avgPct,
        attendancePct,
        totalStudents: classStudents.length || (c.studentCount || 0)
      };
    }).filter(cp => cp.totalStudents > 0 || cp.avgPct > 0 || cp.attendancePct > 0);

    res.json({
      stats: {
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalClasses: classes.length,
        attendanceRate,
        feesCollected: totalFeesCollected,
        feesPending: totalFeesPending,
        averageSchoolGpa,
        assignedClass: isTeacher ? teacherAssignedClass : null
      },
      upcomingExams,
      lowAttendanceList,
      teacherActivities,
      classPerformance,
      notices: notices.slice(0, 5)
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ message: 'Failed to fetch dashboard statistics.' });
  }
};
