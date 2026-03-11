const express    = require("express");
const auth       = require("../middleware/auth");
const { getAIResponse } = require("../services/aiService");
const Product    = require("../models/Product");
const Customer   = require("../models/Customer");
const User       = require("../models/User");

const router = express.Router();

/**
 * POST /api/ai/respond
 * Used by the frontend React app to get AI replies (keeps API key server-side).
 */
router.post("/respond", auth, async (req, res) => {
  try {
    const { message, customerName, history = [] } = req.body;
    if (!message) return res.status(400).json({ error: "message is required" });

    // Fetch real products from DB (or use the ones sent by frontend)
    let products = req.body.products || [];
    if (!products.length) {
      products = await Product.find({ owner: req.user.id, active: true }).lean();
    }

    // Fetch shop info
    let shopInfo = {};
    try {
      const user = await User.findById(req.user.id).lean();
      shopInfo = user?.shop || {};
    } catch { /* ignore */ }

    const reply = await getAIResponse(message, customerName || "Customer", shopInfo, products, history);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/ai/suggest
 * Returns product suggestions based on customer query + purchase history.
 */
router.post("/suggest", auth, async (req, res) => {
  try {
    const { query, customerId } = req.body;

    let history = [];
    if (customerId) {
      const customer = await Customer.findById(customerId).lean();
      history = customer?.chatHistory?.slice(-6) || [];
    }

    const products = await Product.find({ owner: req.user.id, active: true }).lean();
    const reply = await getAIResponse(
      query || "What products do you recommend?",
      "Customer",
      {},
      products,
      history
    );
    res.json({ suggestion: reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
