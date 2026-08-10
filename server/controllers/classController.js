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
  return str;
}

export const getAllClasses = (req, res) => {
  try {
    const classes = db.getCollection('classes');
    const students = db.getCollection('students');

    const classesWithLiveCounts = classes.map(c => {
      const liveCount = students.filter(s =>
        normalizeGrade(s.className).toLowerCase() === normalizeGrade(c.className).toLowerCase() &&
        normalizeSection(s.section).toLowerCase() === normalizeSection(c.section).toLowerCase()
      ).length;

      return {
        ...c,
        studentCount: liveCount
      };
    });

    res.json({ classes: classesWithLiveCounts });
  } catch (err) {
    console.error('getAllClasses error:', err);
    res.status(500).json({ message: 'Failed to fetch classes.' });
  }
};

export const createClass = (req, res) => {
  try {
    const { className, section, roomNo, classTeacher } = req.body;

    if (!className || !section) {
      return res.status(400).json({ message: 'Class name and section are required.' });
    }

    const existing = db.findOne('classes', c => String(c.className).toLowerCase() === String(className).toLowerCase() && String(c.section).toLowerCase() === String(section).toLowerCase());
    if (existing) {
      return res.status(400).json({ message: `Class ${className}-${section} already exists.` });
    }

    const newClass = db.insert('classes', {
      className,
      section,
      roomNo: roomNo || `Room ${className}-${section}`,
      classTeacher: classTeacher || 'Unassigned',
      studentCount: 0
    });

    res.status(201).json({ message: 'Class created successfully', class: newClass });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create class.' });
  }
};

export const updateClassTeacher = (req, res) => {
  try {
    const { id } = req.params;
    const { classTeacher } = req.body;

    const cls = db.findById('classes', id);
    if (!cls) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    const updated = db.updateById('classes', id, { classTeacher: classTeacher || 'Unassigned' });

    if (classTeacher && classTeacher !== 'Unassigned') {
      const assignedStr = `${cls.className} ${cls.section}`;
      db.update('teachers', t => t.name.toLowerCase() === classTeacher.toLowerCase(), {
        classTeacherOf: assignedStr
      });
      db.update('users', u => u.name.toLowerCase() === classTeacher.toLowerCase(), {
        assignedClass: assignedStr
      });
    }

    res.json({ message: `Assigned ${classTeacher} as Class Teacher for Class ${cls.className} ${cls.section}`, class: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to assign class teacher.' });
  }
};


export const batchGenerateClasses = (req, res) => {
  try {
    const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
    const sections = ['sec-A', 'sec-B'];

    let addedCount = 0;

    indianGrades.forEach((grade) => {
      sections.forEach((sec) => {
        const existing = db.findOne('classes', c => String(c.className).toLowerCase() === String(grade).toLowerCase() && String(c.section).toLowerCase() === String(sec).toLowerCase());
        if (!existing) {
          db.insert('classes', {
            className: grade,
            section: sec,
            roomNo: `Classroom ${grade}-${sec.toUpperCase()}`,
            classTeacher: 'Unassigned',
            studentCount: 0
          });
          addedCount++;
        }
      });
    });

    const updatedClasses = db.getCollection('classes');
    res.json({
      message: `Batch generation complete! Created ${addedCount} new classes (LKG to 10th with sec-A & sec-B).`,
      count: updatedClasses.length,
      classes: updatedClasses
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to batch generate classes.' });
  }
};

export const getAllSubjects = (req, res) => {
  try {
    const subjects = db.getCollection('subjects');
    res.json({ subjects });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch subjects.' });
  }
};

export const createSubject = (req, res) => {
  try {
    const { name, code, className, teacher } = req.body;

    if (!name || !code) {
      return res.status(400).json({ message: 'Subject name and code are required.' });
    }

    const newSubject = db.insert('subjects', {
      name,
      code,
      className: className || 'All',
      teacher: teacher || 'Unassigned'
    });

    res.status(201).json({ message: 'Subject created successfully', subject: newSubject });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create subject.' });
  }
};

export const getTimetable = (req, res) => {
  try {
    const { className, section } = req.query;
    let timetable = db.getCollection('timetables');

    if (className) {
      timetable = timetable.filter(t => String(t.className) === String(className));
    }
    if (section) {
      timetable = timetable.filter(t => t.section.toLowerCase() === section.toLowerCase());
    }

    res.json({ timetable });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch timetable.' });
  }
};

export const addTimetableEntry = (req, res) => {
  try {
    const { className, section, day, period, time, subject, teacher, room } = req.body;

    if (!className || !day || !period || !subject) {
      return res.status(400).json({ message: 'Class, day, period, and subject are required.' });
    }

    const newEntry = db.insert('timetables', {
      className,
      section: section || 'sec-A',
      day,
      period: Number(period),
      time: time || '09:00 AM - 09:50 AM',
      subject,
      teacher: teacher || 'Assigned Teacher',
      room: room || 'Room 101'
    });

    res.status(201).json({ message: 'Timetable entry added successfully', entry: newEntry });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add timetable entry.' });
  }
};

export const updateTimetableEntry = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const entry = db.findById('timetables', id);
    if (!entry) {
      return res.status(404).json({ message: 'Timetable slot not found.' });
    }

    const updated = db.updateById('timetables', id, {
      ...updates,
      period: Number(updates.period || entry.period)
    });

    res.json({ message: 'Timetable slot updated successfully', entry: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update timetable slot.' });
  }
};

export const deleteTimetableEntry = (req, res) => {
  try {
    const { id } = req.params;
    const deletedCount = db.deleteById('timetables', id);

    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Timetable slot not found.' });
    }

    res.json({ message: 'Timetable slot deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete timetable slot.' });
  }
};

export const getAcademicCalendar = (req, res) => {
  try {
    let calendar = db.getCollection('calendar');
    if (!calendar || calendar.length === 0) {
      const initialEvents = [
        { id: 'cal_1', title: 'Independence Day Holiday', date: '2026-08-15', category: 'Gazetted Holiday', description: 'National Holiday' },
        { id: 'cal_2', title: 'Parent-Teacher Meeting (PTM)', date: '2026-08-20', category: 'PTM', description: 'Quarterly Parent Interaction' },
        { id: 'cal_3', title: 'Mid-Term Examinations', date: '2026-09-15', category: 'Examination', description: 'Mid-Term Exams LKG-10th' },
        { id: 'cal_4', title: 'Diwali Festive Break', date: '2026-11-01', category: 'Vacation', description: 'School closed for Diwali' }
      ];
      initialEvents.forEach(item => db.insert('calendar', item));
      calendar = db.getCollection('calendar');
    }
    res.json({ calendar });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch academic calendar.' });
  }
};

export const addCalendarEvent = (req, res) => {
  try {
    const { title, date, category, description } = req.body;
    if (!title || !date) {
      return res.status(400).json({ message: 'Title and Date are required.' });
    }
    const newEvent = db.insert('calendar', {
      title,
      date,
      category: category || 'Gazetted Holiday',
      description: description || ''
    });
    res.status(201).json({ message: 'Calendar event added successfully', event: newEvent });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add calendar event.' });
  }
};

export const deleteCalendarEvent = (req, res) => {
  try {
    const { id } = req.params;
    const deletedCount = db.deleteById('calendar', id);
    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Calendar event not found.' });
    }
    res.json({ message: 'Calendar event deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete calendar event.' });
  }
};

