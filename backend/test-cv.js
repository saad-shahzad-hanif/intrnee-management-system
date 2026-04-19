const http = require('http');

const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NSwiZW1haWwiOiJ0ZXN0MTc3NjQxODk3ODE0OUB0ZXN0LmNvbSIsInJvbGUiOiJJTlRFUk5FRSIsImlhdCI6MTc3NjQxODk3OSwiZXhwIjoxNzc3MDIzNzc5fQ.YzngCNEFo3s4M22FKM_pYHsi2ZKwbeiy-Z9fUHDxuSA';

// Simulate a small PDF file as base64
const data = JSON.stringify({
  fileName: 'test-cv.pdf',
  fileSize: 1024,
  dataUrl: 'data:application/pdf;base64,dGVzdA=='
});

const req = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api/internee/cv/upload',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length,
    'Authorization': 'Bearer ' + token
  }
}, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Response:', body);
  });
});

req.on('error', (e) => console.log('Error:', e.message));
req.write(data);
req.end();