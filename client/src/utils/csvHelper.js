export function downloadSampleTemplate() {
  const headers = ['RollNo', 'Name', 'Class', 'Section', 'DOB', 'Gender', 'ParentName', 'ParentPhone', 'Address', 'Email', 'BloodGroup'];
  
  const sampleRows = [
    ['101', 'Aarav Sharma', 'LKG', 'sec-A', '2021-04-12', 'Male', 'Rajesh Sharma', '+91 9876543210', 'Block A, Connaught Place, New Delhi', 'aarav.s@school.com', 'O+'],
    ['102', 'Ananya Patel', 'UKG', 'sec-A', '2020-08-22', 'Female', 'Vikram Patel', '+91 9876543211', 'MG Road, Bengaluru, Karnataka', 'ananya.p@school.com', 'A+'],
    ['201', 'Rohan Gupta', '1st', 'sec-B', '2019-01-15', 'Male', 'Sunil Gupta', '+91 9876543212', 'Park Street, Kolkata, West Bengal', 'rohan.g@school.com', 'B+'],
    ['501', 'Diya Verma', '5th', 'sec-A', '2015-11-05', 'Female', 'Amit Verma', '+91 9876543213', 'Banjara Hills, Hyderabad, Telangana', 'diya.v@school.com', 'AB+'],
    ['1001', 'Vihaan Iyer', '10th', 'sec-A', '2010-06-30', 'Male', 'Karthik Iyer', '+91 9876543214', 'Anna Nagar, Chennai, Tamil Nadu', 'vihaan.i@school.com', 'O-']
  ];

  const csvContent = [
    headers.join(','),
    ...sampleRows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'students_import_template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function parseCSVText(csvText) {
  if (!csvText) return [];

  const lines = csvText.split(/\r\n|\n|\r/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return [];

  const parseRow = (text) => {
    const result = [];
    let cell = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        if (inQuotes && text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(cell.trim());
        cell = '';
      } else {
        cell += char;
      }
    }
    result.push(cell.trim());
    return result;
  };

  const headers = parseRow(lines[0]).map(h => h.replace(/^"|"$/g, '').trim());

  const dataRows = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseRow(lines[i]).map(v => v.replace(/^"|"$/g, '').trim());
    if (values.length === 0 || (values.length === 1 && values[0] === '')) continue;

    const rowObj = {};
    headers.forEach((h, idx) => {
      const key = h.toLowerCase().replace(/[^a-z0-9]/g, '');
      const value = values[idx] || '';

      if (key === 'rollno' || key === 'roll') rowObj.rollNo = value;
      else if (key === 'name' || key === 'studentname') rowObj.name = value;
      else if (key === 'class' || key === 'classname' || key === 'grade') rowObj.className = value;
      else if (key === 'section' || key === 'sec') rowObj.section = value;
      else if (key === 'dob' || key === 'dateofbirth') rowObj.dob = value;
      else if (key === 'gender' || key === 'sex') rowObj.gender = value;
      else if (key === 'parentname' || key === 'fathername' || key === 'guardian') rowObj.parentName = value;
      else if (key === 'parentphone' || key === 'phone' || key === 'contact') rowObj.parentPhone = value;
      else if (key === 'address') rowObj.address = value;
      else if (key === 'email') rowObj.email = value;
      else if (key === 'bloodgroup' || key === 'blood') rowObj.bloodGroup = value;
    });

    if (rowObj.name || rowObj.rollNo) {
      dataRows.push(rowObj);
    }
  }

  return dataRows;
}

export function downloadTeacherSampleTemplate() {
  const headers = ['TeacherID', 'Name', 'Email', 'Phone', 'Subject', 'Qualification', 'ExperienceYears', 'Salary'];
  
  const sampleRows = [
    ['TCH101', 'Dr. Rajesh Kumar', 'rajesh.k@school.com', '+91 9876543220', 'Mathematics', 'Ph.D. in Mathematics', '12', '65000'],
    ['TCH102', 'Sunita Verma', 'sunita.v@school.com', '+91 9876543221', 'Science', 'M.Sc. Physics', '8', '55000'],
    ['TCH103', 'Vikram Singh', 'vikram.s@school.com', '+91 9876543222', 'English', 'M.A. English Literature', '10', '58000'],
    ['TCH104', 'Pooja Hegde', 'pooja.h@school.com', '+91 9876543223', 'Social Studies', 'M.A. History', '6', '52000'],
    ['TCH105', 'Arjun Reddy', 'arjun.r@school.com', '+91 9876543224', 'Computer Science', 'M.Tech CSE', '5', '60000']
  ];

  const csvContent = [
    headers.join(','),
    ...sampleRows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'teachers_import_template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function parseTeacherCSVText(csvText) {
  if (!csvText) return [];

  const lines = csvText.split(/\r\n|\n|\r/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return [];

  const parseRow = (text) => {
    const result = [];
    let cell = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        if (inQuotes && text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(cell.trim());
        cell = '';
      } else {
        cell += char;
      }
    }
    result.push(cell.trim());
    return result;
  };

  const headers = parseRow(lines[0]).map(h => h.replace(/^"|"$/g, '').trim());

  const dataRows = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseRow(lines[i]).map(v => v.replace(/^"|"$/g, '').trim());
    if (values.length === 0 || (values.length === 1 && values[0] === '')) continue;

    const rowObj = {};
    headers.forEach((h, idx) => {
      const key = h.toLowerCase().replace(/[^a-z0-9]/g, '');
      const value = values[idx] || '';

      if (key === 'teacherid' || key === 'id') rowObj.teacherId = value;
      else if (key === 'name' || key === 'teachername') rowObj.name = value;
      else if (key === 'email') rowObj.email = value;
      else if (key === 'phone' || key === 'contact') rowObj.phone = value;
      else if (key === 'subject' || key === 'dept') rowObj.subject = value;
      else if (key === 'qualification' || key === 'degree') rowObj.qualification = value;
      else if (key === 'experienceyears' || key === 'experience' || key === 'exp') rowObj.experienceYears = value;
      else if (key === 'salary' || key === 'pay') rowObj.salary = value;
    });

    if (rowObj.name || rowObj.email || rowObj.teacherId) {
      dataRows.push(rowObj);
    }
  }

  return dataRows;
}
