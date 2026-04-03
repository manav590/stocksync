import React, { useState } from 'react';
import { Icon } from '../components/ui/Icons';
import StatCard from '../components/StatCard';
import SkuRow from '../components/SkuRow';

export default function Dashboard({ skus, suppliers, onOrder }) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSupplier, setFilterSupplier] = useState("all");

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

  return (
    <div className="animate-fade-in relative z-10">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <StatCard icon="box" label="Total SKUs" value={stats.total} sub="across all suppliers" accent="#60a5fa" delay={0} />
        <StatCard icon="check" label="In Stock" value={stats.inStock} sub="healthy inventory" accent="#34d399" delay={80} />
        <StatCard icon="trending" label="Low Stock" value={stats.low} sub="needs attention" accent="#fbbf24" delay={160} />
        <StatCard icon="bell" label="Out of Stock" value={stats.out} sub="urgent reorder" accent="#f87171" delay={240} />
      </div>

      {/* Filters */}
      <div className="bg-panel-bg border border-border-dim rounded-xl p-[14px_20px] mb-4 flex gap-3 items-center flex-wrap">
        {/* Search */}
        <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-border-dim rounded-lg p-[8px_12px]">
          <Icon name="search" size={14} className="text-gray-500" />
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)}
            placeholder="Search SKUs..."
            className="bg-transparent border-none outline-none text-gray-200 text-[13px] w-full"
          />
        </div>
        {/* Status filter */}
        <select 
          value={filterStatus} 
          onChange={e => setFilterStatus(e.target.value)}
          className="bg-border-dim border border-gray-700 text-gray-300 p-[8px_12px] rounded-lg text-[12px] cursor-pointer outline-none"
        >
          <option value="all">All Status</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        {/* Supplier filter */}
        <select 
          value={filterSupplier} 
          onChange={e => setFilterSupplier(e.target.value)}
          className="bg-border-dim border border-gray-700 text-gray-300 p-[8px_12px] rounded-lg text-[12px] cursor-pointer outline-none"
        >
          <option value="all">All Suppliers</option>
          {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <div className="text-[11px] text-gray-500 ml-auto">{filtered.length} items</div>
      </div>

      {/* SKU Table */}
      <div className="bg-panel-bg border border-border-dim rounded-xl overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-[2fr_1fr_1fr_120px_90px] gap-4 p-[10px_20px] border-b border-border-dim bg-dashboard-bg">
          {["Product", "Quantity", "Stock Level", "Status", "Action"].map(h => (
            <div key={h} className="text-[10px] font-semibold text-gray-500 tracking-[0.1em] uppercase font-mono">{h}</div>
          ))}
        </div>
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-gray-600 text-[13px]">No SKUs match your filters</div>
        ) : (
          filtered.map((sku, i) => (
            <SkuRow key={sku.id} sku={sku} supplier={suppliers.find(s => s.id === sku.supplierId)} onOrder={onOrder} delay={i * 40} />
          ))
        )}
      </div>
    </div>
  );
}
