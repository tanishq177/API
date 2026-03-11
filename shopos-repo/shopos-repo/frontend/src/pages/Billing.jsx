import { useState } from "react";
import { fmt, calcBillTotal, today, genInvoiceId } from "../utils/helpers";
import Notification from "../components/Notification";

export default function Billing({ bills, setBills, customers, setCustomers, products }) {
  const [tab,      setTab]     = useState("list");
  const [selected, setSelected]= useState(null);
  const [notify,   setNotify]  = useState(null);
  const [search,   setSearch]  = useState("");
  const [form, setForm] = useState({
    customerName:"", phone:"", date: today(),
    items:[{ product:"", qty:1, price:0, gst:18 }],
    discount:0, paymentMode:"UPI",
  });

  /* ── Helpers ─────────────────────────────────────────────── */
  const updateItem = (i, key, val) => {
    const items = [...form.items];
    items[i] = { ...items[i], [key]: val };
    if (key === "product") {
      const p = products.find(p => p.name === val);
      if (p) { items[i].price = p.price; items[i].gst = p.gst; }
    }
    setForm({ ...form, items });
  };
  const addItem    = () => setForm({ ...form, items: [...form.items, { product:"", qty:1, price:0, gst:18 }] });
  const removeItem = (i) => setForm({ ...form, items: form.items.filter((_,idx) => idx !== i) });

  const totals = calcBillTotal(form.items, form.discount);

  const saveBill = () => {
    if (!form.customerName.trim() || !form.items[0].product) {
      setNotify({ msg:"Customer name and at least one product are required.", type:"error" }); return;
    }
    const id      = genInvoiceId(bills.length);
    const newBill = { ...form, id, status:"Paid" };
    setBills([newBill, ...bills]);

    // Update customer spend
    const existing = customers.find(c => c.phone === form.phone);
    if (existing) {
      setCustomers(customers.map(c =>
        c.phone === form.phone
          ? { ...c, totalSpent: c.totalSpent + totals.total, orders: c.orders + 1, lastPurchase: form.date }
          : c
      ));
    }
    setNotify({ msg:`Invoice ${id} saved!`, type:"success" });
    setSelected(newBill); setTab("view");
    setForm({ customerName:"", phone:"", date: today(), items:[{ product:"", qty:1, price:0, gst:18 }], discount:0, paymentMode:"UPI" });
  };

  const filtered = bills.filter(b =>
    b.customerName.toLowerCase().includes(search.toLowerCase()) ||
    b.id.toLowerCase().includes(search.toLowerCase())
  );

  /* ── Render ──────────────────────────────────────────────── */
  return (
    <div>
      {notify && <Notification {...notify} onClose={() => setNotify(null)}/>}

      <div className="tabs" style={{ maxWidth:500 }}>
        <button className={`tab ${tab==="list"?"active":""}`} onClick={() => setTab("list")}>📋 All Invoices</button>
        <button className={`tab ${tab==="new" ?"active":""}`} onClick={() => setTab("new")}>➕ New Invoice</button>
        {selected && <button className={`tab ${tab==="view"?"active":""}`} onClick={() => setTab("view")}>👁 Preview</button>}
      </div>

      {/* ── Invoice List ─────────────────────────────────── */}
      {tab === "list" && (
        <div className="card" style={{ padding:0 }}>
          <div style={{ padding:"16px 20px", borderBottom:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div className="search-bar" style={{ maxWidth:320 }}>
              <span style={{ color:"var(--text3)" }}>🔍</span>
              <input placeholder="Search invoices…" value={search} onChange={e => setSearch(e.target.value)}/>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setTab("new")}>➕ Create Invoice</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Invoice #</th><th>Customer</th><th>Date</th><th>Amount</th><th>Payment</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {filtered.map(b => {
                  const t = calcBillTotal(b.items, b.discount);
                  return (
                    <tr key={b.id}>
                      <td><span style={{ fontFamily:"var(--mono)", fontSize:12, color:"var(--accent2)" }}>{b.id}</span></td>
                      <td>
                        <div style={{ fontWeight:600, fontSize:13 }}>{b.customerName}</div>
                        <div style={{ fontSize:11, color:"var(--text3)" }}>{b.phone}</div>
                      </td>
                      <td style={{ fontSize:12 }}>{b.date}</td>
                      <td style={{ fontWeight:700, color:"var(--green)" }}>{fmt(t.total)}</td>
                      <td><span className="badge badge-cyan">{b.paymentMode}</span></td>
                      <td><span className="badge badge-green">{b.status}</span></td>
                      <td><button className="btn btn-ghost btn-sm" onClick={() => { setSelected(b); setTab("view"); }}>View</button></td>
                    </tr>
                  );
                })}
                {filtered.length===0 && (
                  <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">🧾</div><div>No invoices found</div></div></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── New Invoice ──────────────────────────────────── */}
      {tab === "new" && (
        <div className="card">
          <div className="card-header"><div className="card-title">📝 Create New Invoice</div></div>

          <div className="grid-2 mb-4">
            <div>
              <div className="input-group">
                <label className="input-label">Customer Name *</label>
                <input className="input" placeholder="Customer name" value={form.customerName}
                  list="customer-names"
                  onChange={e => {
                    const v = e.target.value;
                    const c = customers.find(cu => cu.name === v);
                    setForm({ ...form, customerName: v, phone: c?.phone || form.phone });
                  }}/>
                <datalist id="customer-names">
                  {customers.map(c => <option key={c.id} value={c.name}/>)}
                </datalist>
              </div>
              <div className="input-group">
                <label className="input-label">Phone</label>
                <input className="input" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}/>
              </div>
            </div>
            <div>
              <div className="input-group">
                <label className="input-label">Invoice Date</label>
                <input className="input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}/>
              </div>
              <div className="input-group">
                <label className="input-label">Payment Mode</label>
                <select className="input" value={form.paymentMode} onChange={e => setForm({ ...form, paymentMode: e.target.value })}>
                  <option>UPI</option><option>Cash</option><option>Card</option><option>Net Banking</option>
                </select>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <div style={{ marginBottom:16 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <label className="input-label" style={{ margin:0 }}>Products *</label>
              <button className="btn btn-ghost btn-sm" onClick={addItem}>➕ Add Row</button>
            </div>
            {form.items.map((item, i) => (
              <div key={i} style={{ display:"grid", gridTemplateColumns:"2fr 80px 100px 80px auto", gap:8, marginBottom:8, alignItems:"center" }}>
                <select className="input" value={item.product} onChange={e => updateItem(i,"product",e.target.value)}>
                  <option value="">— Select product —</option>
                  {products.map(p => <option key={p.id} value={p.name}>{p.name} (₹{p.price})</option>)}
                </select>
                <input className="input" type="number" placeholder="Qty" min={1} value={item.qty}   onChange={e => updateItem(i,"qty",+e.target.value)}/>
                <input className="input" type="number" placeholder="Price" min={0} value={item.price} onChange={e => updateItem(i,"price",+e.target.value)}/>
                <div className="input" style={{ cursor:"default", display:"flex", alignItems:"center" }}>
                  <span style={{ fontSize:11, color:"var(--text3)" }}>GST {item.gst}%</span>
                </div>
                {form.items.length > 1 && (
                  <button className="btn btn-danger btn-sm btn-icon" onClick={() => removeItem(i)}>✕</button>
                )}
              </div>
            ))}
          </div>

          <div className="grid-2">
            <div className="input-group">
              <label className="input-label">Discount %</label>
              <input className="input" type="number" min={0} max={100} value={form.discount}
                onChange={e => setForm({ ...form, discount: +e.target.value })}/>
            </div>
            <div style={{ background:"var(--bg3)", borderRadius:"var(--radius)", padding:16 }}>
              {[
                ["Subtotal", fmt(totals.subtotal)],
                ["GST",      fmt(totals.gstAmt)],
                [`Discount (${form.discount}%)`, `-${fmt(totals.discAmt)}`],
              ].map(([l,v]) => (
                <div key={l} style={{ display:"flex", justifyContent:"space-between", marginBottom:8, fontSize:13 }}>
                  <span style={{ color:"var(--text3)" }}>{l}</span><span>{v}</span>
                </div>
              ))}
              <hr className="divider" style={{ margin:"8px 0" }}/>
              <div style={{ display:"flex", justifyContent:"space-between", fontWeight:800, fontSize:16 }}>
                <span>Total</span>
                <span style={{ color:"var(--green)" }}>{fmt(totals.total)}</span>
              </div>
            </div>
          </div>

          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:16 }}>
            <button className="btn btn-ghost" onClick={() => setTab("list")}>Cancel</button>
            <button className="btn btn-primary btn-lg" onClick={saveBill}>💾 Save Invoice</button>
          </div>
        </div>
      )}

      {/* ── Invoice Preview ──────────────────────────────── */}
      {tab === "view" && selected && (() => {
        const t = calcBillTotal(selected.items, selected.discount);
        return (
          <div>
            <div style={{ display:"flex", gap:10, marginBottom:16 }}>
              <button className="btn btn-ghost" onClick={() => setTab("list")}>← Back</button>
              <button className="btn btn-primary" onClick={() => window.print()}>🖨️ Print / Save PDF</button>
            </div>
            <div className="invoice-preview">
              {/* Invoice Header */}
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:32 }}>
                <div>
                  <div style={{ fontSize:30, fontWeight:900, color:"#111", letterSpacing:-1 }}>INVOICE</div>
                  <div style={{ fontFamily:"monospace", fontSize:14, color:"#555", marginTop:4 }}>{selected.id}</div>
                  <div style={{ fontSize:12, color:"#777", marginTop:2 }}>Date: {selected.date}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:20, fontWeight:800, color:"#6c63ff" }}>🏪 Style Hub Store</div>
                  <div style={{ fontSize:12, color:"#555", marginTop:4 }}>MG Road, Pune – 411001</div>
                  <div style={{ fontSize:12, color:"#555" }}>GSTIN: 27AABCU9603R1ZX</div>
                  <div style={{ fontSize:12, color:"#555" }}>+91 98765 00000</div>
                </div>
              </div>

              {/* Bill To */}
              <div style={{ background:"#f8f8f8", borderRadius:8, padding:"14px 16px", marginBottom:24 }}>
                <div style={{ fontSize:10, color:"#999", fontWeight:700, marginBottom:4, letterSpacing:1 }}>BILL TO</div>
                <div style={{ fontSize:16, fontWeight:700, color:"#111" }}>{selected.customerName}</div>
                <div style={{ fontSize:13, color:"#555" }}>{selected.phone}</div>
              </div>

              {/* Line Items */}
              <table style={{ width:"100%", borderCollapse:"collapse", marginBottom:24 }}>
                <thead>
                  <tr style={{ background:"#6c63ff", color:"white" }}>
                    {["#","Product","Qty","Unit Price","GST","Amount"].map(h => (
                      <th key={h} style={{ padding:"10px 12px", textAlign:"left", fontSize:12, fontWeight:700 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {selected.items.map((item, i) => {
                    const base   = item.price * item.qty;
                    const gstAmt = base * (item.gst / 100);
                    return (
                      <tr key={i} style={{ borderBottom:"1px solid #eee" }}>
                        <td style={{ padding:"10px 12px", fontSize:12, color:"#777" }}>{i+1}</td>
                        <td style={{ padding:"10px 12px", fontSize:13, fontWeight:600 }}>{item.product}</td>
                        <td style={{ padding:"10px 12px", fontSize:13 }}>{item.qty}</td>
                        <td style={{ padding:"10px 12px", fontSize:13 }}>₹{item.price.toLocaleString("en-IN")}</td>
                        <td style={{ padding:"10px 12px", fontSize:12, color:"#555" }}>{item.gst}% (₹{gstAmt.toFixed(0)})</td>
                        <td style={{ padding:"10px 12px", fontSize:13, fontWeight:700 }}>₹{(base + gstAmt).toFixed(0)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Totals */}
              <div style={{ display:"flex", justifyContent:"flex-end" }}>
                <div style={{ width:260 }}>
                  {[
                    ["Subtotal",                       `₹${t.subtotal.toFixed(0)}`           ],
                    ["GST",                            `₹${t.gstAmt.toFixed(0)}`             ],
                    [`Discount (${selected.discount}%)`,`-₹${t.discAmt.toFixed(0)}`          ],
                  ].map(([l,v]) => (
                    <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"5px 0", fontSize:13, color:"#555" }}>
                      <span>{l}</span><span>{v}</span>
                    </div>
                  ))}
                  <div style={{
                    display:"flex", justifyContent:"space-between",
                    padding:"10px 14px", background:"#6c63ff", color:"white",
                    borderRadius:8, marginTop:8, fontWeight:800, fontSize:16,
                  }}>
                    <span>TOTAL</span>
                    <span>₹{t.total.toFixed(0)}</span>
                  </div>
                  <div style={{ textAlign:"center", marginTop:10, fontSize:11, color:"#999" }}>
                    Payment: {selected.paymentMode}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div style={{ marginTop:32, paddingTop:20, borderTop:"1px solid #eee", textAlign:"center", fontSize:11, color:"#aaa" }}>
                Thank you for shopping at Style Hub Store! · 7-day exchange policy · support@stylehub.in
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
