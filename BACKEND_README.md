# EcoCash Backend API

Backend server for the EcoCash loan application system.

## Features

- **User Authentication**: JWT-based authentication with secure PIN storage
- **Loan Applications**: Submit and manage loan applications
- **OTP Verification**: Generate and verify OTPs for secure operations
- **Telegram Integration**: Server-side notifications via Telegram bot
- **MongoDB Database**: Persistent data storage
- **RESTful API**: Clean API design with validation

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Telegram Bot API
- Express Validator

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Telegram Bot (optional)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   - Copy `.env.example` to `.env`
   - Update the values in `.env`:
     ```env
     PORT=3000
     MONGODB_URI=mongodb://localhost:27017/ecocash
     JWT_SECRET=your_secret_key_here
     TELEGRAM_BOT_TOKEN=your_bot_token
     TELEGRAM_CHAT_ID=your_chat_id
     ```

3. **Start MongoDB:**
   - Local: `mongod` or use MongoDB Compass
   - Cloud: Use MongoDB Atlas connection string

4. **Run the server:**
   ```bash
   # Development mode (with nodemon)
   npm run dev
   
   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile (requires auth)
- `PUT /api/auth/profile` - Update user profile (requires auth)

### Loans
- `POST /api/loans/apply` - Submit loan application
- `GET /api/loans/my-applications` - Get user's applications (requires auth)
- `GET /api/loans/:id` - Get specific application (requires auth)
- `GET /api/loans` - Get all applications (requires auth)
- `PATCH /api/loans/:id/status` - Update application status (requires auth)

### OTP
- `POST /api/otp/generate` - Generate OTP
- `POST /api/otp/verify` - Verify OTP

### Health Check
- `GET /api/health` - Check API status

## API Usage Examples

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "263771234567",
    "pin": "1234",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  }'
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
    "firstName": "John",
    "lastName": "Doe",
    "phone": "263771234567",
    "email": "john@example.com",
    "nationalId": "12345678",
    ...
  }'
```

### Generate OTP
```bash
curl -X POST http://localhost:3000/api/otp/generate \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "263771234567",
    "purpose": "login"
  }'
```

## Database Models

### User
- phone (unique)
- pin (hashed)
- firstName, lastName
- email, nationalId
- gender, dateOfBirth
- address (street, suburb, city, province)
- employment (status, employer, monthlyIncome, duration)
- isVerified, isActive, lastLogin

### Loan
- user (reference to User)
- applicationData (all loan form fields)
- status (pending, under_review, approved, rejected, cancelled)
- statusHistory
- submittedAt, reviewedAt

### OTP
- phone
- otp (6-digit code)
- purpose (login, registration, password_reset)
- attempts, maxAttempts
- isVerified
- expiresAt (auto-delete after expiry)

## Security Features

- PIN hashing with bcryptjs
- JWT token authentication
- Rate limiting on API endpoints
- Input validation with express-validator
- CORS configuration
- Environment-based configuration

## Project Structure

```
├── server.js                  # Main server file
├── package.json               # Dependencies
├── .env                       # Environment variables
├── models/                    # Database models
│   ├── User.model.js
│   ├── Loan.model.js
│   └── OTP.model.js
├── routes/                    # API routes
│   ├── auth.routes.js
│   ├── loan.routes.js
│   └── otp.routes.js
├── controllers/               # Business logic
│   ├── auth.controller.js
│   ├── loan.controller.js
│   └── otp.controller.js
├── middleware/                # Custom middleware
│   └── auth.middleware.js
└── services/                  # External services
    └── telegram.service.js
```

## Development

### Running with Nodemon
```bash
npm run dev
```

### Environment Modes
- `development`: Includes debug info, returns OTP in response
- `production`: Minimal error details, secure mode

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network connectivity

### Telegram Not Working
- Verify bot token is correct
- Check chat ID is correct
- Ensure bot has been started with `/start`

## Next Steps

- [ ] Add admin authentication and authorization
- [ ] Implement SMS gateway for OTP delivery
- [ ] Add file upload for documents
- [ ] Implement email notifications
- [ ] Add payment gateway integration
- [ ] Create admin dashboard
- [ ] Add comprehensive logging
- [ ] Implement automated testing

## License

ISC
