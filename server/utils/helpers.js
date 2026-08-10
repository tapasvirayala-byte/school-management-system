import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_school_management_jwt_key_2026';

export const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      rollNo: user.rollNo || null,
      className: user.className || null,
      section: user.section || null
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
};

export const calculateGrade = (percentage) => {
  if (percentage >= 90) return { grade: 'A+', gpa: 4.0, status: 'Passed (Honors)' };
  if (percentage >= 80) return { grade: 'A', gpa: 3.7, status: 'Passed' };
  if (percentage >= 70) return { grade: 'B', gpa: 3.0, status: 'Passed' };
  if (percentage >= 60) return { grade: 'C', gpa: 2.0, status: 'Passed' };
  if (percentage >= 50) return { grade: 'D', gpa: 1.0, status: 'Passed' };
  return { grade: 'F', gpa: 0.0, status: 'Needs Improvement' };
};
