import React from 'react';
import { Icon } from './ui/Icons';
import AlertItem from './AlertItem';

export default function Topbar({ activeNav, liveUpdate, alerts, showAlerts, setShowAlerts, dismissAlert }) {
  return (
    <>
      <div className="h-[60px] bg-panel-bg border-b border-border-dim flex items-center justify-between px-6 shrink-0 relative z-50">
        <div className="font-syne font-bold text-[18px] text-gray-50 capitalize">
          {activeNav === "dashboard" ? "Stock Dashboard" : activeNav}
        </div>
        
        <div className="flex items-center gap-3 relative">
          {/* Live update toast */}
          {liveUpdate && (
            <div className="bg-border-dim border border-gray-700 rounded-lg p-[6px_12px] text-[11px] text-gray-400 animate-slide-in flex items-center gap-1.5">
              <Icon name="zap" size={11} className="text-emerald-400" />
              <span className="text-gray-200">{liveUpdate.name}</span>
              <span className={liveUpdate.delta > 0 ? "text-emerald-400" : "text-red-400"}>
                {liveUpdate.delta > 0 ? "+" : ""}{liveUpdate.delta}
              </span>
              → {liveUpdate.qty} units
            </div>
          )}
          
          {/* Alert bell */}
          <button 
            onClick={() => setShowAlerts(!showAlerts)} 
            className={`rounded-lg p-[7px_10px] cursor-pointer flex items-center gap-1.5 relative transition-colors ${
              alerts.length > 0 ? "bg-[#2b1f00] border-[#78350f]" : "bg-border-dim border-gray-700"
            } border`}
          >
            <Icon name="bell" size={15} className={alerts.length > 0 ? "text-yellow-400" : "text-gray-500"} />
            {alerts.length > 0 && (
              <span className="bg-yellow-500 text-black text-[9px] font-extrabold px-[5px] py-[1px] rounded-full">
                {alerts.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Alerts popup panel */}
      {showAlerts && (
        <div className="absolute right-6 top-[68px] w-[360px] z-[100] bg-panel-bg border border-gray-700 rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] animate-slide-in overflow-hidden">
          <div className="p-[14px_16px] border-b border-border-dim flex justify-between items-center bg-[#0d1117]">
            <span className="font-semibold text-[13px] text-gray-200">Active Alerts</span>
            <button onClick={() => setShowAlerts(false)} className="bg-transparent border-none cursor-pointer text-gray-500 hover:text-gray-300">
              <Icon name="x" size={14} className="currentColor" />
            </button>
          </div>
          {alerts.length === 0 ? (
            <div className="p-6 text-center text-gray-600 text-[12px]">All clear — no alerts</div>
          ) : (
            <div className="max-h-[300px] overflow-y-auto">
              {alerts.map(a => <AlertItem key={a.id} alert={a} onDismiss={dismissAlert} />)}
            </div>
          )}
        </div>
      )}
    </>
  );
}
