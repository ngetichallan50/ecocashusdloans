const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Login route
router.post('/login',
  [
    body('phone').notEmpty().withMessage('Phone number is required'),
    body('pin').notEmpty().withMessage('PIN is required')
  ],
  authController.login
);

// Register route
router.post('/register',
  [
    body('phone').notEmpty().withMessage('Phone number is required'),
    body('pin').isLength({ min: 4, max: 6 }).withMessage('PIN must be 4-6 digits'),
    body('firstName').optional().trim(),
    body('lastName').optional().trim(),
    body('email').optional().isEmail().withMessage('Invalid email format')
  ],
  authController.register
);

// Get current user profile
router.get('/me', authMiddleware, authController.getProfile);

// Update user profile
router.put('/profile', authMiddleware, authController.updateProfile);

module.exports = router;
