const express = require('express');
const {
  getInternees,
  getInterneeDetails,
  assignTask,
  getAssignedTasks,
  getInterneeLogsForReview,
  submitFeedbackOnLog,
  submitEvaluation,
  getEvaluationsGiven,
  getBurnoutAlerts,
  getInterneeStats,
  markInternshipComplete,
  getInterneeCV,
  getAllInterneesCVs,
} = require('../controllers/coachController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(authorizeRoles("COACH"));

// Internee Management
router.get('/internees', getInternees);
router.get('/internees/:interneeId', getInterneeDetails);

// Task Management
router.post('/tasks', assignTask);
router.post('/assign-task', assignTask); // Legacy endpoint
router.get('/tasks', getAssignedTasks);

// Daily Log Review
router.get('/internees/:interneeId/logs', getInterneeLogsForReview);
router.post('/logs/:logId/feedback', submitFeedbackOnLog);

// Evaluations
router.post('/evaluations', submitEvaluation);
router.get('/evaluations', getEvaluationsGiven);

// CV Management
router.get('/cvs', getAllInterneesCVs);
router.get('/internees/:interneeId/cv', getInterneeCV);

// Burnout Monitoring
router.get('/alerts/burnout', getBurnoutAlerts);

// Internee Statistics
router.get('/internees/:interneeId/stats', getInterneeStats);

// Certificate Marking
router.post('/internees/:interneeId/complete', markInternshipComplete);

module.exports = router;