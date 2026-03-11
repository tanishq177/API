/**
 * aiService.js
 * Calls the Anthropic Claude API directly from the browser.
 * In production, proxy through your backend to keep the API key secret.
 * Set VITE_ANTHROPIC_API_KEY in frontend/.env (or use the backend proxy).
 */

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY || "";
const USE_BACKEND = !API_KEY; // if no key, route through backend proxy

/**
 * Get AI response for a customer message.
 * @param {string}   message       - The customer's message
 * @param {string}   customerName  - Customer's name
 * @param {Array}    products      - Current inventory array
 * @param {Array}    history       - Previous messages [{role, text}]
 * @returns {Promise<string>}      - AI reply text
 */
export async function getAIResponse(message, customerName, products, history = []) {
  const productList = products
    .map(p => `- ${p.name} (₹${p.price}, Stock: ${p.stock}, Category: ${p.category}, GST: ${p.gst}%)`)
    .join("\n");

  const systemPrompt = `You are ShopOS AI — a friendly, professional WhatsApp support agent for a retail shop in India.

SHOP INFO:
- Name: Style Hub Store
- Location: MG Road, Pune – 411001
- Hours: Mon–Sat 10AM–8PM, Sun 11AM–6PM
- Phone: +91 98765 00000
- Returns: 7-day exchange policy (with receipt)
- Payments: UPI, Cash, Card, Net Banking

CURRENT INVENTORY:
${productList}

INSTRUCTIONS:
- Be warm, helpful, concise. Use emojis sparingly.
- For product queries: show name, price, availability, key features.
- For price queries: show matching products under that budget.
- For complaints: apologise sincerely and offer solutions.
- For orders/tracking: acknowledge and escalate if needed.
- For store info: share hours, address, contact.
- Always end with a follow-up question or clear CTA.
- If you truly cannot resolve something, say you will escalate to the owner.
- Customer's name: ${customerName}
- Respond in the same language the customer uses.`;

  const messages = [
    ...history.slice(-8).map(m => ({
      role: m.role === "ai" ? "assistant" : "user",
      content: m.text,
    })),
    { role: "user", content: message },
  ];

  try {
    if (USE_BACKEND) {
      // Route through your Express backend (keeps API key server-side)
      const res = await fetch("/api/ai/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, customerName, products, history }),
      });
      const data = await res.json();
      return data.reply || fallback();
    }

    // Direct Anthropic call (only use with VITE_ANTHROPIC_API_KEY set)
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 800,
        system: systemPrompt,
        messages,
      }),
    });

    const data = await res.json();
    return data.content?.[0]?.text || fallback();
  } catch (err) {
    console.error("AI Service error:", err);
    return fallback();
  }
}

const fallback = () =>
  "Thank you for your message! 🙏 Our team will get back to you within a few minutes. You can also call us at +91 98765 00000.";
