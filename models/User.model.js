const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  pin: {
    type: String,
    required: true
  },
  firstName: {
    type: String,
    trim: true
  },
  lastName: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  nationalId: {
    type: String,
    unique: true,
    sparse: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', '']
  },
  dateOfBirth: {
    type: Date
  },
  address: {
    street: String,
    suburb: String,
    city: String,
    province: String
  },
  employment: {
    status: String,
    employer: String,
    monthlyIncome: Number,
    duration: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// Hash PIN before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('pin')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.pin = await bcrypt.hash(this.pin, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare PIN
userSchema.methods.comparePin = async function(candidatePin) {
  return await bcrypt.compare(candidatePin, this.pin);
};

// Don't return PIN in JSON responses
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.pin;
  return obj;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
