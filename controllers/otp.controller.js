const { validationResult } = require('express-validator');
const OTP = require('../models/OTP.model');
const telegramService = require('../services/telegram.service');
const config = require('../config');

// Generate random 6-digit OTP
const generateOTPCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Generate OTP
exports.generateOTP = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { phone, purpose = 'login' } = req.body;

    // Invalidate any existing OTPs for this phone
    await OTP.updateMany(
      { phone, isVerified: false },
      { $set: { isVerified: true } } // Mark as verified to prevent reuse
    );

    // Generate new OTP
    const otpCode = generateOTPCode();
    const expiryMinutes = config.OTP_EXPIRY_MINUTES;

    const otp = new OTP({
      phone,
      otp: otpCode,
      purpose,
      expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000)
    });

    await otp.save();

    // Send OTP via Telegram (in production, you'd use SMS)
    try {
      await telegramService.sendOTPNotification(phone, otpCode, purpose);
    } catch (telegramError) {
      console.error('Telegram OTP notification error:', telegramError);
      // Continue even if Telegram fails
    }

    res.json({
      success: true,
      message: 'OTP sent successfully',
      expiresIn: expiryMinutes * 60, // seconds
      // In development, return OTP (remove in production!)
      ...(config.NODE_ENV === 'development' && { otp: otpCode })
    });
  } catch (error) {
    console.error('Generate OTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error generating OTP' 
    });
  }
};

// Verify OTP
exports.verifyOTP = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { phone, otp } = req.body;

    // Find the most recent unverified OTP for this phone
    const otpRecord = await OTP.findOne({
      phone,
      isVerified: false,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({ 
        success: false, 
        message: 'OTP expired or not found. Please request a new one.' 
      });
    }

    // Check if max attempts exceeded
    if (otpRecord.attempts >= otpRecord.maxAttempts) {
      return res.status(400).json({ 
        success: false, 
        message: 'Maximum verification attempts exceeded. Please request a new OTP.' 
      });
    }

    // Verify OTP
    if (otpRecord.otp !== otp) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({ 
        success: false, 
        message: 'Invalid OTP',
        attemptsRemaining: otpRecord.maxAttempts - otpRecord.attempts
      });
    }

    // Mark as verified
    otpRecord.isVerified = true;
    await otpRecord.save();

    res.json({
      success: true,
      message: 'OTP verified successfully',
      phone
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error verifying OTP' 
    });
  }
};
