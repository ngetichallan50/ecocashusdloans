const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const loanController = require('../controllers/loan.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Submit loan application (public - no auth required initially)
router.post('/apply',
  [
    body('amount').isNumeric().withMessage('Amount must be a number'),
    body('term').isNumeric().withMessage('Term must be a number'),
    body('loanType').notEmpty().withMessage('Loan type is required'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('phone').notEmpty().withMessage('Phone number is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('nationalId').notEmpty().withMessage('National ID is required')
  ],
  loanController.submitApplication
);

// Get all loan applications for authenticated user
router.get('/my-applications', authMiddleware, loanController.getUserApplications);

// Get specific loan application
router.get('/:id', authMiddleware, loanController.getApplicationById);

// Admin: Get all applications (optional - add admin middleware later)
router.get('/', authMiddleware, loanController.getAllApplications);

// Admin: Update application status (optional - add admin middleware later)
router.patch('/:id/status', authMiddleware, loanController.updateApplicationStatus);

module.exports = router;
