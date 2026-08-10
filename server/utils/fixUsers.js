import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';

async function fixDemoUsers() {
  const salt = await bcrypt.genSalt(10);

  const defaultUsers = [
    {
      id: 'usr_admin',
      name: 'Dr. Robert Vance',
      email: 'admin@school.com',
      password: await bcrypt.hash('admin123', salt),
      role: 'ADMIN',
      phone: '+1 555-0192',
      department: 'School Administration'
    },
    {
      id: 'usr_principal',
      name: 'Dr. Evelyn Vance',
      email: 'principal@school.com',
      password: await bcrypt.hash('principal123', salt),
      role: 'PRINCIPAL',
      phone: '+1 555-0100',
      department: 'Office of the Principal'
    },
    {
      id: 'usr_teacher1',
      name: 'Sarah Jenkins',
      email: 'teacher@school.com',
      password: await bcrypt.hash('teacher123', salt),
      role: 'TEACHER',
      assignedClass: '10th sec-A',
      phone: '+1 555-0144',
      department: 'Mathematics'
    },
    {
      id: 'usr_parent1',
      name: 'Sunil Sharma',
      email: 'parent@school.com',
      password: await bcrypt.hash('parent123', salt),
      role: 'PARENT',
      phone: '+1 555-0155',
      childRollNo: '101'
    }
  ];

  defaultUsers.forEach(u => {
    const existing = db.findOne('users', x => x.email.toLowerCase() === u.email.toLowerCase());
    if (!existing) {
      db.insert('users', u);
      console.log(`Added missing user account: ${u.email} (${u.role})`);
    } else {
      existing.password = u.password;
      existing.role = u.role;
      existing.assignedClass = u.assignedClass || existing.assignedClass;
      db.save();
      console.log(`Updated credentials for: ${u.email}`);
    }
  });

  console.log('✅ Demo user login accounts verified and ready!');
}

fixDemoUsers();
