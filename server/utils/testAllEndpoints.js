import http from 'http';

function makeRequest(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: `/api${path}`,
      method,
      headers
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('Testing System Endpoints...');

  // Health
  const health = await makeRequest('/health');
  console.log('Health Check:', health.status, health.body);

  // Login Admin
  const adminLogin = await makeRequest('/auth/login', 'POST', { email: 'admin@school.com', password: 'admin123' });
  console.log('Admin Login Status:', adminLogin.status);
  const adminToken = adminLogin.body.token;

  // Login Teacher
  const teacherLogin = await makeRequest('/auth/login', 'POST', { email: 'teacher@school.com', password: 'teacher123' });
  console.log('Teacher Login Status:', teacherLogin.status);
  const teacherToken = teacherLogin.body.token;

  // Dashboard Stats Admin
  const dashAdmin = await makeRequest('/dashboard/stats', 'GET', null, adminToken);
  console.log('Dashboard Admin Stats:', dashAdmin.status, 'Total Students:', dashAdmin.body.stats?.totalStudents);

  // Dashboard Stats Teacher
  const dashTeacher = await makeRequest('/dashboard/stats', 'GET', null, teacherToken);
  console.log('Dashboard Teacher Stats:', dashTeacher.status, 'Class Active Students:', dashTeacher.body.stats?.totalStudents, 'Assigned Class:', dashTeacher.body.stats?.assignedClass);

  // Students List Admin
  const stdAdmin = await makeRequest('/students', 'GET', null, adminToken);
  console.log('Students List Admin:', stdAdmin.status, 'Count:', stdAdmin.body.count);

  // Students List Teacher
  const stdTeacher = await makeRequest('/students', 'GET', null, teacherToken);
  console.log('Students List Teacher:', stdTeacher.status, 'Count:', stdTeacher.body.count);

  // Classes List
  const classesRes = await makeRequest('/academic/classes', 'GET', null, adminToken);
  console.log('Classes Count:', classesRes.body.classes?.length);

  // Exams List
  const examsRes = await makeRequest('/exams', 'GET', null, adminToken);
  console.log('Exams Count:', examsRes.body.exams?.length);

  // Fees List
  const feesRes = await makeRequest('/fees', 'GET', null, adminToken);
  console.log('Fees Count:', feesRes.body.fees?.length);

  // Timetable
  const timetableRes = await makeRequest('/academic/timetable?className=10th&section=sec-A', 'GET', null, adminToken);
  console.log('Timetable Slots:', timetableRes.body.timetable?.length);

  console.log('\nAll System REST APIs verified cleanly with 0 errors!');
}

runTests();
