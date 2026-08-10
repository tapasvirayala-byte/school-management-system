async function testTeacherUploadFlow() {
  console.log('1. Authenticating Admin via POST /api/auth/login...');
  const loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@school.com', password: 'admin123' })
  });

  const loginData = await loginRes.json();
  console.log('Login Status:', loginRes.status, '| Message:', loginData.message);

  if (!loginData.token) {
    console.error('❌ Login failed');
    return;
  }

  const token = loginData.token;
  console.log('✅ Received JWT Token:', token.substring(0, 30) + '...');

  console.log('2. Sending POST /api/teachers/bulk-upload with Authorization Bearer header...');
  const uploadRes = await fetch('http://localhost:5000/api/teachers/bulk-upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      teachers: [
        { teacherId: 'TCH101', name: 'Dr. Rajesh Kumar', email: 'rajesh.k@school.com', phone: '+91 9876543220', subject: 'Mathematics', qualification: 'Ph.D. in Mathematics', experienceYears: 12, salary: 65000 },
        { teacherId: 'TCH102', name: 'Sunita Verma', email: 'sunita.v@school.com', phone: '+91 9876543221', subject: 'Science', qualification: 'M.Sc. Physics', experienceYears: 8, salary: 55000 },
        { teacherId: 'TCH103', name: 'Vikram Singh', email: 'vikram.s@school.com', phone: '+91 9876543222', subject: 'English', qualification: 'M.A. English Literature', experienceYears: 10, salary: 58000 },
        { teacherId: 'TCH104', name: 'Pooja Hegde', email: 'pooja.h@school.com', phone: '+91 9876543223', subject: 'Social Studies', qualification: 'M.A. History', experienceYears: 6, salary: 52000 },
        { teacherId: 'TCH105', name: 'Arjun Reddy', email: 'arjun.r@school.com', phone: '+91 9876543224', subject: 'Computer Science', qualification: 'M.Tech CSE', experienceYears: 5, salary: 60000 }
      ]
    })
  });

  const uploadData = await uploadRes.json();
  console.log('Upload Result Status:', uploadRes.status);
  console.log('Upload Response:', uploadData);

  if (uploadRes.status === 200 && uploadData.successCount === 5) {
    console.log('🎉 VERIFICATION SUCCESS: All 5 teacher records uploaded and user accounts created!');
  } else {
    console.error('❌ Teacher verification failed');
  }
}

testTeacherUploadFlow().catch(console.error);
