import React from 'react';
import { Icon } from './ui/Icons';
import { statusConfig } from '../config';

export default function AlertItem({ alert, onDismiss }) {
  const cfg = alert.type === "out" ? statusConfig.out : statusConfig.low;
  
  return (
    <div className="flex items-start gap-2.5 p-[11px_16px] border-b border-border-dim">
      <div className="mt-0.5">
        <Icon name="bell" size={13} className={cfg.text} />
      </div>
      <div className="flex-1">
        <div className="text-[12px] text-gray-300 leading-relaxed">{alert.msg}</div>
        <div className="text-[10px] text-gray-600 mt-1">{alert.time}</div>
      </div>
      <button 
        onClick={() => onDismiss(alert.id)} 
        className="bg-transparent border-none cursor-pointer p-0.5 text-gray-600 hover:text-gray-400 transition-colors"
      >
        <Icon name="x" size={13} />
      </button>
    </div>
  );
}
