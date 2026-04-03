import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Suppliers from './pages/Suppliers';
import Orders from './pages/Orders';

export default function App() {
  const [skus, setSkus] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  
  const [activeNav, setActiveNav] = useState("dashboard");
  const [showAlerts, setShowAlerts] = useState(false);
  const [liveUpdate, setLiveUpdate] = useState(null);
  const [orders, setOrders] = useState([]);
  
  const socketRef = useRef(null);

  useEffect(() => {
    // Fetch initial data
    const fetchData = async () => {
      try {
        const [skusRes, suppliersRes, alertsRes] = await Promise.all([
          fetch('http://localhost:3001/api/skus'),
          fetch('http://localhost:3001/api/suppliers'),
          fetch('http://localhost:3001/api/alerts')
        ]);
        setSkus(await skusRes.json());
        setSuppliers(await suppliersRes.json());
        setAlerts(await alertsRes.json());
      } catch(e) {
        console.error("Failed fetching initial data:", e);
      }
    };
    
    fetchData();

    // Setup Socket.io
    const socket = io('http://localhost:3001');
    socketRef.current = socket;

    socket.on('sku-update', ({ idx, sku: updatedSku, update }) => {
      setSkus(prev => {
        const newSkus = [...prev];
        // If idx might not match exactly, we should ideally find by id
        const targetIdx = newSkus.findIndex(s => s.id === updatedSku.id);
        if (targetIdx !== -1) {
          newSkus[targetIdx] = updatedSku;
        } else {
          newSkus[idx] = updatedSku; // fallback
        }
        return newSkus;
      });
      setLiveUpdate(update);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (liveUpdate) {
      const t = setTimeout(() => setLiveUpdate(null), 3000);
      return () => clearTimeout(t);
    }
  }, [liveUpdate]);

  const handleOrder = (sku) => {
    const supplier = suppliers.find(s => s.id === sku.supplierId);
    setOrders(prev => [{ 
      id: Date.now(), 
      sku: sku.name, 
      supplier: supplier?.name, 
      qty: sku.threshold * 2, 
      time: "Just now" 
    }, ...prev]);
  };

  const dismissAlert = async (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    try {
      await fetch(`http://localhost:3001/api/alerts/${id}`, { method: 'DELETE' });
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div className="flex h-screen bg-dashboard-bg text-gray-50 font-dm overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        activeNav={activeNav} 
        setActiveNav={setActiveNav} 
        ordersCount={orders.length} 
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <Topbar 
          activeNav={activeNav}
          liveUpdate={liveUpdate}
          alerts={alerts}
          showAlerts={showAlerts}
          setShowAlerts={setShowAlerts}
          dismissAlert={dismissAlert}
        />

        {/* Dynamic Page Content */}
        <div className="flex-1 overflow-auto p-6 scroll-smooth">
          {activeNav === "dashboard" && (
            <Dashboard 
              skus={skus} 
              suppliers={suppliers} 
              onOrder={handleOrder} 
            />
          )}

          {activeNav === "suppliers" && (
            <Suppliers 
              suppliers={suppliers} 
              skus={skus} 
            />
          )}

          {activeNav === "orders" && (
            <Orders 
              orders={orders} 
            />
          )}
        </div>
        
        {/* Glow Effects */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-600/10 rounded-full blur-[100px]" />
        </div>
      </div>
    </div>
  );
}
