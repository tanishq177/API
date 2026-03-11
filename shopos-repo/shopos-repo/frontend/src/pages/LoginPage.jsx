import { useState } from "react";

// Demo credentials — replace with real auth in production
const DEMO_EMAIL    = "owner@stylehub.in";
const DEMO_PASSWORD = "shop@123";

export default function LoginPage({ onLogin }) {
  const [email,   setEmail]   = useState(DEMO_EMAIL);
  const [pass,    setPass]    = useState(DEMO_PASSWORD);
  const [loading, setLoading] = useState(false);
  const [err,     setErr]     = useState("");

  const handleLogin = async () => {
    if (!email || !pass) { setErr("Please enter email and password."); return; }
    setLoading(true); setErr("");

    try {
      // ── Try real backend first ──────────────────────────────────────────
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("shopos_token", data.token);
        onLogin(data.user);
        return;
      }
    } catch {
      // Backend not running — fall through to demo login
    }

    // ── Demo / offline login ─────────────────────────────────────────────
    setTimeout(() => {
      if (email === DEMO_EMAIL && pass === DEMO_PASSWORD) {
        onLogin({ name: "Arjun Mehta", role: "Shop Owner", shop: "Style Hub Store" });
      } else {
        setErr(`Invalid credentials. Demo: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
        setLoading(false);
      }
    }, 700);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 60, height: 60, borderRadius: 16, margin: "0 auto 14px",
            background: "linear-gradient(135deg, var(--accent), var(--cyan))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 30, boxShadow: "var(--glow)",
          }}>🏪</div>
          <div style={{
            fontSize: 28, fontWeight: 800,
            background: "linear-gradient(135deg, var(--accent2), var(--cyan))",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>ShopOS</div>
          <div style={{ color: "var(--text3)", fontSize: 13, marginTop: 6 }}>
            AI-Powered Shop Management Platform
          </div>
        </div>

        {/* Form */}
        <div className="input-group">
          <label className="input-label">Email Address</label>
          <input
            className="input" type="email" value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="owner@yourshop.in"
          />
        </div>
        <div className="input-group">
          <label className="input-label">Password</label>
          <input
            className="input" type="password" value={pass}
            onChange={e => setPass(e.target.value)}
            placeholder="••••••••"
            onKeyDown={e => e.key === "Enter" && handleLogin()}
          />
        </div>

        {err && (
          <div style={{ color: "var(--red)", fontSize: 12, marginBottom: 12, lineHeight: 1.5 }}>
            ⚠️ {err}
          </div>
        )}

        <button
          className="btn btn-primary w-full btn-lg"
          onClick={handleLogin}
          disabled={loading}
          style={{ marginTop: 4 }}
        >
          {loading ? "⏳ Signing in…" : "🚀 Sign In"}
        </button>

        <div style={{ textAlign: "center", marginTop: 20, fontSize: 12, color: "var(--text3)", lineHeight: 1.8 }}>
          <strong style={{ color: "var(--text2)" }}>Demo credentials</strong><br />
          {DEMO_EMAIL} / {DEMO_PASSWORD}
        </div>
      </div>
    </div>
  );
}
