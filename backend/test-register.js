const axios = require('axios');

const BASE_URL = 'https://intrnee-management-system.onrender.com';

async function testFullFlow() {
  console.log('Testing full registration + login flow...\n');

  // Test Coach full flow
  const coachEmail = `coach${Date.now()}@test.com`;
  try {
    // Register
    const registerRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'Test Coach',
      email: coachEmail,
      password: 'password123',
      role: 'COACH',
      organization: 'Test Organization'
    });
    console.log('✅ COACH registration succeeded, token received');

    // Login with the same credentials (like frontend does)
    const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: coachEmail,
      password: 'password123',
      role: 'COACH'  // Frontend sends role
    });
    console.log('✅ COACH login succeeded, user role:', loginRes.data.user.role);
  } catch (err) {
    console.log('❌ COACH flow failed:', err.response?.data || err.message);
  }

  // Test University full flow
  const uniEmail = `uni${Date.now()}@test.com`;
  try {
    const registerRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'Test University',
      email: uniEmail,
      password: 'password123',
      role: 'UNIVERSITY',
      university: 'Test University'
    });
    console.log('✅ UNIVERSITY registration succeeded');

    const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: uniEmail,
      password: 'password123',
      role: 'UNIVERSITY'
    });
    console.log('✅ UNIVERSITY login succeeded, user role:', loginRes.data.user.role);
  } catch (err) {
    console.log('❌ UNIVERSITY flow failed:', err.response?.data || err.message);
  }
}

testFullFlow();