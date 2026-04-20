const axios = require('axios');

const API_URL = 'http://localhost:5000';

async function testAPIs() {
  try {
    console.log('========== TESTING APIS ==========\n');

    // 1. Login
    console.log('🔐 Testing Login...');
    const loginRes = await axios.post(`${API_URL}/api/auth/login`, {
      email: 'ahmed@example.com',
      password: 'password123'
    });
    console.log('✅ Login successful');
    const { token, user } = loginRes.data;
    console.log(`   Token: ${token.substring(0, 30)}...`);
    console.log(`   User: ${user.name} (${user.role})\n`);

    // Create auth headers
    const headers = { Authorization: `Bearer ${token}` };

    // 2. Create Daily Log
    console.log('📝 Testing Create Daily Log...');
    const logRes = await axios.post(`${API_URL}/api/internee/logs`, {
      date: new Date().toISOString().split('T')[0],
      mood: 'GOOD',
      text: 'Great progress on onboarding!'
    }, { headers });
    console.log('✅ Daily log created');
    console.log(`   ID: ${logRes.data.id}, Mood: ${logRes.data.mood}\n`);

    // 3. Get Daily Logs
    console.log('📖 Testing Get Daily Logs...');
    const logsRes = await axios.get(`${API_URL}/api/internee/logs`, { headers });
    console.log(`✅ Fetched ${logsRes.data.length} logs\n`);

    // 4. Get Tasks
    console.log('📋 Testing Get Tasks...');
    const tasksRes = await axios.get(`${API_URL}/api/internee/tasks`, { headers });
    console.log(`✅ Fetched ${tasksRes.data.length} tasks`);
    if (tasksRes.data.length > 0) {
      console.log(`   First task: "${tasksRes.data[0].title}" (${tasksRes.data[0].status})\n`);
    }

    // 5. Check in Attendance
    console.log('✅ Testing Attendance Check-in...');
    const attendanceRes = await axios.post(`${API_URL}/api/internee/attendance/check-in`, {
      date: new Date().toISOString().split('T')[0],
      status: 'PRESENT',
      latitude: 24.8607,
      longitude: 67.0011,
      locationLabel: 'Office A'
    }, { headers });
    console.log('✅ Attendance checked in');
    console.log(`   Status: ${attendanceRes.data.status}, Location: ${attendanceRes.data.locationLabel}\n`);

    // 6. Submit Weekly Report
    console.log('📊 Testing Weekly Report...');
    const reportRes = await axios.post(`${API_URL}/api/internee/reports/weekly`, {
      weekOf: new Date().toISOString().split('T')[0],
      accomplishments: 'Completed onboarding and reviewed codebase',
      blockers: 'None so far',
      nextSteps: 'Start first feature development'
    }, { headers });
    console.log('✅ Weekly report submitted');
    console.log(`   ID: ${reportRes.data.id}\n`);

    // 7. Upload CV
    console.log('📄 Testing CV Upload...');
    const cvRes = await axios.post(`${API_URL}/api/internee/cv/upload`, {
      fileName: 'resume.pdf',
      fileSize: 256000,
      dataUrl: 'data:application/pdf;base64,JVBERi0x...'
    }, { headers });
    console.log('✅ CV uploaded');
    console.log(`   Score: ${cvRes.data.aiScore}/100\n`);

    // 8. Get CV
    console.log('📄 Testing Get CV...');
    const getCvRes = await axios.get(`${API_URL}/api/internee/cv`, { headers });
    console.log('✅ CV retrieved');
    console.log(`   Score: ${getCvRes.data.aiScore}/100\n`);

    // 9. Coach Tests - Login as Coach
    console.log('👨‍🏫 Testing Coach Features (logging in as coach)...');
    const coachLoginRes = await axios.post(`${API_URL}/api/auth/login`, {
      email: 'coach@example.com',
      password: 'password123'
    });
    const coachToken = coachLoginRes.data.token;
    const coachHeaders = { Authorization: `Bearer ${coachToken}` };
    console.log('✅ Coach logged in\n');

    // 10. Get Internees (Coach)
    console.log('👥 Testing Get Internees (Coach view)...');
    const interneesRes = await axios.get(`${API_URL}/api/coach/internees`, { headers: coachHeaders });
    console.log(`✅ Fetched ${interneesRes.data.length} internees\n`);

    // 11. Assign Task (Coach)
    console.log('📌 Testing Assign Task (Coach)...');
    const assignRes = await axios.post(`${API_URL}/api/coach/tasks`, {
      title: 'Review pull request #123',
      description: 'Check the new authentication PR',
      assignedToId: user.id,
      dueDate: '2026-04-25'
    }, { headers: coachHeaders });
    console.log('✅ Task assigned');
    console.log(`   Task: "${assignRes.data.title}"\n`);

    // 12. Submit Evaluation (Coach)
    console.log('⭐ Testing Submit Evaluation (Coach)...');
    const evalRes = await axios.post(`${API_URL}/api/coach/evaluations`, {
      interneeId: user.id,
      month: new Date().toISOString().split('T')[0],
      technical: 4,
      communication: 5,
      professionalism: 4,
      notes: 'Excellent work so far!'
    }, { headers: coachHeaders });
    console.log('✅ Evaluation submitted');
    console.log(`   Technical: ${evalRes.data.technical}, Communication: ${evalRes.data.communication}\n`);

    // 13. University Tests - Login as University
    console.log('🏫 Testing University Features (logging in as university admin)...');
    const uniLoginRes = await axios.post(`${API_URL}/api/auth/login`, {
      email: 'university@example.com',
      password: 'password123'
    });
    const uniToken = uniLoginRes.data.token;
    const uniHeaders = { Authorization: `Bearer ${uniToken}` };
    console.log('✅ University admin logged in\n');

    // 14. Get Attendance Report (University)
    console.log('📊 Testing Attendance Report (University)...');
    const attReportRes = await axios.get(`${API_URL}/api/university/attendance/report`, { headers: uniHeaders });
    console.log(`✅ Fetched ${attReportRes.data.length} attendance records\n`);

    // 15. Get Evaluations (University)
    console.log('📈 Testing Get Evaluations (University)...');
    const evalsRes = await axios.get(`${API_URL}/api/university/evaluations`, { headers: uniHeaders });
    console.log(`✅ Fetched ${evalsRes.data.length} evaluations\n`);

    // 16. Create CLO (University)
    console.log('🎓 Testing Create CLO (University)...');
    const cloRes = await axios.post(`${API_URL}/api/university/clos`, {
      title: 'Agile Methodology',
      description: 'Understanding and applying agile principles'
    }, { headers: uniHeaders });
    console.log('✅ CLO created');
    console.log(`   Title: "${cloRes.data.title}"\n`);

    // 17. Get CLOs (University)
    console.log('🎓 Testing Get CLOs (University)...');
    const closRes = await axios.get(`${API_URL}/api/university/clos`, { headers: uniHeaders });
    console.log(`✅ Fetched ${closRes.data.length} CLOs\n`);

    // 18. Get Internees (University)
    console.log('👥 Testing Get All Internees (University)...');
    const uniInterneesRes = await axios.get(`${API_URL}/api/university/internees`);
    console.log(`✅ Fetched ${uniInterneesRes.data.length} internees\n`);

    console.log('========== ALL TESTS PASSED ✅ ==========\n');
    console.log('Summary:');
    console.log('✅ Authentication (login)');
    console.log('✅ Daily logs (create, fetch)');
    console.log('✅ Tasks (view, assign)');
    console.log('✅ Attendance (check-in)');
    console.log('✅ Weekly reports (submit)');
    console.log('✅ CVs (upload, fetch)');
    console.log('✅ Evaluations (submit, fetch)');
    console.log('✅ CLOs (create, fetch)');
    console.log('\nAll endpoints are working! 🎉');

  } catch (error) {
    console.error('❌ ERROR:', error.response?.data || error.message);
    process.exit(1);
  }
}

testAPIs();
