import { db } from '../config/db.js';

export function clearTeacherRecords() {
  console.log('🧹 Clearing existing teacher data from database...');
  db.data.teachers = [];
  // Keep admin/principal/parent users, remove extra teacher user accounts
  db.data.users = db.data.users.filter(u => u.role !== 'TEACHER');
  db.save();
  console.log('✨ All teacher records cleared!');
}

clearTeacherRecords();
