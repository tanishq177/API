/**
 * AI Service — Anthropic Claude integration
 * Called by /api/ai/respond and the WhatsApp webhook handler.
 */

const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Build the system prompt for the shop AI agent.
 */
function buildSystemPrompt(shopInfo, products) {
  const productList = products.length
    ? products.map(p => `- ${p.name} (₹${p.price}, Stock: ${p.stock}, Cat: ${p.category}, GST: ${p.gst}%)`)
              .join("\n")
    : "No products configured yet.";

  return `You are ShopOS AI — a warm, professional WhatsApp customer support agent for an Indian retail shop.

SHOP INFO:
- Name: ${shopInfo.name || "Style Hub Store"}
- Location: ${shopInfo.address || "MG Road, Pune"}
- Hours: ${shopInfo.hours || "Mon–Sat 10AM–8PM, Sun 11AM–6PM"}
- Phone: ${shopInfo.phone || "+91 98765 00000"}
- Returns: 7-day exchange policy with receipt
- Payments: UPI, Cash, Card, Net Banking

CURRENT INVENTORY:
${productList}

RESPONSE RULES:
1. Be warm, concise and professional. Use emojis sparingly.
2. For product queries: show name, price, availability and key features.
3. For price queries: list matching products under requested budget.
4. For complaints: apologise sincerely, offer concrete solutions.
5. For order tracking: acknowledge and escalate if you can't resolve.
6. For store info: share hours, address and phone.
7. Always end with a follow-up question OR a clear call-to-action.
8. If you truly cannot help, say: "I'll escalate this to our owner right away."
9. Respond in the same language the customer uses (Hindi, Marathi, English etc).
10. Keep replies under 200 words unless complex product comparison is needed.`;
}

/**
 * Get an AI response for a customer message.
 * @param {string}  message       Customer's message
 * @param {string}  customerName  Customer's name
 * @param {object}  shopInfo      Shop details object
 * @param {Array}   products      Inventory array
 * @param {Array}   history       Previous messages [{role, text}]
 * @returns {Promise<string>}     AI reply text
 */
async function getAIResponse(message, customerName, shopInfo = {}, products = [], history = []) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return "Thank you for your message! Our team will get back to you shortly. 🙏";
  }

  const messages = [
    // Include up to last 10 messages for context
    ...history.slice(-10).map(m => ({
      role:    m.role === "ai" ? "assistant" : "user",
      content: m.text,
    })),
    { role: "user", content: `[Customer: ${customerName}]\n${message}` },
  ];

  try {
    const response = await client.messages.create({
      model:      "claude-sonnet-4-20250514",
      max_tokens: 800,
      system:     buildSystemPrompt(shopInfo, products),
      messages,
    });
    return response.content[0]?.text || fallback();
  } catch (err) {
    console.error("AI Service error:", err.message);
    return fallback();
  }
}

const fallback = () =>
  "Thank you for your message! 🙏 Our team will respond shortly. You can also call us directly.";

module.exports = { getAIResponse };
