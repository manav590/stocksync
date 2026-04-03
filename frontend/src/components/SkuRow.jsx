import React, { useState, useEffect } from 'react';
import { Icon } from './ui/Icons';
import { clsx } from 'clsx';

import { statusConfig } from '../config';

function pct(qty, threshold) {
  if (qty === 0) return 0;
  const max = threshold * 4;
  return Math.min(100, Math.round((qty / max) * 100));
}

export default function SkuRow({ sku, supplier, onOrder, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const cfg = statusConfig[sku.status];

  useEffect(() => { 
    const t = setTimeout(() => setVisible(true), delay); 
    return () => clearTimeout(t);
  }, [delay]);

  const handleOrder = () => {
    setOrdering(true);
    setTimeout(() => { 
      setOrdering(false); 
      onOrder(sku); 
    }, 1200);
  };

  return (
    <div 
      className={clsx(
        "grid grid-cols-[2fr_1fr_1fr_120px_90px] items-center gap-4 p-[14px_20px] border-b border-border-dim transition-all duration-400 ease-in-out hover:bg-[#161d2b] cursor-default",
        visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-3"
      )}
    >
      {/* Name */}
      <div>
        <div className="text-[13px] font-semibold text-gray-200">{sku.name}</div>
        <div className="text-[11px] text-gray-500 mt-0.5">{supplier?.name} &middot; {sku.category}</div>
      </div>

      {/* Qty */}
      <div>
        <div className={`text-[14px] font-bold ${cfg.text}`}>
          {sku.qty} <span className="text-[10px] text-gray-500 font-normal">{sku.unit}</span>
        </div>
        <div className="text-[10px] text-gray-600 mt-0.5">min {sku.threshold}</div>
      </div>

      {/* Bar */}
      <div>
        <div className="bg-border-dim rounded h-1.5 overflow-hidden">
          <div 
            className={`h-full ${cfg.bar} rounded transition-all duration-800 ease-in-out`}
            style={{ width: `${pct(sku.qty, sku.threshold)}%` }}
          />
        </div>
        <div className="text-[10px] text-gray-600 mt-1">₹{sku.price}/unit</div>
      </div>

      {/* Status badge */}
      <div className={clsx(
        "text-[10px] font-semibold px-2.5 py-1 rounded-full text-center flex items-center justify-center gap-1.5 font-mono tracking-wide",
        cfg.bg, cfg.text
      )}>
        <div className={clsx(
          "w-1.5 h-1.5 rounded-full",
          cfg.dot,
          cfg.dropShadow,
          sku.status === "in" && "animate-pulse-slow"
        )} />
        {cfg.label}
      </div>

      {/* Order btn */}
      <button 
        onClick={handleOrder} 
        className={clsx(
          "border-none rounded-lg py-1.5 px-3 text-[11px] font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-300",
          ordering ? "bg-emerald-900 text-emerald-400" : 
            sku.status === "out" ? "bg-red-900 text-red-300" : "bg-[#1e3a5f] text-blue-400 hover:bg-[#2a4b7a]"
        )}
      >
        {ordering ? (
          <><Icon name="check" size={12} color="currentColor" /> Ordered!</>
        ) : (
          <><Icon name="cart" size={12} /> Reorder</>
        )}
      </button>
    </div>
  );
}
