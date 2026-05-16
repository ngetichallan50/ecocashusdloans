const { validationResult } = require('express-validator');
const Loan = require('../models/Loan.model');
const User = require('../models/User.model');
const telegramService = require('../services/telegram.service');

// Submit loan application
exports.submitApplication = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const applicationData = {
      amount: req.body.amount,
      term: req.body.term,
      loanType: req.body.loanType,
      purpose: req.body.purpose,
      monthlyRepayment: req.body.monthlyRepayment,
      totalRepayment: req.body.totalRepayment,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      gender: req.body.gender,
      dateOfBirth: req.body.dob,
      nationalId: req.body.nationalId,
      email: req.body.email,
      phone: req.body.phone,
      street: req.body.street,
      suburb: req.body.suburb,
      city: req.body.city,
      province: req.body.province,
      employmentStatus: req.body.empStatus,
      employer: req.body.employer,
      monthlyIncome: req.body.monthlyIncome,
      employmentDuration: req.body.empDuration
    };

    // Try to find user by phone or national ID
    let user = await User.findOne({
      $or: [
        { phone: applicationData.phone },
        { nationalId: applicationData.nationalId }
      ]
    });

    const loan = new Loan({
      user: user ? user._id : null,
      applicationData,
      status: 'pending'
    });

    await loan.save();

    // Send Telegram notification
    try {
      await telegramService.sendLoanApplicationNotification(applicationData);
    } catch (telegramError) {
      console.error('Telegram notification error:', telegramError);
      // Don't fail the application if Telegram fails
    }

    res.status(201).json({
      success: true,
      message: 'Loan application submitted successfully',
      applicationId: loan._id
    });
  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error submitting loan application' 
    });
  }
};

// Get user's loan applications
exports.getUserApplications = async (req, res) => {
  try {
    const loans = await Loan.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .select('-__v');

    res.json({
      success: true,
      count: loans.length,
      applications: loans
    });
  } catch (error) {
    console.error('Get user applications error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching applications' 
    });
  }
};

// Get specific loan application
exports.getApplicationById = async (req, res) => {
  try {
    const loan = await Loan.findOne({
      _id: req.params.id,
      user: req.userId
    }).select('-__v');

    if (!loan) {
      return res.status(404).json({ 
        success: false, 
        message: 'Application not found' 
      });
    }

    res.json({
      success: true,
      application: loan
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching application' 
    });
  }
};

// Get all applications (admin)
exports.getAllApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};

    const loans = await Loan.find(query)
      .populate('user', 'phone firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const count = await Loan.countDocuments(query);

    res.json({
      success: true,
      applications: loans,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching applications' 
    });
  }
};

// Update application status (admin)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    if (!status) {
      return res.status(400).json({ 
        success: false, 
        message: 'Status is required' 
      });
    }

    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      return res.status(404).json({ 
        success: false, 
        message: 'Application not found' 
      });
    }

    loan.status = status;
    loan.reviewNotes = notes;
    loan.reviewedAt = new Date();
    loan.statusHistory.push({
      status,
      notes,
      updatedAt: new Date()
    });

    await loan.save();

    res.json({
      success: true,
      message: 'Application status updated',
      application: loan
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error updating application status' 
    });
  }
};
