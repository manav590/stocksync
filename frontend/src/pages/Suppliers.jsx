import React from 'react';
import { Icon } from '../components/ui/Icons';
import { clsx } from 'clsx';

export default function Suppliers({ suppliers, skus }) {
  return (
    <div className="animate-fade-in relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
      {suppliers.map((s, i) => {
        const supplierSkus = skus.filter(sk => sk.supplierId === s.id);
        const outCount = supplierSkus.filter(sk => sk.status === "out").length;
        const lowCount = supplierSkus.filter(sk => sk.status === "low").length;
        
        return (
          <div 
            key={s.id} 
            className="bg-panel-bg border border-border-dim hover:border-gray-700 rounded-xl p-[22px] transition-colors duration-200"
            style={{ animation: `fadeIn 0.4s ease ${i * 80}ms both` }}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="font-bold text-[15px] text-gray-200 mb-1">{s.name}</div>
                <div className="text-[11px] text-gray-500">{s.category}</div>
              </div>
              <div className={clsx(
                "text-[10px] px-2.5 py-[3px] rounded-full font-semibold flex items-center gap-1.5",
                s.status === "live" ? "bg-[#0d2b1e] text-emerald-400" : "bg-[#1f1a0a] text-yellow-400"
              )}>
                <div className={clsx("w-1.5 h-1.5 rounded-full bg-current", s.status === "live" && "animate-pulse-slow")} />
                {s.status === "live" ? "Live" : "Stale"}
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2.5 mb-3.5">
              {[
                { label: "SKUs", val: supplierSkus.length, color: "text-blue-400" },
                { label: "Low Stock", val: lowCount, color: "text-yellow-400" },
                { label: "Out", val: outCount, color: "text-red-400" },
              ].map(m => (
                <div key={m.label} className="bg-[#1a2235] rounded-lg p-[10px_12px]">
                  <div className={clsx("text-[20px] font-extrabold font-syne", m.color)}>{m.val}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">{m.label}</div>
                </div>
              ))}
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-600">Sync: <span className="text-gray-500">{s.syncType}</span> &middot; Last: {s.lastSynced}</span>
              <button className="bg-border-dim border-none text-blue-400 text-[11px] p-[6px_12px] rounded-lg cursor-pointer font-semibold flex items-center gap-1.5 hover:bg-gray-800 transition-colors">
                <Icon name="refresh" size={11} className="currentColor" /> Sync Now
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
