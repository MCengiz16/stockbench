import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { StockBar } from '../components/StockBadge';

export default function Alerts() {
  const [parts, setParts] = useState([]);
  const [products, setProducts] = useState([]);
  const [boms, setBoms] = useState([]);

  useEffect(() => {
    Promise.all([
      api.getParts({ low_stock: true }),
      api.getProducts({ low_stock: true }),
      api.getBoms(),
    ]).then(([p, pr, b]) => { setParts(p); setProducts(pr); setBoms(b); });
  }, []);

  // For each part, find products affected (via BOMs)
  function affectedProducts(partId) {
    const affected = [];
    for (const bom of boms) {
      if (bom.lines?.some(l => l.part_id === partId)) {
        affected.push(bom.product_name);
      }
    }
    return affected;
  }

  function AlertItem({ item, type }) {
    const short = item.min_qty - item.qty;
    const affected = type === 'part' ? affectedProducts(item.id) : [];

    return (
      <div className="bg-white rounded-lg border p-4">
        <div className="flex items-start justify-between mb-2 gap-2">
          <div className="min-w-0">
            <div className="font-medium truncate">{item.name}</div>
            <div className="text-xs text-gray-400 truncate">{item.id} · {item.category}</div>
          </div>
          <div className="text-right flex-shrink-0">
            <span className="text-red-600 font-bold text-lg">{item.qty}</span>
            <span className="text-gray-400 text-sm"> / {item.min_qty}</span>
          </div>
        </div>
        <StockBar qty={item.qty} minQty={item.min_qty} />
        {short > 0 && (
          <div className="mt-2 text-xs text-red-600">{short} below minimum</div>
        )}
        {affected.length > 0 && (
          <div className="mt-2 text-xs text-gray-500">
            Affects: {affected.join(', ')}
          </div>
        )}
      </div>
    );
  }

  const totalAlerts = parts.length + products.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">Alerts</h1>
        {totalAlerts > 0 && (
          <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-sm font-medium">{totalAlerts} items</span>
        )}
      </div>

      {totalAlerts === 0 && (
        <div className="bg-white rounded-lg border p-12 text-center">
          <div className="text-4xl mb-3">✅</div>
          <div className="text-gray-500">All stock levels are above minimum thresholds</div>
        </div>
      )}

      {parts.length > 0 && (
        <div>
          <h2 className="font-semibold mb-3 text-gray-700">Low Stock Parts ({parts.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {parts.map(p => <AlertItem key={p.id} item={p} type="part" />)}
          </div>
        </div>
      )}

      {products.length > 0 && (
        <div>
          <h2 className="font-semibold mb-3 text-gray-700">Low Stock Finished Goods ({products.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map(p => <AlertItem key={p.id} item={p} type="product" />)}
          </div>
        </div>
      )}
    </div>
  );
}
