import { useState } from "react";
import { fmt, avatarColor, initials } from "../utils/helpers";
import { calcBillTotal } from "../utils/helpers";
import Notification from "../components/Notification";

export default function Customers({ customers, setCustomers, bills }) {
  const [search,   setSearch]   = useState("");
  const [selected, setSelected] = useState(null);
  const [showAdd,  setShowAdd]  = useState(false);
  const [notify,   setNotify]   = useState(null);
  const [form,     setForm]     = useState({ name:"", phone:"", email:"", address:"", tags:"" });

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const customerBills = selected
    ? bills.filter(b => b.customerId === selected.id)
    : [];

  const addCustomer = () => {
    if (!form.name.trim() || !form.phone.trim()) {
      setNotify({ msg: "Name and phone are required.", type: "error" }); return;
    }
    const newC = {
      id: Date.now(),
      ...form,
      tags: form.tags ? form.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
      totalSpent: 0, orders: 0, lastPurchase: "—", preferences: [],
    };
    setCustomers([...customers, newC]);
    setShowAdd(false);
    setForm({ name:"", phone:"", email:"", address:"", tags:"" });
    setNotify({ msg: `${form.name} added to CRM!`, type:"success" });
  };

  const TAG_CLASS = { VIP:"badge-purple", Premium:"badge-yellow", Regular:"badge-cyan", New:"badge-green" };

  return (
    <div>
      {notify && <Notification {...notify} onClose={() => setNotify(null)}/>}

      {/* Toolbar */}
      <div className="flex-between mb-4">
        <div className="search-bar" style={{ maxWidth:360 }}>
          <span style={{ color:"var(--text3)" }}>🔍</span>
          <input placeholder="Search by name, phone or email…" value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>➕ Add Customer</button>
      </div>

      <div className="grid-2">
        {/* Customer Table */}
        <div className="card" style={{ padding:0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Spent</th><th>Tags</th></tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} onClick={() => setSelected(c)}
                    style={{ cursor:"pointer", background: selected?.id===c.id ? "var(--bg3)" : "" }}>
                    <td>
                      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                        <div className="chat-avatar" style={{ background:avatarColor(c.name), width:34, height:34, fontSize:12 }}>
                          {initials(c.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight:600, fontSize:13 }}>{c.name}</div>
                          <div style={{ fontSize:11, color:"var(--text3)" }}>{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize:12, color:"var(--text2)" }}>{c.phone}</td>
                    <td style={{ fontWeight:600 }}>{c.orders}</td>
                    <td style={{ color:"var(--green)", fontWeight:700 }}>{fmt(c.totalSpent)}</td>
                    <td>
                      {c.tags.map(t => (
                        <span key={t} className={`badge ${TAG_CLASS[t] || "badge-cyan"}`} style={{ marginRight:3 }}>{t}</span>
                      ))}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon">👥</div><div>No customers found</div></div></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer Detail Panel */}
        {selected ? (
          <div className="card">
            <div className="card-header">
              <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                <div className="chat-avatar" style={{ background:avatarColor(selected.name), width:46, height:46, fontSize:16 }}>
                  {initials(selected.name)}
                </div>
                <div>
                  <div style={{ fontWeight:700, fontSize:16 }}>{selected.name}</div>
                  <div style={{ fontSize:12, color:"var(--text3)" }}>{selected.phone}</div>
                </div>
              </div>
              <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            {/* Stats Grid */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
              {[
                { label:"Total Spent",    value: fmt(selected.totalSpent), color:"var(--green)" },
                { label:"Orders",         value: selected.orders,          color:"var(--accent2)" },
                { label:"Last Purchase",  value: selected.lastPurchase },
                { label:"Address",        value: selected.address || "—" },
              ].map(item => (
                <div key={item.label} style={{ background:"var(--bg3)", borderRadius:8, padding:"10px 12px" }}>
                  <div style={{ fontSize:11, color:"var(--text3)", marginBottom:4 }}>{item.label}</div>
                  <div style={{ fontWeight:600, fontSize:13, color: item.color || "var(--text)" }}>{item.value}</div>
                </div>
              ))}
            </div>

            {/* Tags */}
            {selected.tags.length > 0 && (
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:12, color:"var(--text3)", marginBottom:8 }}>Tags</div>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                  {selected.tags.map(t => (
                    <span key={t} className={`badge ${TAG_CLASS[t] || "badge-cyan"}`}>{t}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Purchase History */}
            <div>
              <div style={{ fontSize:12, color:"var(--text3)", marginBottom:10 }}>Purchase History</div>
              {customerBills.length ? customerBills.map(b => {
                const t = calcBillTotal(b.items, b.discount);
                return (
                  <div key={b.id} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid var(--border)", fontSize:12 }}>
                    <span style={{ fontFamily:"var(--mono)", color:"var(--accent2)" }}>{b.id}</span>
                    <span style={{ color:"var(--text3)" }}>{b.date}</span>
                    <span style={{ color:"var(--green)", fontWeight:700 }}>{fmt(t.total)}</span>
                  </div>
                );
              }) : (
                <div style={{ fontSize:12, color:"var(--text3)" }}>No purchases yet</div>
              )}
            </div>
          </div>
        ) : (
          <div className="card flex-center">
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <div>Select a customer to view details</div>
            </div>
          </div>
        )}
      </div>

      {/* Add Customer Modal */}
      {showAdd && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">➕ Add New Customer</div>
              <button className="modal-close" onClick={() => setShowAdd(false)}>✕</button>
            </div>
            {[
              { label:"Full Name *",              key:"name",    ph:"Rahul Sharma"         },
              { label:"Phone Number *",           key:"phone",   ph:"+91 98765 43210"      },
              { label:"Email",                    key:"email",   ph:"rahul@email.com"       },
              { label:"Address",                  key:"address", ph:"12 MG Road, Pune"     },
              { label:"Tags (comma separated)",   key:"tags",    ph:"VIP, Regular, New"    },
            ].map(f => (
              <div className="input-group" key={f.key}>
                <label className="input-label">{f.label}</label>
                <input
                  className="input" placeholder={f.ph}
                  value={form[f.key]}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                />
              </div>
            ))}
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
              <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addCustomer}>Save Customer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
