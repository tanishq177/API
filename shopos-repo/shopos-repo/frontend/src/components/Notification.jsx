import { useEffect } from "react";

const ICONS = { success: "✅", error: "❌", info: "ℹ️", warning: "⚠️" };

export default function Notification({ msg, type = "info", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`notification notif-${type}`}>
      <span>{ICONS[type]}</span>
      <span style={{ flex: 1 }}>{msg}</span>
      <button
        onClick={onClose}
        style={{ background: "none", border: "none", color: "var(--text3)", cursor: "pointer", fontSize: 14 }}
      >✕</button>
    </div>
  );
}
