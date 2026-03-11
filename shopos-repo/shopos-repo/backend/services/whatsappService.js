/**
 * WhatsApp Business Cloud API Service
 * Sends and receives messages via Meta's Cloud API.
 */

const axios = require("axios");

const WA_BASE    = "https://graph.facebook.com/v19.0";
const PHONE_ID   = process.env.WHATSAPP_PHONE_ID;
const TOKEN      = process.env.WHATSAPP_TOKEN;

/**
 * Send a text message to a WhatsApp number.
 * @param {string} to      Recipient phone in E.164 format (e.g. 919876543210)
 * @param {string} message Message text
 */
async function sendMessage(to, message) {
  if (!TOKEN || !PHONE_ID) {
    console.warn("WhatsApp not configured — skipping send.");
    return null;
  }
  try {
    const res = await axios.post(
      `${WA_BASE}/${PHONE_ID}/messages`,
      {
        messaging_product: "whatsapp",
        recipient_type:    "individual",
        to,
        type:   "text",
        text:   { preview_url: false, body: message },
      },
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );
    return res.data;
  } catch (err) {
    console.error("WhatsApp send error:", err.response?.data || err.message);
    return null;
  }
}

/**
 * Parse an incoming WhatsApp webhook payload.
 * Returns { from, name, message } or null.
 */
function parseIncomingMessage(body) {
  try {
    const entry   = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value   = changes?.value;
    const msg     = value?.messages?.[0];

    if (!msg || msg.type !== "text") return null;

    return {
      from:    msg.from,                                // phone number (E.164, no +)
      name:    value.contacts?.[0]?.profile?.name || "Customer",
      message: msg.text.body,
      msgId:   msg.id,
    };
  } catch {
    return null;
  }
}

module.exports = { sendMessage, parseIncomingMessage };
