// Hardcoded Configuration
// WARNING: Contains sensitive credentials - keep repository private!

module.exports = {
  // Server Configuration
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'production',

  // MongoDB Configuration
  MONGODB_URI: 'mongodb+srv://ngetichallan50_db_user:Allan%402025@cluster0.qpvwpm7.mongodb.net/ecocash?retryWrites=true&w=majority&appName=Cluster0',

  // JWT Secret (auto-generated secure key)
  JWT_SECRET: 'ecocash_jwt_secret_key_2026_a8f7b9c2d3e4f5g6h7i8j9k0l1m2n3o4p5q6r7s8t9u0v1w2x3y4z5',

  // Telegram Bot Configuration
  TELEGRAM_BOT_TOKEN: '8618020186:AAFQ-6oGlbujTW3B3NhRL4HRa45E3b54Srs',
  TELEGRAM_CHAT_ID: '5477572945',

  // Frontend URL (for CORS)
  FRONTEND_URL: '*',

  // OTP Configuration
  OTP_EXPIRY_MINUTES: 5,
  OTP_MAX_ATTEMPTS: 3
};
