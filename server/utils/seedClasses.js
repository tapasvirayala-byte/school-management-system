import { db } from '../config/db.js';

export function populateK10Classes() {
  console.log('🏫 Generating classes from LKG to 10th with sec-A and sec-B...');

  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
  const sections = ['sec-A', 'sec-B'];

  let count = 0;

  indianGrades.forEach((grade, gIdx) => {
    sections.forEach((sec, sIdx) => {
      const roomNumber = `${grade}-${sec.toUpperCase()}`;
      const existing = db.findOne('classes', c => String(c.className).toLowerCase() === String(grade).toLowerCase() && String(c.section).toLowerCase() === String(sec).toLowerCase());

      if (!existing) {
        db.insert('classes', {
          className: grade,
          section: sec,
          roomNo: `Classroom ${roomNumber}`,
          classTeacher: `Teacher ${grade}-${sec.toUpperCase()}`,
          studentCount: 0
        });
        count++;
      }
    });
  });

  db.save();
  console.log(`✅ Successfully added ${count} new classes (LKG to 10th with sec-A & sec-B)!`);
}

populateK10Classes();
