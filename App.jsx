import { useState } from "react";
import LoginPage  from "./pages/LoginPage";
import Dashboard  from "./pages/Dashboard";
import WhatsApp   from "./pages/WhatsApp";
import Customers  from "./pages/Customers";
import Billing    from "./pages/Billing";
import Inventory  from "./pages/Inventory";
import Analytics  from "./pages/Analytics";
import Settings   from "./pages/Settings";
import { SEED_PRODUCTS, SEED_CUSTOMERS, SEED_BILLS, SEED_CHATS } from "./data/seedData";

// ── Navigation config ──────────────────────────────────────────────────────
const NAV = [
  { section:"Overview",  items:[
    { id:"dashboard", icon:"🏠", label:"Dashboard" },
    { id:"analytics", icon:"📊", label:"Analytics" },
  ]},
  { section:"Commerce",  items:[
    { id:"inventory", icon:"📦", label:"Inventory" },
    { id:"billing",   icon:"🧾", label:"Billing"   },
  ]},
  { section:"Customers", items:[
    { id:"whatsapp",  icon:"💬", label:"WhatsApp AI"},
    { id:"customers", icon:"👥", label:"CRM"        },
  ]},
  { section:"System",    items:[
    { id:"settings",  icon:"⚙️", label:"Settings"  },
  ]},
];

const PAGE_META = {
  dashboard: ["🏠 Dashboard",   "Welcome back! Here's your shop overview."],
  analytics: ["📊 Analytics",   "Detailed insights into your business performance."],
  inventory: ["📦 Inventory",   "Manage your product catalogue and stock levels."],
  billing:   ["🧾 Billing",     "Create invoices and manage payment records."],
  whatsapp:  ["💬 WhatsApp AI", "AI-powered customer support — live and automated."],
  customers: ["👥 CRM",         "Manage customer relationships and purchase history."],
  settings:  ["⚙️ Settings",   "Configure your shop, APIs and account."],
};

export default function App() {
  // ── Auth ────────────────────────────────────────────────────────────────
  const [user, setUser] = useState(() => {
    // Auto-login from saved token (backend sets this)
    const token = localStorage.getItem("shopos_token");
    return token ? { name:"Arjun Mehta", role:"Shop Owner", shop:"Style Hub Store" } : null;
  });

  // ── App State ────────────────────────────────────────────────────────────
  const [page,      setPage]      = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [products,  setProducts]  = useState(SEED_PRODUCTS);
  const [customers, setCustomers] = useState(SEED_CUSTOMERS);
  const [bills,     setBills]     = useState(SEED_BILLS);
  const [chats,     setChats]     = useState(SEED_CHATS);

  const unread      = chats.reduce((s,c) => s + (c.unread || 0), 0);
  const [title, subtitle] = PAGE_META[page] || ["",""];

  // ── Login Gate ──────────────────────────────────────────────────────────
  if (!user) return <LoginPage onLogin={setUser}/>;

  // ── Main App ─────────────────────────────────────────────────────────────
  return (
    <div className="app">
      {/* ── Sidebar ─────────────────────────────────────── */}
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="sidebar-logo" style={{ cursor:"pointer" }} onClick={() => setCollapsed(c => !c)}>
          <div className="logo-icon">🏪</div>
          {!collapsed && (
            <div>
              <div className="logo-text">ShopOS</div>
              <div className="logo-sub">v2.0 Pro</div>
            </div>
          )}
        </div>

        <nav className="nav">
          {NAV.map(section => (
            <div className="nav-section" key={section.section}>
              {!collapsed && <div className="nav-label">{section.section}</div>}
              {section.items.map(item => (
                <div
                  key={item.id}
                  className={`nav-item ${page === item.id ? "active" : ""}`}
                  onClick={() => setPage(item.id)}
                  title={collapsed ? item.label : ""}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {!collapsed && <span className="nav-text">{item.label}</span>}
                  {!collapsed && item.id === "whatsapp" && unread > 0 && (
                    <span className="nav-badge">{unread}</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-card" onClick={() => setPage("settings")}>
            <div className="user-avatar">
              {user.name.split(" ").map(w => w[0]).join("").slice(0,2)}
            </div>
            {!collapsed && (
              <div>
                <div className="user-name">{user.name}</div>
                <div className="user-role">{user.role}</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ── Main Content ────────────────────────────────── */}
      <div className="main">
        {/* Topbar */}
        <header className="topbar">
          <div style={{ flex:1 }}>
            <div className="topbar-title">{title}</div>
            <div className="topbar-subtitle">{subtitle}</div>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:12, fontWeight:600 }}>
                {new Date().toLocaleDateString("en-IN", { weekday:"short", day:"numeric", month:"short" })}
              </div>
              <div style={{ fontSize:10, color:"var(--text3)" }}>{user.shop}</div>
            </div>

            {unread > 0 && (
              <div style={{ position:"relative", cursor:"pointer" }} onClick={() => setPage("whatsapp")}>
                <button className="btn btn-ghost btn-icon">💬</button>
                <span style={{
                  position:"absolute", top:-4, right:-4, background:"var(--red)", color:"white",
                  borderRadius:"50%", width:16, height:16, fontSize:10,
                  display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700,
                }}>{unread}</span>
              </div>
            )}

            <button
              className="btn btn-danger btn-sm"
              onClick={() => { localStorage.removeItem("shopos_token"); setUser(null); }}
            >🚪 Logout</button>
          </div>
        </header>

        {/* Page Content */}
        <main className="content">
          {page === "dashboard" && <Dashboard bills={bills} customers={customers} products={products}/>}
          {page === "analytics" && <Analytics bills={bills} customers={customers} products={products}/>}
          {page === "whatsapp"  && <WhatsApp  chats={chats} setChats={setChats} products={products}/>}
          {page === "customers" && <Customers customers={customers} setCustomers={setCustomers} bills={bills}/>}
          {page === "billing"   && <Billing   bills={bills} setBills={setBills} customers={customers} setCustomers={setCustomers} products={products}/>}
          {page === "inventory" && <Inventory products={products} setProducts={setProducts}/>}
          {page === "settings"  && <Settings  user={user} setUser={setUser}/>}
        </main>
      </div>
    </div>
  );
}
