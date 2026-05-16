# EcoCash Application - Setup Guide

This guide will help you set up both the frontend and backend of your EcoCash loan application system.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
2. **MongoDB** - Choose one option:
   - **Local:** [Download MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - **Cloud:** [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free tier available)
3. **A Code Editor** (VS Code recommended)
4. **A Web Browser** (Chrome, Firefox, Edge, etc.)

## 🚀 Quick Start

### Step 1: Install Backend Dependencies

Open your terminal/PowerShell in the project folder and run:

```bash
npm install
```

This will install all required packages:
- express (Web framework)
- mongoose (MongoDB ODM)
- jsonwebtoken (Authentication)
- bcryptjs (Password hashing)
- cors (Cross-origin requests)
- dotenv (Environment variables)
- express-validator (Input validation)
- node-telegram-bot-api (Telegram integration)
- express-rate-limit (API rate limiting)

### Step 2: Set Up Environment Variables

1. Copy the example environment file:
   ```bash
   copy .env.example .env
   ```

2. Open `.env` and update the values:

   ```env
   # Server Configuration
   PORT=3000
   NODE_ENV=development

   # MongoDB Configuration
   # For local MongoDB:
   MONGODB_URI=mongodb://localhost:27017/ecocash
   
   # For MongoDB Atlas (cloud):
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ecocash

   # JWT Secret (IMPORTANT: Change this to a random string!)
   JWT_SECRET=your_random_secret_key_here_make_it_long_and_secure

   # Telegram Bot Configuration (already filled from your config)
   TELEGRAM_BOT_TOKEN=8618020186:AAFQ-6oGlbujTW3B3NhRL4HRa45E3b54Srs
   TELEGRAM_CHAT_ID=5477572945

   # Frontend URL (update if different)
   FRONTEND_URL=http://localhost:5500

   # OTP Configuration
   OTP_EXPIRY_MINUTES=5
   OTP_MAX_ATTEMPTS=3
   ```

### Step 3: Start MongoDB

**Option A: Local MongoDB**
```bash
# Start MongoDB service (Windows)
net start MongoDB

# Or if using MongoDB Compass, just open the application
```

**Option B: MongoDB Atlas (Cloud)**
- No local setup needed
- Just use the connection string in your `.env` file

### Step 4: Start the Backend Server

```bash
# Development mode (auto-restart on changes)
npm run dev

# OR Production mode
npm start
```

You should see:
```
✓ MongoDB connected successfully
✓ EcoCash server running on port 3000
✓ Environment: development
✓ API available at http://localhost:3000/api
```

### Step 5: Start the Frontend

**Option A: Using VS Code Live Server Extension**
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

**Option B: Using Python**
```bash
# Python 3
python -m http.server 5500

# Python 2
python -m SimpleHTTPServer 5500
```

**Option C: Using Node.js http-server**
```bash
# Install globally (one time)
npm install -g http-server

# Run in project folder
http-server -p 5500
```

The frontend will be available at: `http://localhost:5500`

### Step 6: Test the Setup

1. Open your browser to `http://localhost:5500`
2. Fill out the loan application form
3. Submit the application
4. Check:
   - Backend console for API logs
   - MongoDB for saved data
   - Telegram for notification

## 🔧 Configuration Details

### Frontend Configuration

The frontend connects to the backend via `api-config.js`. If your backend is running on a different port or URL, update this file:

```javascript
// In api-config.js
const API_BASE_URL = 'http://localhost:3000/api';
```

### Backend Configuration

All backend configuration is in `.env`:

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Backend server port | `3000` |
| `MONGODB_URI` | Database connection string | `mongodb://localhost:27017/ecocash` |
| `JWT_SECRET` | Secret key for tokens | `your_secret_key` |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | Your token |
| `TELEGRAM_CHAT_ID` | Telegram chat ID | Your chat ID |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5500` |

## 📊 Database Setup

MongoDB will automatically create the database and collections when you first submit data. However, you can verify the connection:

### Using MongoDB Compass

1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. You should see the `ecocash` database after first submission
4. Collections: `users`, `loans`, `otps`

### Using MongoDB Shell

```bash
mongosh
use ecocash
show collections
db.loans.find().pretty()
```

## 🧪 Testing the API

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Submit Loan Application
```bash
curl -X POST http://localhost:3000/api/loans/apply \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5000,
    "term": 12,
    "loanType": "personal",
    "purpose": "Home renovation",
    "monthlyRepayment": 442.5,
    "totalRepayment": 5310,
    "firstName": "John",
    "lastName": "Doe",
    "gender": "male",
    "dob": "1990-01-01",
    "nationalId": "12345678",
    "email": "john@example.com",
    "phone": "+263771234567",
    "street": "123 Main St",
    "suburb": "Avondale",
    "city": "Harare",
    "province": "Harare",
    "empStatus": "Employed",
    "employer": "ABC Company",
    "monthlyIncome": 2000,
    "empDuration": "2-5 years"
  }'
```

### Generate OTP
```bash
curl -X POST http://localhost:3000/api/otp/generate \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+263771234567",
    "purpose": "login"
  }'
```

## 🐛 Troubleshooting

### Backend won't start

**Error: `Cannot find module...`**
```bash
# Solution: Reinstall dependencies
rm -rf node_modules
npm install
```

**Error: `MongoDB connection failed`**
```bash
# Check if MongoDB is running
# Windows:
net start MongoDB

# Or use MongoDB Atlas cloud connection
```

**Error: `Port 3000 already in use`**
```bash
# Change PORT in .env to a different number (e.g., 3001)
```

### Frontend issues

**Error: `API request failed` / `CORS error`**
- Check that backend is running
- Verify `API_BASE_URL` in `api-config.js` matches your backend URL
- Check `FRONTEND_URL` in `.env` matches your frontend URL

**Form submission not working**
- Open browser console (F12) to check for errors
- Verify `api-config.js` is loaded in `index.html`
- Check network tab for API responses

### Database issues

**Data not saving**
- Check MongoDB connection in backend logs
- Verify connection string in `.env`
- Check MongoDB service is running

## 📁 Project Structure

```
ecocashnewversion-main/
├── frontend files
│   ├── index.html              # Loan application form
│   ├── ecocash-login.html      # Login page
│   ├── otp-verification.html   # OTP verification
│   ├── dashboard.html          # User dashboard
│   ├── submitted.html          # Confirmation page
│   ├── styles.css              # Styles
│   ├── script.js               # Frontend logic
│   ├── api-config.js           # API configuration (NEW)
│   └── telegram-config.js      # Legacy config
│
├── backend files
│   ├── server.js               # Main server (NEW)
│   ├── package.json            # Dependencies (NEW)
│   ├── .env                    # Environment config (NEW)
│   ├── .env.example            # Example config (NEW)
│   ├── models/                 # Database models (NEW)
│   │   ├── User.model.js
│   │   ├── Loan.model.js
│   │   └── OTP.model.js
│   ├── routes/                 # API routes (NEW)
│   │   ├── auth.routes.js
│   │   ├── loan.routes.js
│   │   └── otp.routes.js
│   ├── controllers/            # Business logic (NEW)
│   │   ├── auth.controller.js
│   │   ├── loan.controller.js
│   │   └── otp.controller.js
│   ├── middleware/             # Custom middleware (NEW)
│   │   └── auth.middleware.js
│   └── services/               # External services (NEW)
│       └── telegram.service.js
│
└── documentation
    ├── README.md               # Original readme
    ├── BACKEND_README.md       # Backend API docs (NEW)
    └── SETUP_GUIDE.md          # This file (NEW)
```

## 🔐 Security Notes

1. **Change JWT_SECRET** - Use a long, random string in production
2. **Use HTTPS** - In production, always use HTTPS
3. **Environment Variables** - Never commit `.env` to version control
4. **MongoDB** - Use authentication in production
5. **Rate Limiting** - Already configured (100 requests per 15 minutes)

## 🎯 Next Steps

Now that your backend is set up, you can:

1. ✅ Submit loan applications through the form
2. ✅ Data is stored in MongoDB
3. ✅ Telegram notifications are sent
4. ✅ OTP generation and verification works
5. 📝 Build authentication features
6. 📝 Create admin dashboard
7. 📝 Add SMS integration for OTP
8. 📝 Implement payment processing

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [JWT Documentation](https://jwt.io/)

## 💡 Need Help?

- Check the backend console for errors
- Check browser console (F12) for frontend errors
- Review `BACKEND_README.md` for API documentation
- Check MongoDB logs for database issues

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Review error messages in console
3. Verify all environment variables are set correctly
4. Ensure all dependencies are installed

---

**Happy Coding! 🚀**
