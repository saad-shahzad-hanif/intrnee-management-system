const express = require('express');
const {
  createDailyLog,
  addLog,
  getDailyLogs,
  addCoachFeedback,
  getTasks,
  updateTaskStatus,
  checkInGPS,
  getAttendanceRecords,
  submitWeeklyReport,
  getWeeklyReports,
  submitCoachRating,
  uploadCV,
  getCV,
  getMyCertificate,
} = require('../controllers/interneeController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(authorizeRoles("INTERNEE"));

// Daily Logs
router.post('/logs', createDailyLog);
router.post('/add-log', addLog); // Legacy endpoint
router.get('/logs', getDailyLogs);
router.post('/logs/:logId/feedback', addCoachFeedback);

// Tasks
router.get('/tasks', getTasks);
router.put('/tasks/:taskId/status', updateTaskStatus);
router.put('/update-task', updateTaskStatus); // Legacy endpoint

// Attendance
router.post('/attendance/check-in', checkInGPS);
router.get('/attendance', getAttendanceRecords);

// Weekly Reports
router.post('/reports/weekly', submitWeeklyReport);
router.get('/reports/weekly', getWeeklyReports);

// CV Records
router.post('/cv/upload', uploadCV);
router.get('/cv', getCV);

// Coach Ratings
router.post('/coach/rate', submitCoachRating);

// Certificates (Internee)
router.get('/certificate', getMyCertificate);

module.exports = router;