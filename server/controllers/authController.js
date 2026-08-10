import bcrypt from 'bcryptjs';
import { db } from '../config/db.js';
import { generateToken } from '../utils/helpers.js';

export const loginUser = async (req, res) => {
  try {
    const { email, password, loginType, rollNo, dob } = req.body;

    // Parent Login Flow via Child Roll Number & Child Date of Birth (YYYY-MM-DD)
    if (loginType === 'PARENT' || (rollNo && dob)) {
      const parentRoll = rollNo || email;
      const parentDob = dob || password;

      if (!parentRoll || !parentDob) {
        return res.status(400).json({ message: 'Please provide Child Roll Number and Date of Birth in YYYY-MM-DD format.' });
      }

      // Enforce YYYY-MM-DD format regex validation
      const dobRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dobRegex.test(parentDob.trim())) {
        return res.status(400).json({ message: 'Child Date of Birth must be in YYYY-MM-DD format (e.g. 2012-05-15).' });
      }

      const student = db.findOne('students', s => String(s.rollNo) === String(parentRoll).trim());
      if (!student) {
        return res.status(401).json({ message: `No registered student found with Roll Number #${parentRoll}.` });
      }

      // Check student DOB match if recorded
      if (student.dob && student.dob.trim() !== parentDob.trim()) {
        return res.status(401).json({ message: 'Incorrect Date of Birth for this student.' });
      }

      // Create scoped Parent User session object
      const parentUser = {
        id: `parent_${student.rollNo}`,
        name: student.parentName ? `Parent of ${student.name}` : `Parent (${student.name})`,
        email: `parent.roll${student.rollNo}@school.edu`,
        role: 'PARENT',
        childRollNo: student.rollNo,
        childName: student.name,
        childClass: student.className,
        childSection: student.section,
        phone: student.parentPhone || ''
      };

      const token = generateToken(parentUser);

      return res.json({
        message: 'Parent Portal Login Successful',
        token,
        user: parentUser,
        profile: student
      });
    }

    // Standard Staff / Admin / Teacher Login Flow
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }

    const user = db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.role === 'STUDENT') {
      return res.status(403).json({ message: 'Direct student login is disabled. Parents must log in using Child Roll No & Date of Birth.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    let linkedProfile = null;
    let assignedClass = '10th sec-A';

    if (user.role === 'TEACHER') {
      linkedProfile = db.findOne('teachers', t => t.email.toLowerCase() === user.email.toLowerCase());
      if (linkedProfile && linkedProfile.assignedClasses && linkedProfile.assignedClasses.length > 0) {
        assignedClass = linkedProfile.assignedClasses[0];
      }
    } else if (user.role === 'PARENT') {
      linkedProfile = db.findOne('students', s => String(s.rollNo) === String(user.childRollNo));
    }

    const token = generateToken(user);

    const userWithoutPassword = {
      ...user,
      assignedClass: user.role === 'TEACHER' ? (user.assignedClass || assignedClass) : null
    };
    delete userWithoutPassword.password;

    res.json({
      message: 'Login successful',
      token,
      user: userWithoutPassword,
      profile: linkedProfile
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login.' });
  }
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, assignedClass } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Please provide name, email, password, and role.' });
    }

    const upperRole = role.toUpperCase();
    if (upperRole === 'STUDENT') {
      return res.status(400).json({ message: 'Direct student account creation is disabled.' });
    }

    const existingUser = db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = db.insert('users', {
      name,
      email,
      password: hashedPassword,
      role: upperRole,
      phone: phone || '',
      assignedClass: upperRole === 'TEACHER' ? (assignedClass || '10th sec-A') : null,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
    });

    const token = generateToken(newUser);
    const userObj = { ...newUser };
    delete userObj.password;

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: userObj
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Server error during registration.' });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    if (req.user.role === 'PARENT') {
      const student = db.findOne('students', s => String(s.rollNo) === String(req.user.childRollNo || '101'));
      return res.json({
        user: {
          id: req.user.id,
          name: req.user.name || `Parent of ${student?.name || 'Student'}`,
          email: req.user.email,
          role: 'PARENT',
          childRollNo: req.user.childRollNo,
          childName: student?.name,
          childClass: student?.className,
          childSection: student?.section
        }
      });
    }

    const user = db.findById('users', req.user.id);
    if (!user || user.role === 'STUDENT') {
      return res.status(404).json({ message: 'User account not authorized.' });
    }
    const userObj = { ...user };
    delete userObj.password;

    if (user.role === 'TEACHER') {
      const teacher = db.findOne('teachers', t => t.email.toLowerCase() === user.email.toLowerCase());
      userObj.assignedClass = teacher?.assignedClasses?.[0] || user.assignedClass || '10th sec-A';
    }

    res.json({ user: userObj });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile.' });
  }
};
