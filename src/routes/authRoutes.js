const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validate, loginRules, registerRules } = require('../validators/authValidator');
const { loginLimiter } = require('../middleware/rateLimiterMiddleware');

const router = express.Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginLimiter, loginRules, validate, login);
router.get('/me', protect, getMe);


module.exports = router;