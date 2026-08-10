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

function syncCounts() {
  const classes = db.getCollection('classes');
  const students = db.getCollection('students');

  classes.forEach(c => {
    const count = students.filter(s =>
      normalizeGrade(s.className).toLowerCase() === normalizeGrade(c.className).toLowerCase() &&
      normalizeSection(s.section).toLowerCase() === normalizeSection(c.section).toLowerCase()
    ).length;

    db.updateById('classes', c.id, { studentCount: count });
  });

  console.log('✅ Class student counts synced cleanly with live student database!');
}

syncCounts();
