import { useState, useEffect, useRef } from "react";

// ── Mock Data ────────────────────────────────────────────────────────────────
const SUPPLIERS = [
  { id: 1, name: "Mehta Traders", category: "Grains & Pulses", syncType: "API", lastSynced: "2 min ago", status: "live" },
  { id: 2, name: "Sharma Wholesale", category: "Dairy & Beverages", syncType: "CSV", lastSynced: "18 min ago", status: "live" },
  { id: 3, name: "Krishna Distributors", category: "Packaged Foods", syncType: "Manual", lastSynced: "2 hrs ago", status: "stale" },
  { id: 4, name: "Patel Cold Storage", category: "Frozen & Fresh", syncType: "API", lastSynced: "5 min ago", status: "live" },
];

const INITIAL_SKUS = [
  { id: 1, supplierId: 1, name: "Basmati Rice 5kg", unit: "bags", qty: 420, threshold: 100, status: "in", price: 285, category: "Grains" },
  { id: 2, supplierId: 1, name: "Toor Dal 1kg", unit: "pkts", qty: 68, threshold: 80, status: "low", price: 145, category: "Pulses" },
  { id: 3, supplierId: 1, name: "Wheat Flour 10kg", unit: "bags", qty: 0, threshold: 50, status: "out", price: 340, category: "Grains" },
  { id: 4, supplierId: 2, name: "Full Cream Milk 1L", unit: "ltrs", qty: 230, threshold: 60, status: "in", price: 62, category: "Dairy" },
  { id: 5, supplierId: 2, name: "Butter 500g", unit: "pkts", qty: 42, threshold: 50, status: "low", price: 265, category: "Dairy" },
  { id: 6, supplierId: 2, name: "Mango Juice 1L", unit: "btls", qty: 180, threshold: 40, status: "in", price: 88, category: "Beverage" },
  { id: 7, supplierId: 3, name: "Maggi Noodles 12pk", unit: "cases", qty: 0, threshold: 20, status: "out", price: 192, category: "Packaged" },
  { id: 8, supplierId: 3, name: "Biscuits Assorted 1kg", unit: "boxes", qty: 95, threshold: 30, status: "in", price: 210, category: "Packaged" },
  { id: 9, supplierId: 4, name: "Frozen Peas 500g", unit: "pkts", qty: 55, threshold: 40, status: "in", price: 75, category: "Frozen" },
  { id: 10, supplierId: 4, name: "Ice Cream 2L", unit: "tubs", qty: 12, threshold: 20, status: "low", price: 320, category: "Frozen" },
];

const ALERTS = [
  { id: 1, skuId: 2, msg: "Toor Dal 1kg is below threshold (68/80)", time: "3 min ago", type: "low" },
  { id: 2, skuId: 3, msg: "Wheat Flour 10kg is out of stock", time: "1 hr ago", type: "out" },
  { id: 3, skuId: 7, msg: "Maggi Noodles 12pk is out of stock", time: "2 hrs ago", type: "out" },
  { id: 4, skuId: 5, msg: "Butter 500g approaching threshold (42/50)", time: "18 min ago", type: "low" },
  { id: 5, skuId: 10, msg: "Ice Cream 2L below threshold (12/20)", time: "5 min ago", type: "low" },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
const statusConfig = {
  in:  { label: "In Stock",  bg: "#0d2b1e", text: "#34d399", dot: "#34d399", bar: "#34d399" },
  low: { label: "Low Stock", bg: "#2b1f00", text: "#fbbf24", dot: "#fbbf24", bar: "#fbbf24" },
  out: { label: "Out of Stock", bg: "#2b0d0d", text: "#f87171", dot: "#f87171", bar: "#f87171" },
};

function pct(qty, threshold) {
  if (qty === 0) return 0;
  const max = threshold * 4;
  return Math.min(100, Math.round((qty / max) * 100));
}

// ── Icons (inline SVG) ───────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    box:      <><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></>,
    bell:     <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></>,
    truck:    <><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><polyline points="9 11 1 11 1 17"/><rect x="9" y="11" width="14" height="10" rx="1"/><circle cx="17" cy="21" r="1"/><circle cx="5" cy="21" r="1"/></>,
    grid:     <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
    refresh:  <><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></>,
    search:   <><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></>,
    filter:   <><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></>,
    zap:      <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></>,
    trending: <><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>,
    plus:     <><path d="M5 12h14"/><path d="M12 5v14"/></>,
    x:        <><path d="M18 6 6 18"/><path d="m6 6 12 12"/></>,
    check:    <><path d="M20 6 9 17l-5-5"/></>,
    shop:     <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    eye:      <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
    cart:     <><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
};

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, accent, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), delay); }, []);
  return (
    <div style={{
      background: "#111827", border: "1px solid #1f2937", borderRadius: 12,
      padding: "20px 22px", display: "flex", flexDirection: "column", gap: 12,
      opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)",
      transition: "all 0.5s cubic-bezier(0.34,1.1,0.64,1)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, color: "#6b7280", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "monospace" }}>{label}</span>
        <div style={{ background: accent + "22", borderRadius: 8, padding: "6px 8px", display: "flex" }}>
          <Icon name={icon} size={15} color={accent} />
        </div>
      </div>
      <div>
        <div style={{ fontSize: 32, fontWeight: 800, color: "#f9fafb", lineHeight: 1, fontFamily: "'Syne', sans-serif" }}>{value}</div>
        <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>{sub}</div>
      </div>
    </div>
  );
}

// ── SKU Row ───────────────────────────────────────────────────────────────────
function SkuRow({ sku, supplier, onOrder, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const cfg = statusConfig[sku.status];
  useEffect(() => { setTimeout(() => setVisible(true), delay); }, []);

  const handleOrder = () => {
    setOrdering(true);
    setTimeout(() => { setOrdering(false); onOrder(sku); }, 1200);
  };

  return (
    <div style={{
      display: "grid", gridTemplateColumns: "2fr 1fr 1fr 120px 90px",
      alignItems: "center", gap: 16, padding: "14px 20px",
      borderBottom: "1px solid #1f2937",
      opacity: visible ? 1 : 0, transform: visible ? "translateX(0)" : "translateX(-12px)",
      transition: `all 0.4s ease ${delay}ms`,
      cursor: "default",
    }}
      onMouseEnter={e => e.currentTarget.style.background = "#161d2b"}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
    >
      {/* Name */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#f3f4f6" }}>{sku.name}</div>
        <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{supplier?.name} · {sku.category}</div>
      </div>

      {/* Qty */}
      <div>
        <div style={{ fontSize: 14, fontWeight: 700, color: cfg.text }}>{sku.qty} <span style={{ fontSize: 10, color: "#6b7280", fontWeight: 400 }}>{sku.unit}</span></div>
        <div style={{ fontSize: 10, color: "#4b5563", marginTop: 2 }}>min {sku.threshold}</div>
      </div>

      {/* Bar */}
      <div>
        <div style={{ background: "#1f2937", borderRadius: 4, height: 6, overflow: "hidden" }}>
          <div style={{
            height: "100%", width: pct(sku.qty, sku.threshold) + "%",
            background: cfg.bar, borderRadius: 4,
            transition: "width 0.8s ease",
          }} />
        </div>
        <div style={{ fontSize: 10, color: "#4b5563", marginTop: 4 }}>₹{sku.price}/unit</div>
      </div>

      {/* Status badge */}
      <div style={{
        background: cfg.bg, color: cfg.text, fontSize: 10, fontWeight: 600,
        padding: "4px 10px", borderRadius: 20, textAlign: "center",
        letterSpacing: "0.05em", fontFamily: "monospace",
        display: "flex", alignItems: "center", gap: 5, justifyContent: "center",
      }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.dot,
          boxShadow: sku.status === "in" ? `0 0 6px ${cfg.dot}` : "none",
          animation: sku.status === "in" ? "pulse 2s infinite" : "none",
        }} />
        {cfg.label}
      </div>

      {/* Order btn */}
      <button onClick={handleOrder} style={{
        background: ordering ? "#065f46" : sku.status === "out" ? "#7f1d1d" : "#1e3a5f",
        color: ordering ? "#34d399" : sku.status === "out" ? "#fca5a5" : "#60a5fa",
        border: "none", borderRadius: 8, padding: "7px 12px",
        fontSize: 11, fontWeight: 600, cursor: "pointer",
        display: "flex", alignItems: "center", gap: 5, justifyContent: "center",
        transition: "all 0.3s",
      }}>
        {ordering ? <><Icon name="check" size={12} color="#34d399" /> Ordered!</> : <><Icon name="cart" size={12} /> Reorder</>}
      </button>
    </div>
  );
}

// ── Alert Item ────────────────────────────────────────────────────────────────
function AlertItem({ alert, onDismiss }) {
  const cfg = alert.type === "out" ? statusConfig.out : statusConfig.low;
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: 10,
      padding: "11px 16px", borderBottom: "1px solid #1f2937",
    }}>
      <div style={{ marginTop: 2 }}>
        <Icon name="bell" size={13} color={cfg.text} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 12, color: "#d1d5db", lineHeight: 1.5 }}>{alert.msg}</div>
        <div style={{ fontSize: 10, color: "#4b5563", marginTop: 3 }}>{alert.time}</div>
      </div>
      <button onClick={() => onDismiss(alert.id)} style={{
        background: "none", border: "none", cursor: "pointer", color: "#374151", padding: 2,
      }}>
        <Icon name="x" size={13} color="#4b5563" />
      </button>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function StockSyncDashboard() {
  const [skus, setSkus] = useState(INITIAL_SKUS);
  const [alerts, setAlerts] = useState(ALERTS);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSupplier, setFilterSupplier] = useState("all");
  const [activeNav, setActiveNav] = useState("dashboard");
  const [showAlerts, setShowAlerts] = useState(false);
  const [liveUpdate, setLiveUpdate] = useState(null);
  const [orders, setOrders] = useState([]);
  const timerRef = useRef(null);

  // Simulate live WebSocket updates
  useEffect(() => {
    timerRef.current = setInterval(() => {
      const idx = Math.floor(Math.random() * skus.length);
      const delta = Math.floor(Math.random() * 30) - 10;
      setSkus(prev => {
        const updated = [...prev];
        const sku = { ...updated[idx] };
        sku.qty = Math.max(0, sku.qty + delta);
        sku.status = sku.qty === 0 ? "out" : sku.qty < sku.threshold ? "low" : "in";
        updated[idx] = sku;
        setLiveUpdate({ name: sku.name, delta, qty: sku.qty });
        return updated;
      });
    }, 5000);
    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (liveUpdate) {
      const t = setTimeout(() => setLiveUpdate(null), 3000);
      return () => clearTimeout(t);
    }
  }, [liveUpdate]);

  const filtered = skus.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || s.status === filterStatus;
    const matchSupplier = filterSupplier === "all" || s.supplierId === Number(filterSupplier);
    return matchSearch && matchStatus && matchSupplier;
  });

  const stats = {
    total: skus.length,
    inStock: skus.filter(s => s.status === "in").length,
    low: skus.filter(s => s.status === "low").length,
    out: skus.filter(s => s.status === "out").length,
  };

  const handleOrder = (sku) => {
    const supplier = SUPPLIERS.find(s => s.id === sku.supplierId);
    setOrders(prev => [{ id: Date.now(), sku: sku.name, supplier: supplier?.name, qty: sku.threshold * 2, time: "Just now" }, ...prev]);
  };

  const dismissAlert = (id) => setAlerts(prev => prev.filter(a => a.id !== id));

  const navItems = [
    { id: "dashboard", icon: "grid", label: "Dashboard" },
    { id: "suppliers", icon: "truck", label: "Suppliers" },
    { id: "orders", icon: "cart", label: "Orders" },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0d1117", color: "#f9fafb", fontFamily: "'DM Sans', sans-serif", overflow: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes slideIn { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0d1117; } ::-webkit-scrollbar-thumb { background: #374151; border-radius: 2px; }
        * { box-sizing: border-box; }
      `}</style>

      {/* ── Sidebar ── */}
      <div style={{ width: 220, background: "#111827", borderRight: "1px solid #1f2937", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid #1f2937" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ background: "linear-gradient(135deg,#34d399,#3b82f6)", borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="zap" size={16} color="#fff" />
            </div>
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: "#f9fafb" }}>StockSync</div>
              <div style={{ fontSize: 10, color: "#6b7280" }}>B2B Visibility</div>
            </div>
          </div>
        </div>

        {/* Shop info */}
        <div style={{ padding: "14px 20px", borderBottom: "1px solid #1f2937" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ background: "#1f2937", borderRadius: 6, padding: 6 }}>
              <Icon name="shop" size={13} color="#9ca3af" />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#e5e7eb" }}>Ravi General Store</div>
              <div style={{ fontSize: 10, color: "#6b7280" }}>4 suppliers linked</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "12px 10px", flex: 1 }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveNav(item.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 8, marginBottom: 2,
              background: activeNav === item.id ? "#1f2937" : "transparent",
              border: "none", cursor: "pointer", textAlign: "left",
              color: activeNav === item.id ? "#f3f4f6" : "#6b7280",
              fontSize: 13, fontWeight: activeNav === item.id ? 600 : 400,
              transition: "all 0.15s",
            }}>
              <Icon name={item.icon} size={15} color={activeNav === item.id ? "#60a5fa" : "#4b5563"} />
              {item.label}
              {item.id === "orders" && orders.length > 0 && (
                <span style={{ marginLeft: "auto", background: "#3b82f6", color: "#fff", fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 10 }}>{orders.length}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Live indicator */}
        <div style={{ padding: "14px 20px", borderTop: "1px solid #1f2937" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#34d399", animation: "pulse 2s infinite" }} />
            <span style={{ fontSize: 11, color: "#6b7280" }}>Live WebSocket</span>
          </div>
        </div>
      </div>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Topbar */}
        <div style={{ height: 60, background: "#111827", borderBottom: "1px solid #1f2937", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", flexShrink: 0 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 18, color: "#f9fafb" }}>
            {activeNav === "dashboard" && "Stock Dashboard"}
            {activeNav === "suppliers" && "Suppliers"}
            {activeNav === "orders" && "Orders"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* Live update toast */}
            {liveUpdate && (
              <div style={{
                background: "#1f2937", border: "1px solid #374151", borderRadius: 8,
                padding: "6px 12px", fontSize: 11, color: "#9ca3af",
                animation: "slideIn 0.3s ease",
                display: "flex", alignItems: "center", gap: 6,
              }}>
                <Icon name="zap" size={11} color="#34d399" />
                <span style={{ color: "#e5e7eb" }}>{liveUpdate.name}</span>
                <span style={{ color: liveUpdate.delta > 0 ? "#34d399" : "#f87171" }}>
                  {liveUpdate.delta > 0 ? "+" : ""}{liveUpdate.delta}
                </span>
                → {liveUpdate.qty} units
              </div>
            )}
            {/* Alert bell */}
            <button onClick={() => setShowAlerts(!showAlerts)} style={{
              background: alerts.length > 0 ? "#2b1f00" : "#1f2937",
              border: `1px solid ${alerts.length > 0 ? "#78350f" : "#374151"}`,
              borderRadius: 8, padding: "7px 10px", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6, position: "relative",
            }}>
              <Icon name="bell" size={15} color={alerts.length > 0 ? "#fbbf24" : "#6b7280"} />
              {alerts.length > 0 && (
                <span style={{ background: "#f59e0b", color: "#000", fontSize: 9, fontWeight: 800, padding: "1px 5px", borderRadius: 10 }}>{alerts.length}</span>
              )}
            </button>
          </div>
        </div>

        {/* Alerts panel */}
        {showAlerts && (
          <div style={{
            position: "absolute", right: 24, top: 68, width: 360, zIndex: 100,
            background: "#111827", border: "1px solid #374151", borderRadius: 12,
            boxShadow: "0 20px 60px rgba(0,0,0,0.6)", animation: "slideIn 0.2s ease", overflow: "hidden",
          }}>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid #1f2937", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: 13, color: "#f3f4f6" }}>Active Alerts</span>
              <button onClick={() => setShowAlerts(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={14} color="#6b7280" />
              </button>
            </div>
            {alerts.length === 0
              ? <div style={{ padding: 24, textAlign: "center", color: "#4b5563", fontSize: 12 }}>All clear — no alerts</div>
              : alerts.map(a => <AlertItem key={a.id} alert={a} onDismiss={dismissAlert} />)
            }
          </div>
        )}

        {/* Content */}
        <div style={{ flex: 1, overflow: "auto", padding: 24 }}>

          {/* ── DASHBOARD ── */}
          {activeNav === "dashboard" && (
            <div style={{ animation: "fadeIn 0.3s ease" }}>
              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
                <StatCard icon="box" label="Total SKUs" value={stats.total} sub="across all suppliers" accent="#60a5fa" delay={0} />
                <StatCard icon="check" label="In Stock" value={stats.inStock} sub="healthy inventory" accent="#34d399" delay={80} />
                <StatCard icon="trending" label="Low Stock" value={stats.low} sub="needs attention" accent="#fbbf24" delay={160} />
                <StatCard icon="bell" label="Out of Stock" value={stats.out} sub="urgent reorder" accent="#f87171" delay={240} />
              </div>

              {/* Filters */}
              <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 12, padding: "14px 20px", marginBottom: 16, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                {/* Search */}
                <div style={{ flex: 1, minWidth: 200, display: "flex", alignItems: "center", gap: 8, background: "#1f2937", borderRadius: 8, padding: "8px 12px" }}>
                  <Icon name="search" size={14} color="#6b7280" />
                  <input value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search SKUs..."
                    style={{ background: "none", border: "none", outline: "none", color: "#f3f4f6", fontSize: 13, width: "100%" }}
                  />
                </div>
                {/* Status filter */}
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                  style={{ background: "#1f2937", border: "1px solid #374151", color: "#d1d5db", padding: "8px 12px", borderRadius: 8, fontSize: 12, cursor: "pointer", outline: "none" }}>
                  <option value="all">All Status</option>
                  <option value="in">In Stock</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
                {/* Supplier filter */}
                <select value={filterSupplier} onChange={e => setFilterSupplier(e.target.value)}
                  style={{ background: "#1f2937", border: "1px solid #374151", color: "#d1d5db", padding: "8px 12px", borderRadius: 8, fontSize: 12, cursor: "pointer", outline: "none" }}>
                  <option value="all">All Suppliers</option>
                  {SUPPLIERS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <div style={{ fontSize: 11, color: "#6b7280", marginLeft: "auto" }}>{filtered.length} items</div>
              </div>

              {/* SKU Table */}
              <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 12, overflow: "hidden" }}>
                {/* Header */}
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 120px 90px", gap: 16, padding: "10px 20px", borderBottom: "1px solid #1f2937", background: "#0d1117" }}>
                  {["Product", "Quantity", "Stock Level", "Status", "Action"].map(h => (
                    <div key={h} style={{ fontSize: 10, fontWeight: 600, color: "#6b7280", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace" }}>{h}</div>
                  ))}
                </div>
                {filtered.length === 0
                  ? <div style={{ padding: 40, textAlign: "center", color: "#4b5563", fontSize: 13 }}>No SKUs match your filters</div>
                  : filtered.map((sku, i) => (
                    <SkuRow key={sku.id} sku={sku} supplier={SUPPLIERS.find(s => s.id === sku.supplierId)} onOrder={handleOrder} delay={i * 40} />
                  ))
                }
              </div>
            </div>
          )}

          {/* ── SUPPLIERS ── */}
          {activeNav === "suppliers" && (
            <div style={{ animation: "fadeIn 0.3s ease" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16 }}>
                {SUPPLIERS.map((s, i) => {
                  const supplierSkus = skus.filter(sk => sk.supplierId === s.id);
                  const outCount = supplierSkus.filter(sk => sk.status === "out").length;
                  const lowCount = supplierSkus.filter(sk => sk.status === "low").length;
                  return (
                    <div key={s.id} style={{
                      background: "#111827", border: "1px solid #1f2937", borderRadius: 14,
                      padding: 22, animation: `popIn 0.4s ease ${i * 80}ms both`,
                      transition: "border-color 0.2s",
                    }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = "#374151"}
                      onMouseLeave={e => e.currentTarget.style.borderColor = "#1f2937"}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 15, color: "#f3f4f6", marginBottom: 4 }}>{s.name}</div>
                          <div style={{ fontSize: 11, color: "#6b7280" }}>{s.category}</div>
                        </div>
                        <div style={{
                          background: s.status === "live" ? "#0d2b1e" : "#1f1a0a",
                          color: s.status === "live" ? "#34d399" : "#fbbf24",
                          fontSize: 10, padding: "3px 10px", borderRadius: 20, fontWeight: 600,
                          display: "flex", alignItems: "center", gap: 5,
                        }}>
                          <div style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor", animation: s.status === "live" ? "pulse 2s infinite" : "none" }} />
                          {s.status === "live" ? "Live" : "Stale"}
                        </div>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 14 }}>
                        {[
                          { label: "SKUs", val: supplierSkus.length, color: "#60a5fa" },
                          { label: "Low Stock", val: lowCount, color: "#fbbf24" },
                          { label: "Out", val: outCount, color: "#f87171" },
                        ].map(m => (
                          <div key={m.label} style={{ background: "#1a2235", borderRadius: 8, padding: "10px 12px" }}>
                            <div style={{ fontSize: 20, fontWeight: 800, color: m.color, fontFamily: "'Syne',sans-serif" }}>{m.val}</div>
                            <div style={{ fontSize: 10, color: "#6b7280", marginTop: 2 }}>{m.label}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 10, color: "#4b5563" }}>Sync: <span style={{ color: "#6b7280" }}>{s.syncType}</span> · Last: {s.lastSynced}</span>
                        <button style={{
                          background: "#1f2937", border: "none", color: "#60a5fa", fontSize: 11,
                          padding: "6px 12px", borderRadius: 7, cursor: "pointer", fontWeight: 600,
                          display: "flex", alignItems: "center", gap: 5,
                        }}>
                          <Icon name="refresh" size={11} color="#60a5fa" /> Sync Now
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── ORDERS ── */}
          {activeNav === "orders" && (
            <div style={{ animation: "fadeIn 0.3s ease" }}>
              {orders.length === 0 ? (
                <div style={{ textAlign: "center", padding: "80px 40px", color: "#4b5563" }}>
                  <Icon name="cart" size={40} color="#374151" />
                  <div style={{ marginTop: 16, fontSize: 14, color: "#6b7280" }}>No orders yet — reorder SKUs from the dashboard</div>
                </div>
              ) : (
                <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 12, overflow: "hidden" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 16, padding: "10px 20px", borderBottom: "1px solid #1f2937", background: "#0d1117" }}>
                    {["Product", "Supplier", "Qty Ordered", "Time"].map(h => (
                      <div key={h} style={{ fontSize: 10, fontWeight: 600, color: "#6b7280", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "monospace" }}>{h}</div>
                    ))}
                  </div>
                  {orders.map((o, i) => (
                    <div key={o.id} style={{
                      display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 16,
                      padding: "14px 20px", borderBottom: "1px solid #1f2937",
                      animation: "slideIn 0.3s ease",
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#f3f4f6" }}>{o.sku}</div>
                      <div style={{ fontSize: 12, color: "#9ca3af" }}>{o.supplier}</div>
                      <div style={{ fontSize: 12, color: "#34d399", fontWeight: 600 }}>{o.qty} units</div>
                      <div style={{ fontSize: 11, color: "#6b7280" }}>{o.time}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
