const express = require('express');
const {
  getInternees,
  getAttendanceReport,
  getAttendanceSummary,
  getEvaluations,
  getEvaluationSummary,
  getPendingCertificates,
  approveCertificate,
  getIssuedCertificates,
  getBurnoutAlerts,
  getCLOs,
  createCLO,
  getCoachRatings,
  getCoachRatingSummary,
} = require('../controllers/universityController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Internee Management (public - no auth required for basic access)
router.get('/internees', getInternees);
router.get('/interns', getInternees); // Legacy endpoint

// Attendance Reports (require auth)
router.get('/attendance/report', authenticateToken, authorizeRoles("UNIVERSITY"), getAttendanceReport);
router.get('/attendance/summary', authenticateToken, authorizeRoles("UNIVERSITY"), getAttendanceSummary);

// Evaluations
router.get('/evaluations', authenticateToken, authorizeRoles("UNIVERSITY"), getEvaluations);
router.get('/evaluations/summary', authenticateToken, authorizeRoles("UNIVERSITY"), getEvaluationSummary);

// Certificates
router.get('/certificates/pending', authenticateToken, authorizeRoles("UNIVERSITY"), getPendingCertificates);
router.post('/certificates/:certificateId/approve', authenticateToken, authorizeRoles("UNIVERSITY"), approveCertificate);
router.get('/certificates', authenticateToken, authorizeRoles("UNIVERSITY"), getIssuedCertificates);

// Burnout Alerts
router.get('/alerts/burnout', authenticateToken, authorizeRoles("UNIVERSITY"), getBurnoutAlerts);

// CLO/PLO Management
router.get('/clos', authenticateToken, authorizeRoles("UNIVERSITY"), getCLOs);
router.post('/clos', authenticateToken, authorizeRoles("UNIVERSITY"), createCLO);

// Coach Ratings
router.get('/coach-ratings', authenticateToken, authorizeRoles("UNIVERSITY"), getCoachRatings);
router.get('/coach-ratings/summary', authenticateToken, authorizeRoles("UNIVERSITY"), getCoachRatingSummary);

module.exports = router;