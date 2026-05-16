# Deploying EcoCash Backend to Vercel

## 🚀 Quick Deployment Guide

### Prerequisites

1. **MongoDB Atlas Account** (Required - Vercel doesn't support local MongoDB)
   - Sign up at: https://www.mongodb.com/cloud/atlas
   - Create a free cluster (M0 tier is free)
   - Get your connection string

2. **Vercel Account**
   - Sign up at: https://vercel.com
   - Link your GitHub account

### Step 1: Set Up MongoDB Atlas

1. **Create MongoDB Atlas Cluster:**
   - Go to https://cloud.mongodb.com/
   - Click "Build a Database"
   - Choose "M0 FREE" tier
   - Select a cloud provider and region (choose closest to your users)
   - Click "Create"

2. **Create Database User:**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Set username and password (save these!)
   - Set role to "Read and write to any database"
   - Click "Add User"

3. **Allow Network Access:**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

4. **Get Connection String:**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - It looks like: `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   - Replace `<username>` and `<password>` with your actual credentials
   - Add your database name after `.net/`: `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/ecocash?retryWrites=true&w=majority`

### Step 2: Deploy to Vercel

#### Option A: Using Vercel Dashboard (Easiest)

1. **Go to Vercel:**
   - Visit https://vercel.com/new
   - Click "Import Git Repository"
   - Select your GitHub repository: `ngetichallan50/ecocashloans2`

2. **Configure Project:**
   - **Framework Preset:** Other
   - **Root Directory:** `./` (leave as is)
   - **Build Command:** (leave empty)
   - **Output Directory:** (leave empty)

3. **Add Environment Variables:**
   Click "Environment Variables" and add these:

   | Name | Value |
   |------|-------|
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | Your MongoDB Atlas connection string |
   | `JWT_SECRET` | A long random string (generate one) |
   | `TELEGRAM_BOT_TOKEN` | `8618020186:AAFQ-6oGlbujTW3B3NhRL4HRa45E3b54Srs` |
   | `TELEGRAM_CHAT_ID` | `5477572945` |
   | `FRONTEND_URL` | Your frontend URL (or `*` for all) |
   | `OTP_EXPIRY_MINUTES` | `5` |
   | `OTP_MAX_ATTEMPTS` | `3` |

4. **Deploy:**
   - Click "Deploy"
   - Wait 1-2 minutes for deployment
   - You'll get a URL like: `https://your-project.vercel.app`

#### Option B: Using Vercel CLI

1. **Install Vercel CLI:**
   ```powershell
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```powershell
   vercel login
   ```

3. **Deploy:**
   ```powershell
   cd "c:\Users\Admin\Downloads\ecocashnewversion-main (5)\ecocashnewversion-main"
   vercel
   ```

4. **Add Environment Variables:**
   ```powershell
   vercel env add MONGODB_URI
   vercel env add JWT_SECRET
   vercel env add TELEGRAM_BOT_TOKEN
   vercel env add TELEGRAM_CHAT_ID
   vercel env add FRONTEND_URL
   ```

5. **Deploy to Production:**
   ```powershell
   vercel --prod
   ```

### Step 3: Update Frontend Configuration

Once your backend is deployed, update your frontend:

1. **Get Your Vercel URL:**
   - Example: `https://ecocashloans2.vercel.app`

2. **Update `api-config.js`:**
   ```javascript
   // Change this line:
   const API_BASE_URL = 'http://localhost:3000/api';
   
   // To this (use your actual Vercel URL):
   const API_BASE_URL = 'https://ecocashloans2.vercel.app/api';
   ```

3. **Test Your API:**
   - Visit: `https://your-project.vercel.app/api/health`
   - You should see: `{"status":"ok","message":"EcoCash API is running",...}`

### Step 4: Deploy Frontend to Vercel (Optional)

You can also deploy your frontend to Vercel:

1. **Create New Project** on Vercel
2. **Import** the same GitHub repository
3. **Framework:** Other
4. **Root Directory:** `./`
5. **Deploy**

Or keep your frontend where it is and just update the API_BASE_URL.

## 🔧 Important Notes for Vercel

### Serverless Limitations

Vercel uses **serverless functions**, which means:
- ✅ API endpoints work perfectly
- ✅ MongoDB Atlas works great (cloud database)
- ❌ Local MongoDB won't work (use Atlas instead)
- ⚠️ Functions timeout after 10 seconds on free tier (60s on Pro)
- ⚠️ Cold starts may add 1-2 seconds to first request

### Files Created for Vercel

1. **`vercel.json`** - Vercel configuration
2. **`api/index.js`** - Serverless function entry point
3. **Updated `server.js`** - Works both locally and on Vercel

### Environment Variables on Vercel

Make sure to set these on Vercel dashboard:
- Go to your project → Settings → Environment Variables
- Add all the variables from `.env.example`

### CORS Configuration

Update CORS in your backend if needed:
```javascript
// In server.js, update FRONTEND_URL to match your deployed frontend
FRONTEND_URL=https://your-frontend.vercel.app
```

Or allow all origins (less secure):
```javascript
FRONTEND_URL=*
```

## 🧪 Testing Your Deployment

### Test API Health:
```bash
curl https://your-project.vercel.app/api/health
```

### Test Loan Submission:
```bash
curl -X POST https://your-project.vercel.app/api/loans/apply \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5000,
    "term": 12,
    "loanType": "personal",
    "firstName": "Test",
    "lastName": "User",
    "phone": "+263771234567",
    "email": "test@example.com",
    "nationalId": "12345678",
    ...
  }'
```

## 🐛 Troubleshooting

### Error: "Cannot connect to MongoDB"
- ✅ Check MongoDB Atlas connection string is correct
- ✅ Verify username and password in connection string
- ✅ Ensure network access allows all IPs (0.0.0.0/0)
- ✅ Check environment variable `MONGODB_URI` is set on Vercel

### Error: "Function execution timed out"
- ⚠️ Free tier has 10-second timeout
- Consider upgrading to Vercel Pro for 60-second timeout
- Optimize database queries

### Error: "CORS policy error"
- ✅ Update `FRONTEND_URL` environment variable on Vercel
- ✅ Check CORS configuration in `server.js`

### API endpoint returns 404
- ✅ Check `vercel.json` routing configuration
- ✅ Verify deployment logs on Vercel dashboard
- ✅ Ensure `server.js` is properly exported

## 📊 Monitoring Your Backend

On Vercel Dashboard you can:
- View real-time logs
- Monitor function invocations
- Check error rates
- See deployment history

## 💰 Vercel Pricing

**Free Tier Includes:**
- 100GB bandwidth
- Serverless function executions
- Automatic HTTPS
- Global CDN

**Pro Tier ($20/month):**
- 1TB bandwidth
- 60-second function timeout
- Analytics
- Priority support

## 🎯 Next Steps After Deployment

1. ✅ Test all API endpoints
2. ✅ Update frontend API URL
3. ✅ Test loan submission flow
4. ✅ Monitor logs for errors
5. ✅ Set up custom domain (optional)
6. ✅ Add SSL certificate (automatic on Vercel)

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Guide](https://docs.atlas.mongodb.com/)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)

---

**Ready to deploy? Follow Step 1 and Step 2 above!** 🚀

Your backend will be live at: `https://your-project-name.vercel.app/api`
