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
  if (/^c$/i.test(str) || /^sec-?c$/i.test(str)) return 'sec-C';
  return str;
}

export const getAllStudents = (req, res) => {
  try {
    const { className, section, search } = req.query;
    let students = db.getCollection('students');

    if (req.user && req.user.role === 'TEACHER') {
      const teacher = db.findOne('teachers', t => t.email.toLowerCase() === req.user.email.toLowerCase());
      const assignedClassStr = teacher?.assignedClasses?.[0] || req.user.assignedClass || '10th sec-A';
      
      const parts = assignedClassStr.split(' ');
      const targetGrade = normalizeGrade(parts[0] || '10th');
      const targetSection = normalizeSection(parts[1] || 'sec-A');

      students = students.filter(s =>
        normalizeGrade(s.className).toLowerCase() === targetGrade.toLowerCase() &&
        normalizeSection(s.section).toLowerCase() === targetSection.toLowerCase()
      );
    } else {
      if (className) {
        const normC = normalizeGrade(className);
        students = students.filter(s => normalizeGrade(s.className).toLowerCase() === normC.toLowerCase());
      }
      if (section) {
        const normS = normalizeSection(section);
        students = students.filter(s => normalizeSection(s.section).toLowerCase() === normS.toLowerCase());
      }
    }

    if (search) {
      const q = search.toLowerCase();
      students = students.filter(s =>
        s.name?.toLowerCase().includes(q) ||
        s.rollNo?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.parentName?.toLowerCase().includes(q) ||
        s.parentPhone?.toLowerCase().includes(q)
      );
    }

    res.json({ count: students.length, students });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch students list.' });
  }
};

export const getStudentById = (req, res) => {
  try {
    const { id } = req.params;
    const student = db.findById('students', id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    res.json({ student });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch student details.' });
  }
};

export const createStudent = (req, res) => {
  try {
    const { rollNo, name, email, className, section, dob, gender, parentName, parentPhone, address, bloodGroup } = req.body;

    if (!rollNo || !name) {
      return res.status(400).json({ message: 'Roll number and student name are required.' });
    }

    const normClass = normalizeGrade(className);
    const normSec = normalizeSection(section);

    const existingRoll = db.findOne('students', s =>
      String(s.rollNo) === String(rollNo) &&
      normalizeGrade(s.className).toLowerCase() === normClass.toLowerCase() &&
      normalizeSection(s.section).toLowerCase() === normSec.toLowerCase()
    );

    if (existingRoll) {
      return res.status(400).json({ message: `Roll number ${rollNo} already exists in Class ${normClass} ${normSec}.` });
    }

    const newStudent = db.insert('students', {
      rollNo,
      name,
      email: email || `${rollNo}@school.com`,
      className: normClass,
      section: normSec,
      dob: dob || '2015-05-15',
      gender: gender || 'Other',
      parentName: parentName || 'N/A',
      parentPhone: parentPhone || '+91 98765 43210',
      address: address || '',
      bloodGroup: bloodGroup || 'O+',
      status: 'Active'
    });

    // Auto-create initial fee ledger record for newly added student
    db.insert('fees', {
      studentId: newStudent.id,
      rollNo: newStudent.rollNo,
      studentName: newStudent.name,
      className: normClass,
      section: normSec,
      title: `Annual Tuition & Academic Fee (${normClass} ${normSec})`,
      feeType: 'Tuition Fee',
      totalAmount: 15000,
      paidAmount: 0,
      remainingBalance: 15000,
      status: 'PENDING',
      dueDate: '2026-09-30',
      lastPaymentDate: null,
      receiptNo: null,
      paymentHistory: []
    });

    const existingClass = db.findOne('classes', c => normalizeGrade(c.className).toLowerCase() === normClass.toLowerCase() && normalizeSection(c.section).toLowerCase() === normSec.toLowerCase());
    if (!existingClass) {
      db.insert('classes', {
        className: normClass,
        section: normSec,
        roomNo: `Classroom ${normClass}-${normSec.toUpperCase()}`,
        classTeacher: 'Unassigned',
        studentCount: 1
      });
    } else {
      existingClass.studentCount = (existingClass.studentCount || 0) + 1;
      db.save();
    }

    res.status(201).json({ message: 'Student registered successfully!', student: newStudent });
  } catch (err) {
    console.error('Create student error:', err);
    res.status(500).json({ message: 'Failed to register student.' });
  }
};

export const bulkCreateStudents = (req, res) => {
  try {
    const { students } = req.body;

    if (!Array.isArray(students) || students.length === 0) {
      return res.status(400).json({ message: 'Valid non-empty array of students is required.' });
    }

    const insertedStudents = [];
    const skippedRecords = [];

    students.forEach((s) => {
      const rollNo = s.rollNo || s.roll_no || s.roll;
      const name = s.name || s.studentName || s.student_name;
      const className = normalizeGrade(s.className || s.class || s.grade || '10th');
      const section = normalizeSection(s.section || s.sec || 'sec-A');
      const email = s.email || `${rollNo}@school.com`;
      const dob = s.dob || s.dateOfBirth || '2015-05-15';
      const gender = s.gender || 'Other';
      const parentName = s.parentName || s.fatherName || s.parent_name || 'N/A';
      const parentPhone = s.parentPhone || s.phone || s.mobile || '+91 98765 43210';
      const address = s.address || '';
      const bloodGroup = s.bloodGroup || 'O+';

      if (!rollNo || !name) {
        skippedRecords.push({ record: s, reason: 'Missing Roll Number or Name' });
        return;
      }

      const duplicate = db.findOne('students', st =>
        String(st.rollNo) === String(rollNo) &&
        normalizeGrade(st.className).toLowerCase() === className.toLowerCase() &&
        normalizeSection(st.section).toLowerCase() === section.toLowerCase()
      );

      if (duplicate) {
        skippedRecords.push({ record: s, reason: `Duplicate Roll #${rollNo} in Class ${className} ${section}` });
        return;
      }

      const newStudent = db.insert('students', {
        rollNo: String(rollNo),
        name,
        email,
        className,
        section,
        dob,
        gender,
        parentName,
        parentPhone,
        address,
        bloodGroup,
        status: 'Active'
      });

      insertedStudents.push(newStudent);

      const existingClass = db.findOne('classes', c => normalizeGrade(c.className).toLowerCase() === className.toLowerCase() && normalizeSection(c.section).toLowerCase() === section.toLowerCase());
      if (!existingClass) {
        db.insert('classes', {
          className,
          section,
          roomNo: `Classroom ${className}-${section.toUpperCase()}`,
          classTeacher: 'Unassigned',
          studentCount: 1
        });
      } else {
        existingClass.studentCount = (existingClass.studentCount || 0) + 1;
        db.save();
      }
    });

    res.json({
      message: `Bulk import completed! Added ${insertedStudents.length} students. Skipped ${skippedRecords.length} records.`,
      successCount: insertedStudents.length,
      skippedCount: skippedRecords.length,
      skippedDetails: skippedRecords,
      students: insertedStudents
    });
  } catch (err) {
    console.error('Bulk upload error:', err);
    res.status(500).json({ message: 'Failed to process bulk student upload.' });
  }
};

export const bulkUploadStudents = bulkCreateStudents;

export const updateStudent = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = db.updateById('students', id, updates);
    if (!updated) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    // Keep fee record name in sync
    db.update('fees', f => f.studentId === id || String(f.rollNo) === String(updated.rollNo), {
      studentName: updated.name,
      className: normalizeGrade(updated.className),
      section: normalizeSection(updated.section)
    });

    res.json({ message: 'Student updated successfully', student: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update student.' });
  }
};

export const deleteStudent = (req, res) => {
  try {
    const { id } = req.params;
    const student = db.findById('students', id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    // Clean up associated fee records, attendance records, and parent/student logins
    db.delete('fees', f => f.studentId === id || String(f.rollNo) === String(student.rollNo));
    db.delete('attendance', a => a.studentId === id || String(a.rollNo) === String(student.rollNo));
    db.delete('users', u => String(u.childRollNo) === String(student.rollNo) || String(u.rollNo) === String(student.rollNo));

    db.deleteById('students', id);

    res.json({ message: 'Student and all associated records deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete student.' });
  }
};
