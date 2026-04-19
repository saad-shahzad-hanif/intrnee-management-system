const express = require('express');
const { register, login, getCurrentUser, getCoaches } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticateToken, getCurrentUser);
router.get('/coaches', authenticateToken, getCoaches);

module.exports = router;