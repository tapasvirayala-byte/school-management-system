import { db } from '../config/db.js';

function cleanOrphans() {
  const students = db.getCollection('students');
  const studentRolls = new Set(students.map(s => String(s.rollNo)));
  const studentIds = new Set(students.map(s => String(s.id)));

  // Remove attendance records for deleted students
  const attDeleted = db.delete('attendance', a => !studentRolls.has(String(a.rollNo)) && !studentIds.has(String(a.studentId)));

  // Remove marks records for deleted students
  const marksDeleted = db.delete('marks', m => !studentRolls.has(String(m.rollNo)) && !studentIds.has(String(m.studentId)));

  // Remove fees records for deleted students
  const feesDeleted = db.delete('fees', f => !studentRolls.has(String(f.rollNo)) && !studentIds.has(String(f.studentId)));

  console.log(`✅ Orphan cleanup complete: Deleted ${attDeleted} attendance, ${marksDeleted} marks, ${feesDeleted} fees records.`);
}

cleanOrphans();
