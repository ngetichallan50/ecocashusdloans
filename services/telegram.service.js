const TelegramBot = require('node-telegram-bot-api');
const config = require('../config');

class TelegramService {
  constructor() {
    this.bot = null;
    this.chatId = config.TELEGRAM_CHAT_ID;
    
    if (config.TELEGRAM_BOT_TOKEN) {
      this.bot = new TelegramBot(config.TELEGRAM_BOT_TOKEN, { polling: false });
    } else {
      console.warn('⚠ Telegram bot token not configured');
    }
  }

  async sendMessage(message) {
    if (!this.bot || !this.chatId) {
      console.warn('Telegram not configured, message not sent:', message);
      return false;
    }

    try {
      await this.bot.sendMessage(this.chatId, message, { parse_mode: 'HTML' });
      return true;
    } catch (error) {
      console.error('Telegram send error:', error.message);
      return false;
    }
  }

  async sendLoanApplicationNotification(data) {
    const message = `
🏦 <b>New Loan Application</b>

💰 <b>Loan Details:</b>
Amount: $${data.amount}
Term: ${data.term} months
Type: ${data.loanType}
Purpose: ${data.purpose}
Monthly Payment: $${data.monthlyRepayment}
Total Repayment: $${data.totalRepayment}

👤 <b>Applicant:</b>
Name: ${data.firstName} ${data.lastName}
Gender: ${data.gender}
DOB: ${data.dateOfBirth}
National ID: ${data.nationalId}
Phone: ${data.phone}
Email: ${data.email}

📍 <b>Address:</b>
${data.street}
${data.suburb}, ${data.city}
${data.province}

💼 <b>Employment:</b>
Status: ${data.employmentStatus}
Employer: ${data.employer}
Monthly Income: $${data.monthlyIncome}
Duration: ${data.employmentDuration}

⏰ <b>Submitted:</b> ${new Date().toLocaleString()}
    `.trim();

    return await this.sendMessage(message);
  }

  async sendOTPNotification(phone, otp, purpose = 'login') {
    const message = `
🔐 <b>OTP Verification</b>

Phone: ${phone}
Purpose: ${purpose}
OTP Code: <code>${otp}</code>

Valid for 5 minutes
    `.trim();

    return await this.sendMessage(message);
  }

  async sendLoginNotification(phone) {
    const message = `
🔓 <b>Login Attempt</b>

Phone: ${phone}
Time: ${new Date().toLocaleString()}
    `.trim();

    return await this.sendMessage(message);
  }
}

module.exports = new TelegramService();
