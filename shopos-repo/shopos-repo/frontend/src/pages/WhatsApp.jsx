import { useState, useRef, useEffect } from "react";
import { avatarColor, initials, nowTime } from "../utils/helpers";
import { getAIResponse } from "../services/aiService";

const STATUS_COLOR = {
  resolved:  "var(--green)",
  pending:   "var(--yellow)",
  escalated: "var(--red)",
};

export default function WhatsApp({ chats, setChats, products }) {
  const [active,  setActive]  = useState(chats[0] || null);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const [search,  setSearch]  = useState("");
  const msgEndRef = useRef(null);

  // Auto-scroll on new messages
  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [active?.messages?.length, loading]);

  const filteredChats = chats.filter(c =>
    c.customerName.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading || !active) return;
    setInput(""); setLoading(true);

    const userMsg = { role: "user", text, time: nowTime() };

    // Optimistically add user message
    const updatedChats = chats.map(c =>
      c.id === active.id
        ? { ...c, messages: [...c.messages, userMsg], lastMsg: text, lastTime: "Just now", unread: 0 }
        : c
    );
    setChats(updatedChats);
    const updatedActive = updatedChats.find(c => c.id === active.id);
    setActive(updatedActive);

    // Get AI reply
    const reply = await getAIResponse(text, active.customerName, products, updatedActive.messages);
    setLoading(false);

    const aiMsg = { role: "ai", text: reply, time: nowTime() };
    const finalChats = updatedChats.map(c =>
      c.id === active.id
        ? { ...c, messages: [...updatedActive.messages, aiMsg], lastMsg: reply.slice(0, 45) + "…", lastTime: "Just now" }
        : c
    );
    setChats(finalChats);
    setActive(finalChats.find(c => c.id === active.id));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <div className="chat-layout">
      {/* ── Chat List ──────────────────────────────────────── */}
      <div className="chat-list">
        <div className="chat-list-header">
          <div style={{ fontWeight:700, fontSize:15, marginBottom:10 }}>💬 WhatsApp Inbox</div>
          <div className="search-bar" style={{ padding:"6px 10px" }}>
            <span style={{ color:"var(--text3)" }}>🔍</span>
            <input placeholder="Search chats…" value={search} onChange={e => setSearch(e.target.value)} style={{ fontSize:12 }}/>
          </div>
        </div>

        {filteredChats.map(c => (
          <div
            key={c.id}
            className={`chat-item ${active?.id === c.id ? "active" : ""}`}
            onClick={() => { setActive(c); }}
          >
            <div className="chat-avatar" style={{ background: avatarColor(c.customerName) }}>
              {initials(c.customerName)}
            </div>
            <div className="chat-info">
              <div className="chat-name">{c.customerName}</div>
              <div className="chat-preview">{c.lastMsg}</div>
            </div>
            <div className="chat-meta">
              <span className="chat-time">{c.lastTime}</span>
              {c.unread > 0 && <span className="nav-badge">{c.unread}</span>}
              <div style={{ width:8, height:8, borderRadius:"50%", background: STATUS_COLOR[c.status] }}/>
            </div>
          </div>
        ))}
      </div>

      {/* ── Chat Window ────────────────────────────────────── */}
      {active ? (
        <div className="chat-window">
          {/* Header */}
          <div className="chat-header">
            <div className="chat-avatar" style={{ background: avatarColor(active.customerName) }}>
              {initials(active.customerName)}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, fontSize:14 }}>{active.customerName}</div>
              <div style={{ fontSize:11, color:"var(--text3)" }}>{active.phone}</div>
            </div>
            <span className="ai-tag">🤖 AI Active</span>
            <span className="badge" style={{
              background: `${STATUS_COLOR[active.status]}22`,
              color: STATUS_COLOR[active.status],
            }}>● {active.status}</span>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            <div style={{ textAlign:"center", marginBottom:16 }}>
              <span style={{ background:"var(--bg3)", padding:"4px 12px", borderRadius:12, fontSize:11, color:"var(--text3)" }}>
                🔒 AI-powered · End-to-end encrypted
              </span>
            </div>

            {active.messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                <div className="msg-bubble">{m.text}</div>
                <div className="msg-time">{m.role === "ai" ? "🤖 AI · " : ""}{m.time}</div>
              </div>
            ))}

            {loading && (
              <div className="msg ai">
                <div className="msg-bubble" style={{ display:"flex", gap:6, alignItems:"center", padding:"12px 16px" }}>
                  <span className="typing-dot">●</span>
                  <span className="typing-dot">●</span>
                  <span className="typing-dot">●</span>
                </div>
              </div>
            )}
            <div ref={msgEndRef}/>
          </div>

          {/* Input */}
          <div className="chat-input-area">
            <textarea
              className="input"
              style={{ flex:1, minHeight:42, maxHeight:120, padding:"10px 12px", resize:"none" }}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message… (Enter to send, Shift+Enter for new line)"
            />
            <button className="btn btn-primary" onClick={sendMessage} disabled={loading || !input.trim()}>
              ➤ Send
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-center" style={{ flex:1 }}>
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <div>Select a conversation to start</div>
          </div>
        </div>
      )}
    </div>
  );
}
