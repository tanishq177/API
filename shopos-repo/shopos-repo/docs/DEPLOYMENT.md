# 🚀 ShopOS Deployment Guide

## Option 1 — Frontend Only (Instant, No Backend)

The React app works completely standalone with demo data.

```bash
cd frontend
npm install
npm run dev          # → http://localhost:3000
```

Login: `owner@stylehub.in` / `shop@123`

For AI chat to work, set `VITE_ANTHROPIC_API_KEY` in `frontend/.env`:
```
VITE_ANTHROPIC_API_KEY=sk-ant-your-key-here
```

---

## Option 2 — Full Stack Local (Frontend + Backend + MongoDB)

### Prerequisites
- Node.js 18+
- MongoDB running locally OR MongoDB Atlas free tier

### Step 1: Clone & Install
```bash
git clone https://github.com/yourusername/shopos.git
cd shopos
npm run install:all
```

### Step 2: Configure Backend
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your keys:
#   MONGODB_URI, JWT_SECRET, ANTHROPIC_API_KEY
```

### Step 3: Seed Database (optional)
```bash
cd backend
node scripts/seed.js
```

### Step 4: Start
```bash
# From root — starts both frontend (3000) and backend (5000)
npm run dev
```

---

## Option 3 — Deploy to Vercel + Render (Free)

### A. Deploy Backend to Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo, set root dir to `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables from `backend/.env.example`
7. Note your URL: `https://shopos-api.onrender.com`

### B. Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Set **Root Directory** → `frontend`
4. Framework: **Vite**
5. Add env var: `VITE_API_URL=https://shopos-api.onrender.com`
6. Deploy → get URL like `https://shopos.vercel.app`
7. Update `FRONTEND_URL` in Render to your Vercel URL

---

## Option 4 — Docker Compose (One Command)

```bash
# Copy and fill in your env vars
cp backend/.env.example backend/.env

# Build and start all services
docker-compose up --build

# Access at http://localhost:3000
```

---

## Option 5 — AWS Deployment

### Using Elastic Beanstalk (Backend)
```bash
# Install EB CLI
pip install awsebcli

cd backend
eb init shopos-api --platform node.js --region ap-south-1
eb create production
eb setenv MONGODB_URI=... ANTHROPIC_API_KEY=... JWT_SECRET=...
eb deploy
```

### Using S3 + CloudFront (Frontend)
```bash
cd frontend
npm run build

# Upload dist/ to S3 bucket with static website hosting
aws s3 sync dist/ s3://your-shopos-bucket --delete

# Create CloudFront distribution pointing to S3
# Enable "Redirect to HTTPS" and add error page: /index.html → 200
```

---

## 📱 WhatsApp Business API Setup

1. **Create Meta Developer Account**
   - Go to https://developers.facebook.com
   - Create new app → Business → Add WhatsApp product

2. **Get Credentials**
   - Copy **Access Token** → `WHATSAPP_TOKEN`
   - Copy **Phone Number ID** → `WHATSAPP_PHONE_ID`

3. **Configure Webhook**
   - Callback URL: `https://your-backend.com/api/webhook/whatsapp`
   - Verify Token: set a random string → `WHATSAPP_VERIFY_TOKEN`
   - Click "Verify and Save"
   - Subscribe to **messages** field

4. **Test**
   - Send a WhatsApp message to your number
   - AI should respond within 2–3 seconds

---

## 🔑 Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Secret key for JWT signing (min 32 chars) |
| `ANTHROPIC_API_KEY` | ✅ | For AI responses |
| `WHATSAPP_TOKEN` | Optional | Meta access token |
| `WHATSAPP_PHONE_ID` | Optional | WhatsApp phone number ID |
| `WHATSAPP_VERIFY_TOKEN` | Optional | Webhook verification string |
| `FRONTEND_URL` | ✅ | Your frontend URL (for CORS) |
| `PORT` | Optional | Server port (default: 5000) |
| `NODE_ENV` | Optional | `development` or `production` |

---

## 🆓 Free Tier Limits

| Service | Free Plan |
|---|---|
| Vercel | 100GB bandwidth/month |
| Render | 750 hours/month (may sleep after inactivity) |
| MongoDB Atlas | 512MB storage |
| Anthropic | Pay per use (~$0.003/message) |
| Meta WhatsApp | 1000 free conversations/month |
