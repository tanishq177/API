import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { fmt, avatarColor, initials } from "../utils/helpers";
import { MONTHLY_SALES, DAILY_SALES, CATEGORY_DATA, PIE_COLORS } from "../data/seedData";
import { calcBillTotal } from "../utils/helpers";

export default function Dashboard({ bills, customers, products }) {
  const totalRevenue = bills.reduce((s, b) => s + calcBillTotal(b.items, b.discount).total, 0);
  const lowStock     = products.filter(p => p.stock < p.minStock);
  const todayRev     = 14650;

  const tooltipStyle = {
    background: "var(--bg3)", border: "1px solid var(--border)",
    borderRadius: 8, fontSize: 12, color: "var(--text)",
  };

  return (
    <div>
      {/* KPI Cards */}
      <div className="stats-grid">
        {[
          { color:"purple", icon:"💰", value: fmt(totalRevenue), label:"Total Revenue",    change:"↑ 18.2% vs last month", dir:"up"  },
          { color:"green",  icon:"📦", value: bills.length + 48, label:"Total Orders",     change:"↑ 12 new this week",    dir:"up"  },
          { color:"orange", icon:"👥", value: customers.length,  label:"Customers",        change:"↑ 3 new this week",     dir:"up"  },
          { color:"cyan",   icon:"📈", value: fmt(todayRev),     label:"Today's Sales",    change:"↑ 8% vs yesterday",     dir:"up"  },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className={`stat-change ${s.dir}`}>{s.change}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">📊 Monthly Revenue</div>
              <div className="card-sub">Last 6 months trend</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MONTHLY_SALES}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6c63ff" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#6c63ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="month" stroke="var(--text3)" tick={{ fontSize:11 }}/>
              <YAxis stroke="var(--text3)" tick={{ fontSize:11 }} tickFormatter={v => `₹${v/1000}k`}/>
              <Tooltip formatter={v => fmt(v)} contentStyle={tooltipStyle}/>
              <Area type="monotone" dataKey="revenue" stroke="#6c63ff" strokeWidth={2} fill="url(#revGrad)"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">📅 This Week</div>
              <div className="card-sub">Daily sales breakdown</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={DAILY_SALES}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="day" stroke="var(--text3)" tick={{ fontSize:11 }}/>
              <YAxis stroke="var(--text3)" tick={{ fontSize:11 }} tickFormatter={v => `₹${v/1000}k`}/>
              <Tooltip formatter={v => fmt(v)} contentStyle={tooltipStyle}/>
              <Bar dataKey="revenue" fill="var(--green)" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Customers + Category Pie */}
      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header"><div className="card-title">🏆 Top Customers</div></div>
          {[...customers].sort((a,b) => b.totalSpent - a.totalSpent).slice(0,5).map((c,i) => (
            <div key={c.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:"1px solid var(--border)" }}>
              <div style={{
                width:24, height:24, borderRadius:"50%", flexShrink:0, color:"var(--bg)",
                background: i===0?"var(--yellow)":i===1?"var(--text2)":"var(--orange)",
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700,
              }}>#{i+1}</div>
              <div className="chat-avatar" style={{ background:avatarColor(c.name), width:34, height:34, fontSize:12, flexShrink:0 }}>
                {initials(c.name)}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600 }}>{c.name}</div>
                <div style={{ fontSize:11, color:"var(--text3)" }}>{c.orders} orders</div>
              </div>
              <div style={{ fontWeight:700, color:"var(--green)" }}>{fmt(c.totalSpent)}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">🛍️ Sales by Category</div></div>
          <ResponsiveContainer width="100%" height={190}>
            <PieChart>
              <Pie data={CATEGORY_DATA} cx="50%" cy="50%" outerRadius={78} dataKey="value"
                label={({ name, value }) => `${name} ${value}%`} labelLine={false}>
                {CATEGORY_DATA.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]}/>)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", gap:16, justifyContent:"center", marginTop:6 }}>
            {CATEGORY_DATA.map((d,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:6, fontSize:11 }}>
                <div style={{ width:10, height:10, borderRadius:2, background:PIE_COLORS[i] }}/>
                <span style={{ color:"var(--text3)" }}>{d.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="card" style={{ borderColor:"var(--red)" }}>
          <div className="card-header">
            <div className="card-title" style={{ color:"var(--red)" }}>⚠️ Low Stock Alert ({lowStock.length} items)</div>
          </div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {lowStock.map(p => (
              <span key={p.id} className="badge badge-red">{p.emoji} {p.name} — {p.stock} left</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
