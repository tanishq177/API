const express = require("express");
const jwt     = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User    = require("../models/User");
const auth    = require("../middleware/auth");

const router = express.Router();

const sign = (user) =>
  jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

// ── POST /api/auth/register ───────────────────────────────────────────────────
router.post("/register",
  body("name").notEmpty().trim(),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { name, email, password, shopName } = req.body;
      const existing = await User.findOne({ email });
      if (existing) return res.status(409).json({ error: "Email already registered" });

      const user = await User.create({ name, email, password, shop: { name: shopName || name + "'s Shop" } });
      res.status(201).json({ token: sign(user), user });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post("/login",
  body("email").isEmail().normalizeEmail(),
  body("password").notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { email, password } = req.body;

      // Demo account (works without database)
      if (email === "owner@stylehub.in" && password === "shop@123") {
        const demoUser = { _id:"demo", name:"Arjun Mehta", email, role:"owner", shop:{ name:"Style Hub Store" } };
        return res.json({ token: sign(demoUser), user: demoUser });
      }

      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      res.json({ token: sign(user), user });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
