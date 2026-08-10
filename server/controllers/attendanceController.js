import { db } from '../config/db.js';
import { sendParentSmsAlert } from '../utils/notificationService.js';

export const getAttendance = (req, res) => {
  try {
    const { className, section, date, studentId, rollNo } = req.query;
    let attendance = db.getCollection('attendance');

    if (className) {
      attendance = attendance.filter(a => String(a.className) === String(className));
    }
    if (section) {
      attendance = attendance.filter(a => a.section?.toLowerCase() === section.toLowerCase());
    }
    if (date) {
      attendance = attendance.filter(a => a.date === date);
    }
    if (studentId) {
      attendance = attendance.filter(a => String(a.studentId) === String(studentId));
    }
    if (rollNo) {
      attendance = attendance.filter(a => String(a.rollNo) === String(rollNo));
    }

    res.json({ attendance });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch attendance records.' });
  }
};

export const markBatchAttendance = (req, res) => {
  try {
    const { className, section, date, records } = req.body;

    if (!className || !date || !Array.isArray(records)) {
      return res.status(400).json({ message: 'Class name, date, and student records array are required.' });
    }

    const savedRecords = [];
    let smsAlertsSent = 0;

    records.forEach(rec => {
      // Delete previous attendance entry for this student on this date if exists
      db.delete('attendance', a => a.date === date && (a.studentId === rec.studentId || a.rollNo === rec.rollNo));

      const entry = db.insert('attendance', {
        studentId: rec.studentId || null,
        rollNo: rec.rollNo,
        studentName: rec.studentName,
        className,
        section: section || 'sec-A',
        date,
        status: rec.status || 'PRESENT',
        remarks: rec.remarks || ''
      });
      savedRecords.push(entry);

      // Trigger automatic SMS & WhatsApp alert to parent if student is marked ABSENT
      if (rec.status === 'ABSENT') {
        const studentObj = db.findOne('students', s => String(s.rollNo) === String(rec.rollNo));
        const parentPhone = studentObj ? studentObj.parentPhone : '+91 98765 43210';
        
        sendParentSmsAlert({
          parentPhone,
          studentName: rec.studentName,
          rollNo: rec.rollNo,
          message: `Dear Parent, your ward ${rec.studentName} (Roll #${rec.rollNo}, Class ${className}-${section || 'sec-A'}) was marked ABSENT on ${date}. Contact Springfield Academy Office for details.`,
          type: 'ATTENDANCE_ABSENT'
        });
        smsAlertsSent++;
      }
    });

    res.json({
      message: `Successfully recorded attendance for ${savedRecords.length} students on ${date}. ${smsAlertsSent > 0 ? `Sent ${smsAlertsSent} automated parent SMS/WhatsApp absent alerts.` : ''}`,
      records: savedRecords,
      smsAlertsSent
    });
  } catch (err) {
    console.error('Attendance error:', err);
    res.status(500).json({ message: 'Failed to record attendance.' });
  }
};

export const getStudentAttendanceSummary = (req, res) => {
  try {
    const { rollNo } = req.params;
    const records = db.find('attendance', a => String(a.rollNo) === String(rollNo));

    const totalDays = records.length;
    const presentDays = records.filter(r => r.status === 'PRESENT').length;
    const lateDays = records.filter(r => r.status === 'LATE').length;
    const absentDays = records.filter(r => r.status === 'ABSENT').length;

    const effectivePresent = presentDays + (lateDays * 0.5);
    const percentage = totalDays > 0 ? ((effectivePresent / totalDays) * 100).toFixed(1) : 100;

    res.json({
      rollNo,
      totalDays,
      presentDays,
      lateDays,
      absentDays,
      percentage: Number(percentage),
      records
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to calculate attendance summary.' });
  }
};
