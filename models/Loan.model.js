const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Can be null for applications before user registration
  },
  applicationData: {
    // Loan details
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    term: {
      type: Number,
      required: true,
      min: 1
    },
    loanType: {
      type: String,
      required: true,
      enum: ['personal', 'business', 'education', 'emergency']
    },
    purpose: {
      type: String,
      required: true
    },
    monthlyRepayment: {
      type: Number,
      required: true
    },
    totalRepayment: {
      type: Number,
      required: true
    },
    
    // Personal information
    firstName: {
      type: String,
      required: true,
      trim: true
    },
    lastName: {
      type: String,
      required: true,
      trim: true
    },
    gender: {
      type: String,
      required: true
    },
    dateOfBirth: {
      type: String,
      required: true
    },
    nationalId: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    
    // Address
    street: {
      type: String,
      required: true
    },
    suburb: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    province: {
      type: String,
      required: true
    },
    
    // Employment
    employmentStatus: {
      type: String,
      required: true
    },
    employer: {
      type: String,
      required: true
    },
    monthlyIncome: {
      type: Number,
      required: true
    },
    employmentDuration: {
      type: String,
      required: true
    }
  },
  
  status: {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  
  statusHistory: [{
    status: String,
    updatedAt: {
      type: Date,
      default: Date.now
    },
    notes: String
  }],
  
  reviewNotes: {
    type: String
  },
  
  submittedAt: {
    type: Date,
    default: Date.now
  },
  
  reviewedAt: {
    type: Date
  },
  
  reviewedBy: {
    type: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
loanSchema.index({ user: 1, createdAt: -1 });
loanSchema.index({ status: 1 });
loanSchema.index({ 'applicationData.nationalId': 1 });
loanSchema.index({ 'applicationData.phone': 1 });

const Loan = mongoose.model('Loan', loanSchema);

module.exports = Loan;
