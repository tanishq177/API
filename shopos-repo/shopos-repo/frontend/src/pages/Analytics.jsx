import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { fmt, calcBillTotal } from "../utils/helpers";
import { MONTHLY_SALES, PIE_COLORS } from "../data/seedData";

export default function Analytics({ bills, customers, products }) {
  const totalRev  = bills.reduce((s,b) => s + calcBillTotal(b.items, b.discount).total, 0);
  const avgOrder  = bills.length ? totalRev / bills.length : 0;

  const tooltipStyle = {
    background:"var(--bg3)", border:"1px solid var(--border)",
    borderRadius:8, fontSize:12, color:"var(--text)",
  };

  const paymentData = [
    { name:"UPI",  value:48 },
    { name:"Card", value:28 },
    { name:"Cash", value:24 },
  ];

  return (
    <div>
      {/* KPIs */}
      <div className="stats-grid mb-6">
        {[
          { color:"purple", icon:"💰", value: fmt(totalRev),   label:"Total Revenue",       change:"↑ 18%", dir:"up"   },
          { color:"green",  icon:"🛒", value: fmt(avgOrder),   label:"Avg Order Value",     change:"↑ 5%",  dir:"up"   },
          { color:"orange", icon:"📊", value: "68%",           label:"Conversion Rate",     change:"↑ 3%",  dir:"up"   },
          { color:"cyan",   icon:"🔄", value: "4.2%",          label:"Return Rate",         change:"↓ 1.1%",dir:"down" },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className={`stat-change ${s.dir}`}>{s.change} this month</div>
          </div>
        ))}
      </div>

      {/* Revenue + Profit Trend */}
      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">📈 Revenue & Profit Trend</div>
              <div className="card-sub">Last 6 months</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={MONTHLY_SALES}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="month" stroke="var(--text3)" tick={{ fontSize:11 }}/>
              <YAxis stroke="var(--text3)" tick={{ fontSize:11 }} tickFormatter={v => `₹${v/1000}k`}/>
              <Tooltip formatter={v => fmt(v)} contentStyle={tooltipStyle}/>
              <Line type="monotone" dataKey="revenue" stroke="#6c63ff" strokeWidth={2} dot={{ fill:"#6c63ff" }}/>
              <Line type="monotone" dataKey="profit"  stroke="#22d3a0" strokeWidth={2} dot={{ fill:"#22d3a0" }}/>
            </LineChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", gap:20, justifyContent:"center", marginTop:8 }}>
            {[["Revenue","#6c63ff"],["Profit","#22d3a0"]].map(([l,c]) => (
              <div key={l} style={{ display:"flex", alignItems:"center", gap:6, fontSize:12 }}>
                <div style={{ width:16, height:3, background:c, borderRadius:2 }}/>
                <span style={{ color:"var(--text3)" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Best Sellers */}
        <div className="card">
          <div className="card-header"><div className="card-title">📦 Best Selling Products</div></div>
          {products.slice(0,5).map((p,i) => {
            const estimated = p.price * (20 - i * 3);
            const pct = 100 - i * 15;
            return (
              <div key={p.id} style={{ marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:13, fontWeight:600 }}>{p.emoji} {p.name}</span>
                  <span style={{ fontSize:12, color:"var(--accent2)", fontWeight:700 }}>{fmt(estimated)}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width:`${pct}%` }}/>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Orders Bar + Payment Pie + Customer Segments */}
      <div className="grid-2 mb-4">
        <div className="card">
          <div className="card-header"><div className="card-title">💳 Payment Methods</div></div>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={paymentData} cx="50%" cy="50%" outerRadius={85} dataKey="value"
                label={({ name, value }) => `${name} ${value}%`} labelLine={false}>
                {paymentData.map((_,i) => <Cell key={i} fill={PIE_COLORS[i]}/>)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">👥 Customer Segments</div></div>
          {[
            { label:"VIP Customers",count:2, pct:40, color:"var(--accent)"  },
            { label:"Regular",      count:2, pct:40, color:"var(--cyan)"    },
            { label:"New",          count:1, pct:20, color:"var(--green)"   },
          ].map(s => (
            <div key={s.label} style={{ marginBottom:18 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <span style={{ fontSize:13, fontWeight:600 }}>{s.label}</span>
                <span style={{ fontSize:12, color:"var(--text3)" }}>{s.count} ({s.pct}%)</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width:`${s.pct}%`, background: s.color }}/>
              </div>
            </div>
          ))}
          <div style={{ marginTop:20, padding:14, background:"var(--bg3)", borderRadius:8 }}>
            <div style={{ fontSize:11, color:"var(--text3)", marginBottom:4 }}>Avg Customer Lifetime Value</div>
            <div style={{ fontSize:24, fontWeight:800, color:"var(--green)" }}>
              {fmt(Math.round(customers.reduce((s,c) => s + c.totalSpent, 0) / customers.length))}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Orders Bar */}
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">📦 Monthly Orders</div><div className="card-sub">Order volume trend</div></div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={MONTHLY_SALES}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
            <XAxis dataKey="month" stroke="var(--text3)" tick={{ fontSize:11 }}/>
            <YAxis stroke="var(--text3)" tick={{ fontSize:11 }}/>
            <Tooltip contentStyle={tooltipStyle}/>
            <Bar dataKey="orders" fill="var(--cyan)" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
