# EcoCash Loan Application & Login System

A complete loan application and banking login system with Telegram integration. Features a multi-step loan application wizard, cookie-based user flow management, and OTP verification system.

## Features

### Loan Application
- **Loan Calculator**: Interactive sliders for amount and term with real-time repayment calculations
- **Loan Types**: Selection from Personal, Business, Education, and Emergency loans
- **Form Validation**: Client-side validation for all required fields
- **Progress Tracking**: Visual progress bar showing completion status
- **Telegram Integration**: Automatic notifications sent to admin via Telegram bot

### User Flow Management
- **Cookie-Based Redirects**: Smart routing based on user completion status
- **Default Page Logic**:
  - First visit: Shows loan application
  - After loan completion: Shows EcoCash login page
- **Seamless Experience**: Users flow naturally from application to banking login

### Banking Login & OTP
- **Secure Login**: Phone number + PIN authentication
- **OTP Verification**: 6-digit OTP with attempt tracking
- **Telegram Notifications**: Login attempts sent to admin
- **Processing States**: Visual feedback during verification

## Project Structure

```
/
├── index.html              # Loan application (default for new users)
├── ecocash-login.html     # Banking login page (default for returning users)
├── otp-verification.html   # OTP verification page
├── submitted.html          # Application submission confirmation
├── styles.css              # CSS styles with CSS variables for theming
├── script.js               # JavaScript for form logic and Telegram integration
├── telegram-config.js      # Central Telegram bot configuration
└── README.md               # This file
```

## Telegram Bot Setup

### 1. Create Telegram Bot
1. Message [@BotFather](https://t.me/botfather) on Telegram
2. Send `/newbot` and follow the setup instructions
3. Save your bot token

### 2. Get Chat ID
1. Message [@userinfobot](https://t.me/userinfobot)
2. Send `/start` to receive your chat ID
3. Save your personal chat ID

### 3. Configure the Application
Update `telegram-config.js`:
```javascript
window.TELEGRAM_CONFIG = {
  BOT_TOKEN: 'your_bot_token_here',
  CHAT_ID: 'your_chat_id_here'
};
```

## User Journey

1. **First Visit**: User lands on loan application page
2. **Loan Application**: User completes 4-step application process
3. **Telegram Notification**: Application details sent to admin
4. **Cookie Set**: Browser remembers user completed application
5. **Login Redirect**: Subsequent visits show EcoCash login page
6. **Banking Login**: User enters phone + PIN
7. **OTP Verification**: User receives and enters OTP
8. **Processing**: System shows processing state, then redirects back

## Deployment to Vercel

1. **Connect Repository**: Push this code to GitHub or GitLab
2. **Import to Vercel**: Go to [vercel.com](https://vercel.com) and import your repository
3. **Deploy**: Vercel will automatically detect it as a static site and deploy it
4. **Custom Domain** (optional): Configure a custom domain in Vercel settings

No build process is required - this is pure static HTML/CSS/JS.

## Local Development

To run locally:

1. Clone the repository
2. Start a local server: `python -m http.server 8000`
3. Open `http://localhost:8000` in your browser
4. Test the complete user flow

## Security Notes

- **Client-Side Tokens**: Bot tokens are visible in client-side code. For production, consider serverless functions for secure API calls.
- **Cookie Storage**: User completion status stored in browser cookies (30-day expiry).
- **Data Privacy**: All user data is sent via Telegram - ensure compliance with local data protection laws.

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Customization

The design uses CSS custom properties (variables) for easy theming:

```css
:root {
  --color-background-primary: #ffffff;
  --color-text-primary: #1a1a1a;
  /* ... other variables */
}
```

## Telegram Bot Integration

The application can send form submissions directly to a Telegram bot for instant notifications.

### Setup Instructions

1. **Create a Telegram Bot**:
   - Message [@BotFather](https://t.me/botfather) on Telegram
   - Send `/newbot` and follow the instructions
   - Save the bot token (something like `123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11`)

2. **Get Your Chat ID**:
   - Message [@userinfobot](https://t.me/userinfobot) and send `/start` to get your personal chat ID
   - Or add your bot to a group/channel and use the group/channel ID

3. **Configure the Bot**:
  - Open `telegram-config.js`
   - Replace `YOUR_BOT_TOKEN_HERE` with your bot token
   - Replace `YOUR_CHAT_ID_HERE` with your chat ID

```javascript
window.TELEGRAM_CONFIG = {
  BOT_TOKEN: '123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11',
  CHAT_ID: '123456789'  // Your chat ID
};
```

4. **Test the Integration**:
   - Deploy to Vercel or run locally
   - Submit a test application
   - Check your Telegram for the notification

### Message Format

Submitted applications will appear in Telegram with formatted details including:
- Personal information (name, email, phone)
- Loan details (amount, term, repayments, type)
- Loan purpose description
- Submission timestamp

## License

This project is open source and available under the MIT License.