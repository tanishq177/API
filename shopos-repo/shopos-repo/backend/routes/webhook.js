/**
 * WhatsApp Webhook Route
 *
 * GET  /api/webhook/whatsapp  — Meta verification challenge
 * POST /api/webhook/whatsapp  — Incoming messages
 *
 * Setup in Meta Developer Console:
 *   Callback URL: https://yourdomain.com/api/webhook/whatsapp
 *   Verify Token: same as WHATSAPP_VERIFY_TOKEN in .env
 *   Subscribed fields: messages
 */

const express  = require("express");
const Customer = require("../models/Customer");
const Product  = require("../models/Product");
const User     = require("../models/User");
const { getAIResponse }      = require("../services/aiService");
const { sendMessage, parseIncomingMessage } = require("../services/whatsappService");

const router = express.Router();

// ── Webhook Verification (GET) ────────────────────────────────────────────────
router.get("/whatsapp", (req, res) => {
  const { "hub.mode": mode, "hub.verify_token": token, "hub.challenge": challenge } = req.query;
  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log("✅ WhatsApp webhook verified");
    return res.status(200).send(challenge);
  }
  res.status(403).send("Forbidden");
});

// ── Incoming Message Handler (POST) ──────────────────────────────────────────
router.post("/whatsapp", async (req, res) => {
  // Always respond 200 quickly so Meta doesn't retry
  res.sendStatus(200);

  try {
    // Body is a raw Buffer because of express.raw middleware in server.js
    const body = JSON.parse(req.body.toString());
    const parsed = parseIncomingMessage(body);
    if (!parsed) return;

    const { from, name, message } = parsed;
    console.log(`📱 WhatsApp message from ${name} (${from}): ${message}`);

    // Find the shop owner to get their products/settings
    // In a multi-tenant setup, you'd match the phone ID to an owner
    // For now, use the first owner in the DB
    const owner = await User.findOne().lean();
    if (!owner) { console.warn("No owner found"); return; }

    // Find or create customer
    let customer = await Customer.findOneAndUpdate(
      { phone: `+${from}`, owner: owner._id },
      { $setOnInsert: { name, phone: `+${from}`, owner: owner._id } },
      { upsert: true, new: true }
    );

    // Get conversation history (last 10 messages)
    const history = customer.chatHistory?.slice(-10) || [];

    // Get products
    const products = await Product.find({ owner: owner._id, active: true }).lean();

    // Get AI response
    const reply = await getAIResponse(message, name, owner.shop || {}, products, history);

    // Save messages to chat history
    await Customer.findByIdAndUpdate(customer._id, {
      $push: {
        chatHistory: {
          $each: [
            { role: "user", text: message, timestamp: new Date() },
            { role: "ai",   text: reply,   timestamp: new Date() },
          ],
        },
      },
    });

    // Send WhatsApp reply
    await sendMessage(from, reply);
    console.log(`🤖 AI replied to ${name}`);
  } catch (err) {
    console.error("Webhook processing error:", err.message);
  }
});

module.exports = router;
