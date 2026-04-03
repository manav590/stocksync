import React from 'react';
import { Icon } from './ui/Icons';
import { clsx } from 'clsx';

export default function Sidebar({ activeNav, setActiveNav, ordersCount }) {
  const navItems = [
    { id: "dashboard", icon: "grid", label: "Dashboard" },
    { id: "suppliers", icon: "truck", label: "Suppliers" },
    { id: "orders", icon: "cart", label: "Orders" },
  ];

  return (
    <div className="w-[220px] bg-panel-bg border-r border-border-dim flex flex-col shrink-0">
      {/* Logo */}
      <div className="p-[24px_20px_20px] border-b border-border-dim">
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-br from-[#34d399] to-[#3b82f6] rounded-lg w-8 h-8 flex items-center justify-center">
            <Icon name="zap" size={16} className="text-white" />
          </div>
          <div>
            <div className="font-syne font-extrabold text-[16px] text-gray-50">StockSync</div>
            <div className="text-[10px] text-gray-500">B2B Visibility</div>
          </div>
        </div>
      </div>

      {/* Shop info */}
      <div className="p-[14px_20px] border-b border-border-dim">
        <div className="flex items-center gap-2">
          <div className="bg-border-dim rounded-md p-1.5">
            <Icon name="shop" size={13} className="text-gray-400" />
          </div>
          <div>
            <div className="text-[12px] font-semibold text-gray-200">Ravi General Store</div>
            <div className="text-[10px] text-gray-500">4 suppliers linked</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="p-[12px_10px] flex-1">
        {navItems.map(item => (
          <button 
            key={item.id} 
            onClick={() => setActiveNav(item.id)} 
            className={clsx(
              "w-full flex items-center gap-2.5 p-[10px_12px] rounded-lg mb-0.5 border-none cursor-pointer text-left text-[13px] transition-all duration-150",
              activeNav === item.id ? "bg-border-dim text-gray-100 font-semibold" : "bg-transparent text-gray-500 font-normal hover:bg-[#1a2333]"
            )}
          >
            <Icon name={item.icon} size={15} className={activeNav === item.id ? "text-blue-400" : "text-gray-600"} />
            {item.label}
            {item.id === "orders" && ordersCount > 0 && (
              <span className="ml-auto bg-blue-500 text-white text-[9px] font-bold px-[6px] py-[1px] rounded-full">
                {ordersCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Live indicator */}
      <div className="p-[14px_20px] border-t border-border-dim">
        <div className="flex items-center gap-2">
          <div className="w-[7px] h-[7px] rounded-full bg-emerald-400 animate-pulse-slow" />
          <span className="text-[11px] text-gray-500">Live WebSocket</span>
        </div>
      </div>
    </div>
  );
}
