/** Calculate totals for a bill */
export const calcBillTotal = (items = [], discount = 0) => {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const gstAmt   = items.reduce((s, i) => s + i.price * i.qty * (i.gst / 100), 0);
  const discAmt  = (subtotal * discount) / 100;
  return { subtotal, gstAmt, discAmt, total: subtotal + gstAmt - discAmt };
};

/** Indian rupee formatter */
export const fmt = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

/** Deterministic avatar colour from name */
export const avatarColor = (name = "A") => {
  const c = ["#6c63ff","#22d3a0","#ff5370","#ffd166","#38bdf8","#ff9a3c"];
  return c[name.charCodeAt(0) % c.length];
};

/** Up-to-2-letter initials */
export const initials = (name = "?") =>
  name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

/** Today as YYYY-MM-DD */
export const today = () => new Date().toISOString().slice(0, 10);

/** Current time as HH:MM */
export const nowTime = () =>
  new Date().toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });

/** Generate sequential invoice ID */
export const genInvoiceId = (count) =>
  `INV-${new Date().getFullYear()}-${String(count + 1).padStart(3, "0")}`;

/** Clamp value between min and max */
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
