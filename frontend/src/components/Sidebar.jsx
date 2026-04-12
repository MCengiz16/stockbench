import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { api } from '../api';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '▦' },
  { to: '/inventory', label: 'Inventory', icon: '📦' },
  { to: '/orders', label: 'Orders', icon: '🛒' },
  { to: '/boms', label: 'BOMs', icon: '📋' },
  { to: '/builds', label: 'Builds', icon: '🔨' },
  { to: '/alerts', label: 'Alerts', icon: '⚠️', badge: 'alerts' },
];

export default function Sidebar() {
  const [alerts, setAlerts] = useState(0);

  useEffect(() => {
    loadStatus();
    const t = setInterval(loadStatus, 60000);
    return () => clearInterval(t);
  }, []);

  async function loadStatus() {
    try {
      const dashboard = await api.getDashboard();
      setAlerts(dashboard.low_stock_parts.length + dashboard.low_stock_products.length);
    } catch {}
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-56 bg-gray-900 text-gray-100 flex-col h-screen fixed left-0 top-0">
        <div className="p-4 border-b border-gray-700">
          <div className="text-xl font-bold text-white">Inventory Manager</div>
        </div>

        <nav className="flex-1 p-2 space-y-0.5">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2 rounded text-sm transition-colors ${
                  isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2">
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </span>
              {item.badge === 'alerts' && alerts > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center">{alerts}</span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom nav - larger touch targets */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-gray-900 border-t border-gray-700 flex"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 relative min-h-[56px] ${
                isActive ? 'text-blue-400' : 'text-gray-400'
              }`
            }
          >
            <span className="text-xl leading-none mb-1">{item.icon}</span>
            <span className="leading-none text-[11px]">{item.label}</span>
            {item.badge === 'alerts' && alerts > 0 && (
              <span className="absolute top-1.5 left-1/2 ml-2 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center" style={{ fontSize: '9px' }}>{alerts}</span>
            )}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
