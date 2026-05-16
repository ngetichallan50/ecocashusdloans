const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const otpController = require('../controllers/otp.controller');

// Generate OTP
router.post('/generate',
  [
    body('phone').notEmpty().withMessage('Phone number is required'),
    body('purpose').optional().isIn(['login', 'registration', 'password_reset'])
  ],
  otpController.generateOTP
);

// Verify OTP
router.post('/verify',
  [
    body('phone').notEmpty().withMessage('Phone number is required'),
    body('otp').notEmpty().withMessage('OTP is required')
  ],
  otpController.verifyOTP
);

module.exports = router;
