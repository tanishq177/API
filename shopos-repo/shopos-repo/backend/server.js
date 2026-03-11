/**
 * ShopOS Backend — server.js
 * Express API server with MongoDB, JWT auth, AI & WhatsApp integration.
 */

require("dotenv").config();
const express     = require("express");
const cors        = require("cors");
const helmet      = require("helmet");
const morgan      = require("morgan");
const rateLimit   = require("express-rate-limit");
const connectDB   = require("./config/database");

// ── Routes ───────────────────────────────────────────────────────────────────
const authRoutes      = require("./routes/auth");
const productRoutes   = require("./routes/products");
const customerRoutes  = require("./routes/customers");
const billRoutes      = require("./routes/bills");
const aiRoutes        = require("./routes/ai");
const webhookRoutes   = require("./routes/webhook");
const analyticsRoutes = require("./routes/analytics");

const app = express();

// ── Connect DB ───────────────────────────────────────────────────────────────
connectDB();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || "http://localhost:3000",
    "https://shopos.vercel.app",  // update with your deployed frontend URL
  ],
  credentials: true,
}));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Raw body for WhatsApp webhook (must come before express.json)
app.use("/api/webhook", express.raw({ type: "application/json" }), webhookRoutes);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Rate Limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", limiter);

// ── API Routes ────────────────────────────────────────────────────────────────
app.use("/api/auth",      authRoutes);
app.use("/api/products",  productRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/bills",     billRoutes);
app.use("/api/ai",        aiRoutes);
app.use("/api/analytics", analyticsRoutes);

// ── Health Check ──────────────────────────────────────────────────────────────
app.get("/health", (req, res) =>
  res.json({ status: "ok", version: "2.0.0", timestamp: new Date().toISOString() })
);

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ error: "Route not found" })
);

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error("❌ Error:", err.message);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === "production" ? "Internal server error" : err.message,
  });
});

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🏪 ShopOS Backend running on port ${PORT}`);
  console.log(`   Mode:      ${process.env.NODE_ENV || "development"}`);
  console.log(`   Health:    http://localhost:${PORT}/health`);
  console.log(`   API Base:  http://localhost:${PORT}/api\n`);
});
