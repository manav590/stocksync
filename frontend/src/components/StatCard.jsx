import React, { useState, useEffect } from 'react';
import { Icon } from './ui/Icons';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper if we need generic merging
function cn(...classes) {
  return twMerge(clsx(classes));
}

export default function StatCard({ icon, label, value, sub, accent, delay = 0 }) {
  const [visible, setVisible] = useState(false);
  
  useEffect(() => { 
    const t = setTimeout(() => setVisible(true), delay); 
    return () => clearTimeout(t);
  }, [delay]);
  
  return (
    <div 
      className={clsx(
        "bg-panel-bg border border-border-dim rounded-xl p-[20px_22px] flex flex-col gap-3 transition-all duration-500",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
      style={{ transitionTimingFunction: 'cubic-bezier(0.34,1.1,0.64,1)' }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-gray-500 tracking-[0.08em] uppercase font-mono">{label}</span>
        <div className="rounded-lg p-[6px_8px] flex" style={{ background: accent + "22" }}>
          <Icon name={icon} size={15} color={accent} />
        </div>
      </div>
      <div>
        <div className="text-[32px] font-extrabold text-gray-50 leading-none font-syne">{value}</div>
        <div className="text-[11px] text-gray-400 mt-1">{sub}</div>
      </div>
    </div>
  );
}
