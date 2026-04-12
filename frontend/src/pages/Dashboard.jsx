import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { StockBar } from '../components/StockBadge';

function StatCard({ label, value, sub }) {
  return (
    <div className="bg-white rounded-lg border p-3 md:p-4">
      <div className="text-xs md:text-sm text-gray-500">{label}</div>
      <div className="text-xl md:text-2xl font-bold mt-1 truncate">{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}

function SourceBadge({ source }) {
  if (source === 'Shopify') return <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: '#edf6e0', color: '#4a7c10' }}>Shopify</span>;
  if (source === 'Amazon') return <span className="px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-700">Amazon</span>;
  return <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">{source}</span>;
}

function DaysBadge({ days }) {
  if (days === null || days === undefined) return <span className="text-xs text-gray-400">—</span>;
  const color = days < 7 ? 'bg-red-100 text-red-700' : days < 14 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700';
  return <span className={`px-2 py-0.5 rounded text-xs font-medium ${color}`}>{days}d</span>;
}

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getDashboard().then(setData).catch(console.error);
  }, []);

  if (!data) return <div className="text-gray-400">Loading...</div>;

  const lowAlerts = data.low_stock_parts.length + data.low_stock_products.length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Sales Today" value={data.total_orders_today} sub="units sold" />
        <StatCard label="Sales (30d)" value={data.total_orders_30d} sub="units sold" />
        <StatCard label="Inventory Value" value={`$${data.inventory_value.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} sub="cost basis" />
        <StatCard label="Low Stock" value={lowAlerts} sub={lowAlerts > 0 ? 'action needed' : 'all good'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent sales */}
        <div className="lg:col-span-2 bg-white rounded-lg border">
          <div className="p-4 border-b font-medium">Recent Sales</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-gray-50">
                <th className="px-3 py-2 text-left text-gray-500 hidden md:table-cell">ID</th>
                <th className="px-3 py-2 text-left text-gray-500">Source</th>
                <th className="px-3 py-2 text-left text-gray-500">Product</th>
                <th className="px-3 py-2 text-left text-gray-500">Qty</th>
                <th className="px-3 py-2 text-left text-gray-500">Date</th>
              </tr></thead>
              <tbody>
                {data.recent_orders.map(o => (
                  <tr key={o.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-2 font-mono text-xs text-gray-400 hidden md:table-cell">{o.id}</td>
                    <td className="px-3 py-2"><SourceBadge source={o.source} /></td>
                    <td className="px-3 py-2">{o.product_name}</td>
                    <td className="px-3 py-2">{o.qty}</td>
                    <td className="px-3 py-2 text-gray-500 text-xs">{new Date(o.order_date.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { timeZone: 'America/Chicago' })}</td>
                  </tr>
                ))}
                {data.recent_orders.length === 0 && (
                  <tr><td colSpan={5} className="px-3 py-6 text-center text-gray-400 text-sm">No sales recorded yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low stock */}
        <div className="bg-white rounded-lg border">
          <div className="p-4 border-b font-medium">Low Stock</div>
          <div className="p-3 space-y-3">
            {[...data.low_stock_parts, ...data.low_stock_products].length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">All stock levels OK</p>
            ) : (
              [...data.low_stock_parts, ...data.low_stock_products].map(item => (
                <div key={item.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium truncate">{item.name}</span>
                    <span className="text-gray-400 text-xs ml-2 whitespace-nowrap">{item.qty}/{item.min_qty}</span>
                  </div>
                  <StockBar qty={item.qty} minQty={item.min_qty} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Critical parts by days of stock */}
      {data.critical_parts?.length > 0 && (
        <div className="bg-white rounded-lg border">
          <div className="p-4 border-b font-medium text-red-600">⚠ Parts Running Low (Days of Stock)</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-gray-50">
                <th className="px-3 py-2 text-left text-gray-500">Part</th>
                <th className="px-3 py-2 text-left text-gray-500">In Stock</th>
                <th className="px-3 py-2 text-left text-gray-500">Days Remaining</th>
              </tr></thead>
              <tbody>
                {data.critical_parts.map(p => (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-2">{p.name}</td>
                    <td className="px-3 py-2">{p.qty}</td>
                    <td className="px-3 py-2"><DaysBadge days={p.days_of_stock} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent builds */}
      {data.recent_builds.length > 0 && (
        <div className="bg-white rounded-lg border">
          <div className="p-4 border-b font-medium">Recent Builds</div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-gray-50">
                <th className="px-3 py-2 text-left text-gray-500 hidden md:table-cell">Build ID</th>
                <th className="px-3 py-2 text-left text-gray-500">Product</th>
                <th className="px-3 py-2 text-left text-gray-500">Qty</th>
                <th className="px-3 py-2 text-left text-gray-500">Date</th>
              </tr></thead>
              <tbody>
                {data.recent_builds.map(b => (
                  <tr key={b.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-2 font-mono text-xs text-gray-400 hidden md:table-cell">{b.id}</td>
                    <td className="px-3 py-2">{b.product_name}</td>
                    <td className="px-3 py-2">{b.qty}</td>
                    <td className="px-3 py-2 text-gray-500 text-xs">{new Date(b.built_at.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { timeZone: 'America/Chicago' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
