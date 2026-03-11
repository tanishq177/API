import { useState } from "react";
import { fmt } from "../utils/helpers";
import Notification from "../components/Notification";

export default function Inventory({ products, setProducts }) {
  const [viewMode, setViewMode] = useState("grid");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [search,   setSearch]   = useState("");
  const [catFilter,setCatFilter]= useState("All");
  const [notify,   setNotify]   = useState(null);
  const [form, setForm] = useState({
    name:"", category:"Clothing", price:"", stock:"", minStock:"",
    gst:12, sku:"", emoji:"📦",
  });

  const categories = ["All", ...new Set(products.map(p => p.category))];

  const filtered = products.filter(p => {
    const matchS = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.includes(search);
    const matchC = catFilter === "All" || p.category === catFilter;
    return matchS && matchC;
  });

  const openAdd = () => {
    setEditItem(null);
    setForm({ name:"", category:"Clothing", price:"", stock:"", minStock:"", gst:12, sku:"", emoji:"📦" });
    setShowForm(true);
  };
  const openEdit = (p) => {
    setEditItem(p);
    setForm({ name:p.name, category:p.category, price:p.price, stock:p.stock, minStock:p.minStock, gst:p.gst, sku:p.sku, emoji:p.emoji });
    setShowForm(true);
  };

  const saveProduct = () => {
    if (!form.name.trim() || !form.price) {
      setNotify({ msg:"Product name and price are required.", type:"error" }); return;
    }
    const parsed = { ...form, price:+form.price, stock:+form.stock, minStock:+form.minStock, gst:+form.gst };
    if (editItem) {
      setProducts(products.map(p => p.id === editItem.id ? { ...p, ...parsed } : p));
      setNotify({ msg:"Product updated!", type:"success" });
    } else {
      setProducts([...products, { id: Date.now(), ...parsed }]);
      setNotify({ msg:"Product added!", type:"success" });
    }
    setShowForm(false);
  };

  const deleteProduct = (id) => {
    if (!confirm("Delete this product?")) return;
    setProducts(products.filter(p => p.id !== id));
    setNotify({ msg:"Product removed.", type:"info" });
  };

  const stockColor = (p) =>
    p.stock < p.minStock      ? "var(--red)"    :
    p.stock < p.minStock * 2  ? "var(--yellow)" : "var(--green)";
  const stockPct   = (p) => Math.min(100, (p.stock / (p.minStock * 3)) * 100);

  return (
    <div>
      {notify && <Notification {...notify} onClose={() => setNotify(null)}/>}

      {/* Toolbar */}
      <div className="flex-between mb-4" style={{ flexWrap:"wrap", gap:10 }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          <div className="search-bar" style={{ maxWidth:280 }}>
            <span style={{ color:"var(--text3)" }}>🔍</span>
            <input placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
          {categories.map(c => (
            <button key={c} className={`pill ${catFilter===c?"active":""}`} onClick={() => setCatFilter(c)}>{c}</button>
          ))}
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setViewMode(v => v==="grid"?"table":"grid")}>
            {viewMode==="grid" ? "📋 Table" : "🔲 Grid"}
          </button>
          <button className="btn btn-primary" onClick={openAdd}>➕ Add Product</button>
        </div>
      </div>

      {/* ── Grid View ──────────────────────────────────────── */}
      {viewMode === "grid" ? (
        <div className="product-grid">
          {filtered.map(p => (
            <div key={p.id} className="product-card">
              <div className="product-img">{p.emoji}</div>
              <div className="product-info">
                <div className="product-name">{p.name}</div>
                <div style={{ fontSize:11, color:"var(--text3)", marginBottom:6 }}>{p.sku} · {p.category}</div>
                <div className="product-price">{fmt(p.price)}</div>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"var(--text3)", marginBottom:4 }}>
                  <span>Stock: <b style={{ color: stockColor(p) }}>{p.stock}</b></span>
                  <span>Min: {p.minStock}</span>
                  <span>GST: {p.gst}%</span>
                </div>
                <div className="stock-bar">
                  <div className="stock-fill" style={{ width:`${stockPct(p)}%`, background: stockColor(p) }}/>
                </div>
                {p.stock < p.minStock && (
                  <div className="badge badge-red" style={{ marginTop:8, fontSize:10 }}>⚠️ Low Stock</div>
                )}
                <div style={{ display:"flex", gap:6, marginTop:12 }}>
                  <button className="btn btn-ghost btn-sm" style={{ flex:1 }} onClick={() => openEdit(p)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}>🗑️</button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="empty-state" style={{ gridColumn:"1/-1" }}>
              <div className="empty-icon">📦</div><div>No products found</div>
            </div>
          )}
        </div>
      ) : (
        /* ── Table View ──────────────────────────────────── */
        <div className="card" style={{ padding:0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>GST</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                        <span style={{ fontSize:24 }}>{p.emoji}</span>
                        <span style={{ fontWeight:600, fontSize:13 }}>{p.name}</span>
                      </div>
                    </td>
                    <td><span style={{ fontFamily:"var(--mono)", fontSize:11, color:"var(--text3)" }}>{p.sku}</span></td>
                    <td><span className="badge badge-cyan">{p.category}</span></td>
                    <td style={{ fontWeight:700, color:"var(--accent2)" }}>{fmt(p.price)}</td>
                    <td>
                      <span style={{ color: stockColor(p), fontWeight:700 }}>{p.stock}</span>
                      <span style={{ color:"var(--text3)", fontSize:11 }}> / {p.minStock} min</span>
                    </td>
                    <td>{p.gst}%</td>
                    <td>
                      {p.stock < p.minStock
                        ? <span className="badge badge-red">Low Stock</span>
                        : <span className="badge badge-green">In Stock</span>}
                    </td>
                    <td>
                      <div style={{ display:"flex", gap:6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteProduct(p.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length===0 && (
                  <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">📦</div><div>No products found</div></div></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Add / Edit Modal ─────────────────────────────── */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editItem ? "✏️ Edit Product" : "➕ Add Product"}</div>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="grid-2">
              {[
                { label:"Product Name *", key:"name",     ph:"Running Shoes Pro", type:"text"   },
                { label:"Emoji Icon",     key:"emoji",    ph:"👟",                type:"text"   },
                { label:"SKU Code",       key:"sku",      ph:"SH001",             type:"text"   },
                { label:"Selling Price ₹ *", key:"price", ph:"1799",             type:"number" },
                { label:"Current Stock",  key:"stock",    ph:"50",                type:"number" },
                { label:"Min Stock Alert",key:"minStock", ph:"10",                type:"number" },
              ].map(f => (
                <div className="input-group" key={f.key}>
                  <label className="input-label">{f.label}</label>
                  <input className="input" type={f.type} placeholder={f.ph}
                    value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}/>
                </div>
              ))}
              <div className="input-group">
                <label className="input-label">Category</label>
                <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option>Clothing</option><option>Footwear</option><option>Accessories</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">GST Rate</label>
                <select className="input" value={form.gst} onChange={e => setForm({ ...form, gst: e.target.value })}>
                  <option value={0}>0%</option><option value={5}>5%</option>
                  <option value={12}>12%</option><option value={18}>18%</option><option value={28}>28%</option>
                </select>
              </div>
            </div>
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveProduct}>
                {editItem ? "Save Changes" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
