import { db } from '../config/db.js';

export function fixAndCleanClasses() {
  console.log('🧹 Cleaning duplicate class records and building ordered LKG to 10th classrooms (sec-A & sec-B)...');

  const gradeOrder = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
  const sections = ['sec-A', 'sec-B'];

  // Wipe existing classes collection
  db.data.classes = [];

  // Generate clean 24 classrooms with Unassigned class teacher
  gradeOrder.forEach(grade => {
    sections.forEach(sec => {
      db.insert('classes', {
        className: grade,
        section: sec,
        roomNo: `Classroom ${grade}-${sec.toUpperCase()}`,
        classTeacher: 'Unassigned',
        studentCount: 0
      });
    });
  });

  // Calculate actual student counts per classroom
  const students = db.getCollection('students');
  db.data.classes.forEach(cls => {
    const count = students.filter(s => {
      const matchGrade = String(s.className).toLowerCase().replace(/grade|std|th|st|nd|rd/g, '') === String(cls.className).toLowerCase().replace(/grade|std|th|st|nd|rd/g, '');
      const matchSec = String(s.section).toLowerCase().replace(/sec-|-/g, '') === String(cls.section).toLowerCase().replace(/sec-|-/g, '');
      return matchGrade && matchSec;
    }).length;
    cls.studentCount = count;
  });

  db.save();
  console.log('✨ All 24 classrooms successfully standardized with Unassigned teachers!');
}

fixAndCleanClasses();
