# 🏪 ShopOS — AI-Powered Shop Management Platform

> A complete production-ready shop management system with WhatsApp AI auto-response, CRM, billing, inventory management, and sales analytics.

![ShopOS Dashboard](https://img.shields.io/badge/ShopOS-v2.0-6c63ff?style=for-the-badge&logo=react)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![Node](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)

---

## ✨ Features

| Feature | Description |
|---|---|
| 💬 **WhatsApp AI** | 24/7 AI-powered auto-responses via Meta Cloud API |
| 🤖 **AI Agent** | Claude-powered intent detection & product suggestions |
| 👥 **CRM** | Full customer database with purchase history |
| 🧾 **Billing** | Invoice generation with GST, PDF export & print |
| 📦 **Inventory** | Stock management with low-stock alerts |
| 📊 **Analytics** | Sales dashboards with charts & insights |
| 🔐 **Auth** | JWT-based secure login & session management |
| 📱 **Responsive** | Works on mobile, tablet & desktop |

---

## 🚀 Quick Start (3 minutes)

### Option 1 — Frontend Only (No backend needed)

```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:3000 — Login: `owner@stylehub.in` / `shop@123`

### Option 2 — Full Stack (Frontend + Backend + MongoDB)

```bash
# 1. Clone & install
git clone https://github.com/yourusername/shopos.git
cd shopos
npm run install:all

# 2. Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your API keys

# 3. Start everything
npm run dev
```

---

## 🛠️ Tech Stack

```
Frontend:   React 18 + Vite + Recharts
Backend:    Node.js + Express.js
Database:   MongoDB + Mongoose
AI:         Anthropic Claude API
WhatsApp:   Meta Business Cloud API
Auth:       JWT + bcrypt
Hosting:    Vercel (frontend) + Render (backend)
```

---

## 📁 Project Structure

```
shopos/
├── frontend/                    # React app
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── hooks/               # Custom React hooks
│   │   ├── utils/               # Helper functions
│   │   ├── context/             # React Context (global state)
│   │   ├── data/                # Seed/mock data
│   │   ├── App.jsx              # Main app + routing
│   │   ├── main.jsx             # Entry point
│   │   └── index.css            # Global styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/                     # Express API server
│   ├── routes/                  # API route definitions
│   ├── controllers/             # Route handler logic
│   ├── models/                  # Mongoose schemas
│   ├── middleware/              # Auth, error handlers
│   ├── services/                # AI, WhatsApp services
│   ├── config/                  # DB & app config
│   ├── server.js                # Entry point
│   └── package.json
│
├── docs/                        # Documentation
├── .github/workflows/           # CI/CD pipelines
├── docker-compose.yml           # Docker setup
└── package.json                 # Root scripts
```

---

## ⚙️ Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
# Required
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-super-secret-key
ANTHROPIC_API_KEY=sk-ant-...

# WhatsApp (optional - needed for real WhatsApp)
WHATSAPP_TOKEN=your-meta-token
WHATSAPP_PHONE_ID=your-phone-id
WHATSAPP_VERIFY_TOKEN=your-verify-token

# Server
PORT=5000
NODE_ENV=production
```

---

## 🌐 Deployment

### Deploy Frontend to Vercel
```bash
cd frontend
npm run build
# Push to GitHub → Import in vercel.com → Deploy
```

### Deploy Backend to Render
```bash
# Push to GitHub → New Web Service on render.com
# Set environment variables in Render dashboard
# Build command: npm install
# Start command: node server.js
```

### Deploy with Docker
```bash
docker-compose up --build
```

---

## 📱 WhatsApp Setup

1. Create a [Meta Developer App](https://developers.facebook.com)
2. Enable WhatsApp Business API
3. Add your webhook URL: `https://yourdomain.com/api/webhook/whatsapp`
4. Set verify token (same as `WHATSAPP_VERIFY_TOKEN` in .env)
5. Subscribe to `messages` webhook field

---

## 🧪 Demo Credentials

```
Email:    owner@stylehub.in
Password: shop@123
```

---

## 📄 License

MIT © 2025 ShopOS
