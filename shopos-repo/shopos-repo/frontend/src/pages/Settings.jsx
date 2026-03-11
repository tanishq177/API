import { useState } from "react";
import Notification from "../components/Notification";

export default function Settings({ user, setUser }) {
  const [tab,    setTab]    = useState("shop");
  const [notify, setNotify] = useState(null);

  const [shopForm, setShopForm] = useState({
    name:"Style Hub Store", phone:"+91 98765 00000",
    address:"MG Road, Pune – 411001", email:"info@stylehub.in",
    gst:"27AABCU9603R1ZX", hours:"Mon–Sat 10AM–8PM",
  });

  const [notifs, setNotifs] = useState({
    newOrder:true, lowStock:true, whatsapp:true, dailyReport:false,
  });

  const [apiKeys, setApiKeys] = useState({
    anthropic: import.meta.env.VITE_ANTHROPIC_API_KEY ? "••••••••••••••••" : "",
    whatsappToken: "", whatsappPhoneId: "",
  });

  const save = () => setNotify({ msg:"Settings saved successfully!", type:"success" });

  const Toggle = ({ checked, onChange }) => (
    <div
      style={{
        width:44, height:24, borderRadius:12, cursor:"pointer",
        background: checked ? "var(--accent)" : "var(--bg4)",
        position:"relative", transition:"background 0.2s", flexShrink:0,
      }}
      onClick={() => onChange(!checked)}
    >
      <div style={{
        width:18, height:18, borderRadius:"50%", background:"white",
        position:"absolute", top:3, left: checked ? 23 : 3,
        transition:"left 0.2s", boxShadow:"0 1px 4px rgba(0,0,0,0.3)",
      }}/>
    </div>
  );

  return (
    <div>
      {notify && <Notification {...notify} onClose={() => setNotify(null)}/>}

      <div className="tabs" style={{ maxWidth:520 }}>
        {[["shop","🏪 Shop"],["notifications","🔔 Alerts"],["integrations","🔗 APIs"],["account","👤 Account"]].map(([k,l]) => (
          <button key={k} className={`tab ${tab===k?"active":""}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {/* ── Shop Info ──────────────────────────────────────── */}
      {tab === "shop" && (
        <div className="card" style={{ maxWidth:600 }}>
          <div className="card-title" style={{ marginBottom:20 }}>Shop Information</div>
          {[
            { label:"Shop Name",    key:"name"    },
            { label:"Phone",        key:"phone"   },
            { label:"Email",        key:"email"   },
            { label:"Address",      key:"address" },
            { label:"GST Number",   key:"gst"     },
            { label:"Store Hours",  key:"hours"   },
          ].map(f => (
            <div className="input-group" key={f.key}>
              <label className="input-label">{f.label}</label>
              <input className="input" value={shopForm[f.key]}
                onChange={e => setShopForm({ ...shopForm, [f.key]: e.target.value })}/>
            </div>
          ))}
          <button className="btn btn-primary" onClick={save}>💾 Save Changes</button>
        </div>
      )}

      {/* ── Notifications ─────────────────────────────────── */}
      {tab === "notifications" && (
        <div className="card" style={{ maxWidth:520 }}>
          <div className="card-title" style={{ marginBottom:20 }}>Notification Preferences</div>
          {[
            { key:"newOrder",    label:"New Order Alerts",    desc:"Notified for every new sale" },
            { key:"lowStock",    label:"Low Stock Alerts",    desc:"Alert when stock drops below minimum" },
            { key:"whatsapp",    label:"WhatsApp Escalations",desc:"When AI cannot handle a query" },
            { key:"dailyReport", label:"Daily Sales Report",  desc:"Summary delivered at 9PM daily" },
          ].map(n => (
            <div key={n.key} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 0", borderBottom:"1px solid var(--border)" }}>
              <div>
                <div style={{ fontSize:14, fontWeight:600 }}>{n.label}</div>
                <div style={{ fontSize:12, color:"var(--text3)", marginTop:2 }}>{n.desc}</div>
              </div>
              <Toggle checked={notifs[n.key]} onChange={v => setNotifs({ ...notifs, [n.key]: v })}/>
            </div>
          ))}
          <div style={{ marginTop:16 }}>
            <button className="btn btn-primary" onClick={save}>💾 Save</button>
          </div>
        </div>
      )}

      {/* ── Integrations / API Keys ───────────────────────── */}
      {tab === "integrations" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14, maxWidth:620 }}>
          {/* Status cards */}
          {[
            { name:"WhatsApp Business API", icon:"💬", status:"pending",     desc:"Set WHATSAPP_TOKEN in backend .env to activate" },
            { name:"Anthropic Claude API",  icon:"🤖", status:"pending",     desc:"Set ANTHROPIC_API_KEY in backend .env or frontend .env" },
            { name:"Razorpay Payments",     icon:"💳", status:"disconnected",desc:"Accept UPI & card payments online" },
            { name:"Google Sheets Sync",    icon:"📊", status:"disconnected",desc:"Auto-sync daily sales to Google Sheets" },
          ].map(i => (
            <div key={i.name} className="card" style={{ display:"flex", alignItems:"center", gap:16, padding:"16px 20px" }}>
              <div style={{ fontSize:28 }}>{i.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:14 }}>{i.name}</div>
                <div style={{ fontSize:12, color:"var(--text3)", marginTop:2 }}>{i.desc}</div>
              </div>
              {i.status === "connected"
                ? <span className="badge badge-green">● Connected</span>
                : i.status === "pending"
                  ? <span className="badge badge-yellow">⚙ Configure</span>
                  : <button className="btn btn-ghost btn-sm">Connect</button>
              }
            </div>
          ))}

          {/* API Key fields */}
          <div className="card" style={{ maxWidth:620 }}>
            <div className="card-title" style={{ marginBottom:16 }}>API Keys</div>
            <div className="input-group">
              <label className="input-label">Anthropic API Key</label>
              <input className="input" type="password" placeholder="sk-ant-..."
                value={apiKeys.anthropic} onChange={e => setApiKeys({ ...apiKeys, anthropic: e.target.value })}/>
            </div>
            <div className="input-group">
              <label className="input-label">WhatsApp Token</label>
              <input className="input" type="password" placeholder="EAAGx..."
                value={apiKeys.whatsappToken} onChange={e => setApiKeys({ ...apiKeys, whatsappToken: e.target.value })}/>
            </div>
            <div className="input-group">
              <label className="input-label">WhatsApp Phone ID</label>
              <input className="input" placeholder="1234567890"
                value={apiKeys.whatsappPhoneId} onChange={e => setApiKeys({ ...apiKeys, whatsappPhoneId: e.target.value })}/>
            </div>
            <p style={{ fontSize:11, color:"var(--text3)", marginTop:4, marginBottom:14 }}>
              ⚠️ These keys are stored locally. For production, set them in <code style={{ fontFamily:"var(--mono)" }}>backend/.env</code> only.
            </p>
            <button className="btn btn-primary" onClick={save}>💾 Save Keys</button>
          </div>
        </div>
      )}

      {/* ── Account ───────────────────────────────────────── */}
      {tab === "account" && (
        <div className="card" style={{ maxWidth:500 }}>
          <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:24 }}>
            <div className="user-avatar" style={{ width:56, height:56, fontSize:22 }}>
              {user.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
            </div>
            <div>
              <div style={{ fontSize:18, fontWeight:700 }}>{user.name}</div>
              <div style={{ fontSize:13, color:"var(--text3)" }}>{user.role} · {user.shop}</div>
            </div>
          </div>
          {[
            { label:"Display Name", val: user.name },
            { label:"Email",        val: "owner@stylehub.in" },
            { label:"Plan",         val: "Professional" },
          ].map(f => (
            <div className="input-group" key={f.label}>
              <label className="input-label">{f.label}</label>
              <input className="input" defaultValue={f.val}/>
            </div>
          ))}
          <div style={{ display:"flex", gap:10, marginTop:8 }}>
            <button className="btn btn-primary" onClick={save}>💾 Save Changes</button>
            <button className="btn btn-danger" onClick={() => {
              localStorage.removeItem("shopos_token");
              setUser(null);
            }}>🚪 Logout</button>
          </div>
        </div>
      )}
    </div>
  );
}
