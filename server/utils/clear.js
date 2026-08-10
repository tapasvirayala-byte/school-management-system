import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';

export async function clearDatabaseData() {
  console.log('🧹 Clearing all data from database (students, teachers, classes, subjects, attendance, exams, marks, fees, notices)...');

  // Reset database arrays
  db.data = {
    users: [],
    students: [],
    teachers: [],
    classes: [],
    subjects: [],
    timetables: [],
    attendance: [],
    exams: [],
    marks: [],
    fees: [],
    notices: []
  };

  // Create default Admin and Principal accounts so system remains accessible for adding new data
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const principalPassword = await bcrypt.hash('principal123', salt);

  db.insert('users', {
    id: 'usr_admin',
    name: 'Dr. Robert Vance',
    email: 'admin@school.com',
    password: adminPassword,
    role: 'ADMIN',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    phone: '+1 555-0192',
    department: 'School Administration'
  });

  db.insert('users', {
    id: 'usr_principal',
    name: 'Dr. Evelyn Vance',
    email: 'principal@school.com',
    password: principalPassword,
    role: 'PRINCIPAL',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    phone: '+1 555-0100',
    department: 'Office of the Principal'
  });

  db.save();
  console.log('✨ All student, teacher, class, attendance, exam, mark, and fee data successfully deleted!');
}

clearDatabaseData().then(() => process.exit(0));
