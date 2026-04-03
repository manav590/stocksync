import React from 'react';
import { Icon } from '../components/ui/Icons';

export default function Orders({ orders }) {
  return (
    <div className="animate-fade-in relative z-10">
      {orders.length === 0 ? (
        <div className="text-center py-20 px-10 text-gray-600">
          <div className="flex justify-center mb-4">
            <Icon name="cart" size={40} className="text-gray-700" />
          </div>
          <div className="text-[14px]">No orders yet — reorder SKUs from the dashboard</div>
        </div>
      ) : (
        <div className="bg-panel-bg border border-border-dim rounded-xl overflow-hidden">
          <div className="grid grid-cols-4 gap-4 p-[10px_20px] border-b border-border-dim bg-dashboard-bg">
            {["Product", "Supplier", "Qty Ordered", "Time"].map(h => (
              <div key={h} className="text-[10px] font-semibold text-gray-500 tracking-[0.1em] uppercase font-mono">{h}</div>
            ))}
          </div>
          {orders.map((o) => (
            <div 
              key={o.id} 
              className="grid grid-cols-4 gap-4 p-[14px_20px] border-b border-border-dim animate-slide-in items-center"
            >
              <div className="text-[13px] font-semibold text-gray-200">{o.sku}</div>
              <div className="text-[12px] text-gray-400">{o.supplier}</div>
              <div className="text-[12px] text-emerald-400 font-semibold">{o.qty} units</div>
              <div className="text-[11px] text-gray-500">{o.time}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
