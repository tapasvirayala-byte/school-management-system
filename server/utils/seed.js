import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';

export async function seedDatabase() {
  console.log('🌱 Starting Database Seeding...');
  db.reset();

  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const principalPassword = await bcrypt.hash('principal123', salt);
  const teacherPassword = await bcrypt.hash('teacher123', salt);
  const parentPassword = await bcrypt.hash('parent123', salt);

  // 1. Users (Admin, Principal, Teachers, Parent) - Student login accounts removed as requested
  const users = [
    {
      id: 'usr_admin',
      name: 'Dr. Robert Vance',
      email: 'admin@school.com',
      password: adminPassword,
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      phone: '+1 555-0192',
      department: 'School Administration'
    },
    {
      id: 'usr_principal',
      name: 'Dr. Evelyn Vance',
      email: 'principal@school.com',
      password: principalPassword,
      role: 'PRINCIPAL',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      phone: '+1 555-0100',
      department: 'Office of the Principal'
    },
    {
      id: 'usr_teacher1',
      name: 'Sarah Jenkins',
      email: 'teacher@school.com',
      password: teacherPassword,
      role: 'TEACHER',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      phone: '+1 555-0144',
      subject: 'Mathematics'
    },
    {
      id: 'usr_teacher2',
      name: 'Marcus Brody',
      email: 'm.brody@school.com',
      password: teacherPassword,
      role: 'TEACHER',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      phone: '+1 555-0178',
      subject: 'Physics'
    },
    {
      id: 'usr_parent1',
      name: 'Sunil Sharma',
      email: 'parent@school.com',
      password: parentPassword,
      role: 'PARENT',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      phone: '+1 555-0155',
      childRollNo: '101'
    }
  ];

  users.forEach(u => db.insert('users', u));

  // 2. Teachers
  const teachers = [
    {
      id: 'tch_101',
      employeeId: 'T-2024-01',
      userId: 'usr_teacher1',
      name: 'Sarah Jenkins',
      email: 'teacher@school.com',
      subject: 'Mathematics',
      qualification: 'M.Sc. Mathematics, B.Ed.',
      experience: '8 Years',
      classTeacherOf: '10-A',
      contact: '+1 555-0144',
      joinDate: '2018-08-15'
    },
    {
      id: 'tch_102',
      employeeId: 'T-2022-04',
      userId: 'usr_teacher2',
      name: 'Marcus Brody',
      email: 'm.brody@school.com',
      subject: 'Physics',
      qualification: 'Ph.D. Applied Physics',
      experience: '12 Years',
      classTeacherOf: '10-B',
      contact: '+1 555-0178',
      joinDate: '2015-06-01'
    },
    {
      id: 'tch_103',
      employeeId: 'T-2023-09',
      name: 'Elena Rostova',
      email: 'e.rostova@school.com',
      subject: 'Chemistry',
      qualification: 'M.Sc. Organic Chemistry',
      experience: '6 Years',
      classTeacherOf: '9-A',
      contact: '+1 555-0189',
      joinDate: '2020-01-10'
    },
    {
      id: 'tch_104',
      employeeId: 'T-2021-03',
      name: 'David Miller',
      email: 'd.miller@school.com',
      subject: 'English Literature',
      qualification: 'M.A. English, TEFL',
      experience: '10 Years',
      classTeacherOf: '11-A',
      contact: '+1 555-0111',
      joinDate: '2017-09-01'
    }
  ];

  teachers.forEach(t => db.insert('teachers', t));

  // 3. Classes & Subjects
  const classes = [
    { id: 'cls_10a', className: '10', section: 'A', roomNo: 'Room 301', classTeacher: 'Sarah Jenkins', studentCount: 32 },
    { id: 'cls_10b', className: '10', section: 'B', roomNo: 'Room 302', classTeacher: 'Marcus Brody', studentCount: 28 },
    { id: 'cls_9a', className: '9', section: 'A', roomNo: 'Room 201', classTeacher: 'Elena Rostova', studentCount: 30 },
    { id: 'cls_11a', className: '11', section: 'A', roomNo: 'Room 401', classTeacher: 'David Miller', studentCount: 25 }
  ];

  classes.forEach(c => db.insert('classes', c));

  const subjects = [
    { id: 'sub_1', name: 'Mathematics', code: 'MATH-10', className: '10', teacher: 'Sarah Jenkins' },
    { id: 'sub_2', name: 'Physics', code: 'PHY-10', className: '10', teacher: 'Marcus Brody' },
    { id: 'sub_3', name: 'Chemistry', code: 'CHEM-10', className: '10', teacher: 'Elena Rostova' },
    { id: 'sub_4', name: 'English Literature', code: 'ENG-10', className: '10', teacher: 'David Miller' },
    { id: 'sub_5', name: 'Computer Science', code: 'CS-10', className: '10', teacher: 'Sarah Jenkins' }
  ];

  subjects.forEach(s => db.insert('subjects', s));

  // 4. Students (ALL DATA INTATC IN DATABASE)
  const students = [
    {
      id: 'std_101',
      rollNo: '101',
      name: 'Rahul Sharma',
      email: 'rahul.s@school.com',
      className: '10',
      section: 'A',
      dob: '2009-04-14',
      gender: 'Male',
      parentName: 'Sunil Sharma',
      parentPhone: '+1 555-0155',
      address: '742 Evergreen Terrace, Springfield',
      bloodGroup: 'O+',
      status: 'Active'
    },
    {
      id: 'std_102',
      rollNo: '102',
      name: 'Priya Patel',
      email: 'priya.patel@school.com',
      className: '10',
      section: 'A',
      dob: '2009-08-22',
      gender: 'Female',
      parentName: 'Rajesh Patel',
      parentPhone: '+1 555-0166',
      address: '123 Maple Street, Oakville',
      bloodGroup: 'A+',
      status: 'Active'
    },
    {
      id: 'std_103',
      rollNo: '103',
      name: 'Aarav Verma',
      email: 'aarav.v@school.com',
      className: '10',
      section: 'A',
      dob: '2009-01-11',
      gender: 'Male',
      parentName: 'Vikram Verma',
      parentPhone: '+1 555-0177',
      address: '456 Pine Road, Springfield',
      bloodGroup: 'B+',
      status: 'Active'
    },
    {
      id: 'std_104',
      rollNo: '104',
      name: 'Ananya Gupta',
      email: 'ananya.g@school.com',
      className: '10',
      section: 'A',
      dob: '2009-11-30',
      gender: 'Female',
      parentName: 'Amit Gupta',
      parentPhone: '+1 555-0188',
      address: '89 Willow Way, Fairview',
      bloodGroup: 'AB+',
      status: 'Active'
    },
    {
      id: 'std_105',
      rollNo: '105',
      name: 'Ethan Hunt',
      email: 'ethan.h@school.com',
      className: '10',
      section: 'B',
      dob: '2009-06-15',
      gender: 'Male',
      parentName: 'James Hunt',
      parentPhone: '+1 555-0199',
      address: '12 Mission Blvd, Metro City',
      bloodGroup: 'O-',
      status: 'Active'
    }
  ];

  students.forEach(s => db.insert('students', s));

  // 5. Timetables
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [
    { period: 1, time: '08:30 AM - 09:20 AM', subject: 'Mathematics', teacher: 'Sarah Jenkins', room: '301' },
    { period: 2, time: '09:20 AM - 10:10 AM', subject: 'Physics', teacher: 'Marcus Brody', room: 'Lab 2' },
    { period: 3, time: '10:20 AM - 11:10 AM', subject: 'English', teacher: 'David Miller', room: '301' },
    { period: 4, time: '11:10 AM - 12:00 PM', subject: 'Chemistry', teacher: 'Elena Rostova', room: 'Lab 1' },
    { period: 5, time: '12:40 PM - 01:30 PM', subject: 'Computer Science', teacher: 'Sarah Jenkins', room: 'CS Lab' }
  ];

  days.forEach(day => {
    periods.forEach(p => {
      db.insert('timetables', {
        className: '10',
        section: 'A',
        day,
        period: p.period,
        time: p.time,
        subject: p.subject,
        teacher: p.teacher,
        room: p.room
      });
    });
  });

  // 6. Attendance records
  const today = new Date();
  for (let i = 0; i < 15; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const dateStr = d.toISOString().split('T')[0];

    students.forEach((s, idx) => {
      let status = 'PRESENT';
      if (s.rollNo === '103' && (i === 1 || i === 3 || i === 6 || i === 8 || i === 12)) {
        status = 'ABSENT';
      } else if (idx % 4 === 0 && i === 5) {
        status = 'LATE';
      }

      db.insert('attendance', {
        studentId: s.id,
        rollNo: s.rollNo,
        studentName: s.name,
        className: s.className,
        section: s.section,
        date: dateStr,
        status: status,
        remarks: status === 'LATE' ? 'Bus delayed by 15 mins' : ''
      });
    });
  }

  // 7. Exams & Marks
  const exams = [
    { id: 'ex_mid10', title: 'Mid-Term Examination 2026', className: '10', examDate: '2026-06-15', maxMarks: 100, status: 'Completed' },
    { id: 'ex_unit10', title: 'Unit Test 2', className: '10', examDate: '2026-07-20', maxMarks: 50, status: 'Completed' },
    { id: 'ex_final10', title: 'Final Annual Examination', className: '10', examDate: '2026-09-25', maxMarks: 100, status: 'Upcoming' }
  ];

  exams.forEach(ex => db.insert('exams', ex));

  const markEntries = [
    { studentId: 'std_101', rollNo: '101', studentName: 'Rahul Sharma', subject: 'Mathematics', marksObtained: 88, maxMarks: 100 },
    { studentId: 'std_101', rollNo: '101', studentName: 'Rahul Sharma', subject: 'Physics', marksObtained: 84, maxMarks: 100 },
    { studentId: 'std_101', rollNo: '101', studentName: 'Rahul Sharma', subject: 'Chemistry', marksObtained: 91, maxMarks: 100 },
    { studentId: 'std_101', rollNo: '101', studentName: 'Rahul Sharma', subject: 'English', marksObtained: 85, maxMarks: 100 },
    { studentId: 'std_101', rollNo: '101', studentName: 'Rahul Sharma', subject: 'Computer Science', marksObtained: 95, maxMarks: 100 },

    { studentId: 'std_102', rollNo: '102', studentName: 'Priya Patel', subject: 'Mathematics', marksObtained: 95, maxMarks: 100 },
    { studentId: 'std_102', rollNo: '102', studentName: 'Priya Patel', subject: 'Physics', marksObtained: 92, maxMarks: 100 },
    { studentId: 'std_102', rollNo: '102', studentName: 'Priya Patel', subject: 'Chemistry', marksObtained: 89, maxMarks: 100 },

    { studentId: 'std_103', rollNo: '103', studentName: 'Aarav Verma', subject: 'Mathematics', marksObtained: 58, maxMarks: 100 },
    { studentId: 'std_103', rollNo: '103', studentName: 'Aarav Verma', subject: 'Physics', marksObtained: 62, maxMarks: 100 },
    { studentId: 'std_103', rollNo: '103', studentName: 'Aarav Verma', subject: 'Chemistry', marksObtained: 54, maxMarks: 100 }
  ];

  markEntries.forEach(m => db.insert('marks', { examId: 'ex_mid10', ...m }));

  // 8. Fees & Invoices
  const feeInvoices = [
    {
      id: 'fee_101_q1',
      studentId: 'std_101',
      rollNo: '101',
      studentName: 'Rahul Sharma',
      className: '10-A',
      title: 'Term 1 Tuition & Tech Fee',
      feeType: 'Tuition Fee',
      amount: 1450,
      dueDate: '2026-08-30',
      status: 'PAID',
      paidDate: '2026-08-02',
      paymentMethod: 'Credit Card',
      receiptNo: 'RCP-2026-8841'
    },
    {
      id: 'fee_101_q2',
      studentId: 'std_101',
      rollNo: '101',
      studentName: 'Rahul Sharma',
      className: '10-A',
      title: 'Term 2 Tuition & Transport Fee',
      feeType: 'Tuition + Transport',
      amount: 1700,
      dueDate: '2026-10-15',
      status: 'PENDING',
      paidDate: null,
      paymentMethod: null,
      receiptNo: null
    },
    {
      id: 'fee_102_q1',
      studentId: 'std_102',
      rollNo: '102',
      studentName: 'Priya Patel',
      className: '10-A',
      title: 'Term 1 Tuition Fee',
      feeType: 'Tuition Fee',
      amount: 1450,
      dueDate: '2026-08-30',
      status: 'PAID',
      paidDate: '2026-07-28',
      paymentMethod: 'Bank Transfer',
      receiptNo: 'RCP-2026-7910'
    },
    {
      id: 'fee_103_q1',
      studentId: 'std_103',
      rollNo: '103',
      studentName: 'Aarav Verma',
      className: '10-A',
      title: 'Term 1 Tuition & Hostel Fee',
      feeType: 'Tuition + Hostel',
      amount: 2200,
      dueDate: '2026-08-15',
      status: 'OVERDUE',
      paidDate: null,
      paymentMethod: null,
      receiptNo: null
    }
  ];

  feeInvoices.forEach(f => db.insert('fees', f));

  // 9. Notices & Announcements
  const notices = [
    {
      id: 'ntc_1',
      title: 'Annual Science Fair 2026 Registration Open',
      content: 'Students from Grade 8-12 are invited to register their science projects by August 20th. Cash prizes and certificates will be awarded to top 3 projects.',
      category: 'Event',
      targetRole: 'ALL',
      date: '2026-08-05',
      author: 'Dr. Evelyn Vance (Principal)'
    },
    {
      id: 'ntc_2',
      title: 'Parent-Teacher Meeting (PTM) Scheduled',
      content: 'Quarterly PTM for Class 9 and 10 will take place this Saturday, August 15th, from 09:00 AM to 01:00 PM in the auditorium.',
      category: 'Meeting',
      targetRole: 'ALL',
      date: '2026-08-07',
      author: 'Sarah Jenkins'
    },
    {
      id: 'ntc_3',
      title: 'Reminder: Term 2 Fee Payment Due Date',
      content: 'Parents are requested to settle pending tuition and transport fees prior to October 15th to avoid late payment surcharges.',
      category: 'Finance',
      targetRole: 'PARENT',
      date: '2026-08-08',
      author: 'Office of the Principal'
    }
  ];

  notices.forEach(n => db.insert('notices', n));

  console.log('✅ Database seeded: Principal account active, Student login role disabled, Student database records preserved!');
}

if (process.argv[1]?.includes('seed.js')) {
  seedDatabase().then(() => process.exit(0));
}
