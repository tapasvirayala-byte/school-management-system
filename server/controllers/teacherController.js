import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';

export const getAllTeachers = (req, res) => {
  try {
    const { subject, search } = req.query;
    let teachers = db.getCollection('teachers');

    if (subject) {
      teachers = teachers.filter(t => t.subject.toLowerCase() === subject.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      teachers = teachers.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.email?.toLowerCase().includes(q)
      );
    }

    res.json({ count: teachers.length, teachers });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch teachers.' });
  }
};

export const getTeacherById = (req, res) => {
  try {
    const teacher = db.findById('teachers', req.params.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found.' });
    }

    res.json({ teacher });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch teacher details.' });
  }
};

export const createTeacher = async (req, res) => {
  try {
    const { teacherId, name, email, phone, subject, qualification, experienceYears, salary } = req.body;

    if (!name || !email || !subject) {
      return res.status(400).json({ message: 'Name, email, and subject are required.' });
    }

    const existing = db.findOne('teachers', t => t.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ message: `Teacher with email ${email} already exists.` });
    }

    const newTeacher = db.insert('teachers', {
      teacherId: teacherId || `TCH${100 + db.getCollection('teachers').length + 1}`,
      name,
      email,
      phone: phone || '+91 9876543210',
      subject,
      qualification: qualification || 'M.Sc. / B.Ed',
      experienceYears: Number(experienceYears || 5),
      salary: Number(salary || 50000),
      assignedClasses: ['10th sec-A', '9th sec-B'],
      status: 'Active'
    });

    // Auto-create user login account
    const existingUser = db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
    if (!existingUser) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('teacher123', salt);
      db.insert('users', {
        id: `usr_${newTeacher.id}`,
        name,
        email,
        password: hashedPassword,
        role: 'TEACHER',
        phone: phone || '+91 9876543210',
        department: subject
      });
    }

    res.status(201).json({ message: 'Teacher created successfully', teacher: newTeacher });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create teacher.' });
  }
};

export const bulkUploadTeachers = async (req, res) => {
  try {
    const { teachers: batchList } = req.body;

    if (!Array.isArray(batchList) || batchList.length === 0) {
      return res.status(400).json({ message: 'No teacher records provided for bulk upload.' });
    }

    const insertedTeachers = [];
    const skippedRecords = [];

    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('teacher123', salt);

    for (let idx = 0; idx < batchList.length; idx++) {
      const row = batchList[idx];
      const rowNum = idx + 1;

      const teacherId = row.teacherId || row.TeacherID || `TCH${101 + idx}`;
      const name = row.name || row.Name;
      const email = row.email || row.Email || `teacher${teacherId.toLowerCase()}@school.com`;
      const phone = row.phone || row.Phone || '+91 9876543210';
      const subject = row.subject || row.Subject || 'General';
      const qualification = row.qualification || row.Qualification || 'M.Sc. / B.Ed';
      const experienceYears = Number(row.experienceYears || row.ExperienceYears || row.experience || 5);
      const salary = Number(row.salary || row.Salary || 50000);

      if (!name || !email || !subject) {
        skippedRecords.push({ row: rowNum, reason: 'Missing required Name, Email, or Subject.' });
        continue;
      }

      const duplicate = db.findOne('teachers', t => t.email.toLowerCase() === email.toLowerCase());
      if (duplicate) {
        skippedRecords.push({ row: rowNum, email, name, reason: `Teacher with email ${email} already exists.` });
        continue;
      }

      const newTeacher = db.insert('teachers', {
        teacherId: String(teacherId),
        name,
        email,
        phone,
        subject,
        qualification,
        experienceYears,
        salary,
        assignedClasses: [`10th sec-A`, `9th sec-B`],
        status: 'Active'
      });

      insertedTeachers.push(newTeacher);

      const existingUser = db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
      if (!existingUser) {
        db.insert('users', {
          id: `usr_${newTeacher.id}`,
          name,
          email,
          password: defaultPassword,
          role: 'TEACHER',
          phone,
          department: subject
        });
      }
    }

    res.json({
      message: `Bulk teacher import completed! Added ${insertedTeachers.length} teachers. Skipped ${skippedRecords.length} records.`,
      successCount: insertedTeachers.length,
      skippedCount: skippedRecords.length,
      skippedDetails: skippedRecords,
      teachers: insertedTeachers
    });
  } catch (err) {
    console.error('Bulk teacher upload error:', err);
    res.status(500).json({ message: 'Failed to process bulk teacher upload.' });
  }
};

export const updateTeacher = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const teacher = db.findById('teachers', id);
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found.' });
    }

    const updated = db.updateById('teachers', id, {
      ...updates,
      experienceYears: Number(updates.experienceYears || teacher.experienceYears),
      salary: Number(updates.salary || teacher.salary)
    });

    // Sync matching user email and name if updated
    if (updates.email || updates.name) {
      const user = db.findOne('users', u => u.email.toLowerCase() === teacher.email.toLowerCase());
      if (user) {
        if (updates.name) user.name = updates.name;
        if (updates.email) user.email = updates.email;
        if (updates.phone) user.phone = updates.phone;
        if (updates.subject) user.department = updates.subject;
        db.save();
      }
    }

    res.json({ message: 'Teacher updated successfully', teacher: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update teacher.' });
  }
};

export const deleteTeacher = (req, res) => {
  try {
    const { id } = req.params;
    const teacher = db.findById('teachers', id);
    const deletedCount = db.deleteById('teachers', id);

    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Teacher not found.' });
    }

    // Clean up user login account
    if (teacher && teacher.email) {
      db.data.users = db.data.users.filter(u => u.email.toLowerCase() !== teacher.email.toLowerCase());
      db.save();
    }

    res.json({ message: 'Teacher deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete teacher.' });
  }
};
