async function testCompleteUploadFlow() {
  console.log('1. Authenticating Admin via POST /api/auth/login...');
  const loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@school.com', password: 'admin123' })
  });

  const loginData = await loginRes.json();
  console.log('Login Status:', loginRes.status, '| Message:', loginData.message);
  
  if (!loginData.token) {
    console.error('❌ Token acquisition failed!');
    return;
  }

  const token = loginData.token;
  console.log('✅ Received JWT Token:', token.substring(0, 30) + '...');

  console.log('2. Sending POST /api/students/bulk-upload with Authorization Bearer header...');
  const uploadRes = await fetch('http://localhost:5000/api/students/bulk-upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      students: [
        { rollNo: '101', name: 'Aarav Sharma', className: 'LKG', section: 'A', dob: '2021-04-12', parentName: 'Rajesh Sharma', parentPhone: '+91 9876543210' },
        { rollNo: '102', name: 'Ananya Patel', className: 'UKG', section: 'A', dob: '2020-08-22', parentName: 'Vikram Patel', parentPhone: '+91 9876543211' },
        { rollNo: '201', name: 'Rohan Gupta', className: '1st', section: 'B', dob: '2019-01-15', parentName: 'Sunil Gupta', parentPhone: '+91 9876543212' },
        { rollNo: '501', name: 'Diya Verma', className: '5th', section: 'A', dob: '2015-11-05', parentName: 'Amit Verma', parentPhone: '+91 9876543213' },
        { rollNo: '1001', name: 'Vihaan Iyer', className: '10th', section: 'A', dob: '2010-06-30', parentName: 'Karthik Iyer', parentPhone: '+91 9876543214' }
      ]
    })
  });

  const uploadData = await uploadRes.json();
  console.log('Upload Result Status:', uploadRes.status);
  console.log('Upload Response:', uploadData);

  if (uploadRes.status === 200 && uploadData.successCount === 5) {
    console.log('🎉 VERIFICATION SUCCESS: All 5 student records uploaded without 401/403 errors!');
  } else {
    console.error('❌ Verification failed');
  }
}

testCompleteUploadFlow().catch(console.error);
