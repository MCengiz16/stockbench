import React, { useEffect, useState } from 'react';
import { api } from '../api';
import Table from '../components/Table';
import Toast from '../components/Toast';
import NumberInput from '../components/NumberInput';

export default function Builds() {
  const [builds, setBuilds] = useState([]);
  const [products, setProducts] = useState([]);
  const [boms, setBoms] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState('');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { load(); }, []);

  async function load() {
    const [b, p, bm] = await Promise.all([api.getBuilds(), api.getProducts(), api.getBoms()]);
    setBuilds(b);
    setProducts(p);
    setBoms(bm);
  }

  const selectedBom = boms.find(b => b.product_id === selectedProduct);

  function checkShortages() {
    if (!selectedBom) return [];
    return selectedBom.lines
      .map(line => {
        const needed = line.required_qty * qty;
        return needed > line.stock ? { ...line, needed, short: needed - line.stock } : null;
      })
      .filter(Boolean);
  }

  const shortages = selectedProduct ? checkShortages() : [];
  const canBuild = selectedProduct && qty > 0 && shortages.length === 0 && selectedBom;

  async function executeBuild() {
    setLoading(true);
    try {
      const result = await api.createBuild({ product_id: selectedProduct, qty, notes });
      setToast({ message: `Build complete: ${qty}x ${result.build.product_name}`, type: 'success' });
      setSelectedProduct('');
      setQty(1);
      setNotes('');
      load();
    } catch (e) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(build) {
    try {
      await api.deleteBuild(build.id);
      setToast({ message: `Build ${build.id} reversed — parts restored, product stock reduced`, type: 'info' });
      setConfirmDelete(null);
      load();
    } catch (e) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  const buildCols = [
    { key: 'id', label: 'Build ID', className: 'hidden md:table-cell', render: r => <span className="font-mono text-xs text-gray-400">{r.id}</span> },
    { key: 'product_name', label: 'Product' },
    { key: 'qty', label: 'Qty' },
    { key: 'built_at', label: 'Date', className: 'hidden sm:table-cell', render: r => new Date(r.built_at.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { timeZone: 'America/Chicago' }) },
    { key: 'status', label: 'Status', className: 'hidden sm:table-cell', render: r => <span className="px-2 py-0.5 rounded text-xs bg-green-100 text-green-700">{r.status}</span> },
    { key: 'notes', label: 'Notes', className: 'hidden md:table-cell', render: r => r.notes || '—' },
    { key: '_actions', label: '', sortable: false, render: r => (
      <button
        className="px-2 py-1.5 md:px-3 md:py-2 text-xs border rounded hover:bg-red-50 active:bg-red-100 text-red-500 border-red-200"
        onClick={() => setConfirmDelete(r)}
      >Del</button>
    )},
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Builds</h1>

      {/* New build form */}
      <div className="bg-white rounded-lg border p-4 md:p-5">
        <h2 className="font-semibold mb-4">New Build</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <label>
            <span className="text-sm font-medium">Product</span>
            <select
              className="mt-1 block w-full border rounded px-3 py-2.5 text-sm"
              value={selectedProduct}
              onChange={e => { setSelectedProduct(e.target.value); setQty(1); }}
            >
              <option value="">Select product...</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} (stock: {p.qty})</option>
              ))}
            </select>
          </label>
          <label>
            <span className="text-sm font-medium">Quantity to Build</span>
            <NumberInput
              min={1}
              className="mt-1 block w-full border rounded px-3 py-2.5 text-base"
              value={qty}
              onChange={setQty}
            />
          </label>
          <label>
            <span className="text-sm font-medium">Notes</span>
            <input
              className="mt-1 block w-full border rounded px-3 py-2.5 text-sm"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Optional"
            />
          </label>
        </div>

        {selectedBom && (
          <div className="mb-4 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
            <div className="text-sm font-medium mb-2">Parts required:</div>
            <table className="w-full text-sm border rounded overflow-hidden">
              <thead><tr className="bg-gray-50 border-b">
                <th className="px-3 py-2 text-left text-gray-500">Part</th>
                <th className="px-3 py-2 text-left text-gray-500 hidden sm:table-cell">Per Unit</th>
                <th className="px-3 py-2 text-left text-gray-500">Need</th>
                <th className="px-3 py-2 text-left text-gray-500">Stock</th>
                <th className="px-3 py-2 text-left text-gray-500">After</th>
                <th className="px-3 py-2 text-left text-gray-500">Status</th>
              </tr></thead>
              <tbody>
                {selectedBom.lines.map(line => {
                  const needed = line.required_qty * qty;
                  const after = line.stock - needed;
                  const ok = after >= 0;
                  return (
                    <tr key={line.id} className="border-b last:border-0">
                      <td className="px-3 py-2">{line.part_name}</td>
                      <td className="px-3 py-2 hidden sm:table-cell">{line.required_qty}</td>
                      <td className="px-3 py-2">{needed}</td>
                      <td className="px-3 py-2">{line.stock}</td>
                      <td className={`px-3 py-2 font-medium ${ok ? 'text-green-700' : 'text-red-700'}`}>{after}</td>
                      <td className="px-3 py-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${ok ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {ok ? 'OK' : `Short ${-after}`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {shortages.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            Cannot build: insufficient parts for {shortages.map(s => s.part_name).join(', ')}
          </div>
        )}

        <button
          onClick={executeBuild}
          disabled={!canBuild || loading}
          className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white rounded hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Building...' : 'Execute Build'}
        </button>
      </div>

      {/* Build history */}
      <div className="bg-white rounded-lg border">
        <div className="p-4 border-b font-medium">Build History</div>
        <Table columns={buildCols} data={builds} emptyMessage="No builds yet" />
      </div>

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-white md:rounded-lg rounded-t-2xl shadow-xl p-6 w-full md:max-w-sm md:mx-4" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}>
            <h3 className="font-semibold mb-2">Reverse Build {confirmDelete.id}?</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will restore consumed parts back to stock and remove <strong>{confirmDelete.qty}x {confirmDelete.product_name}</strong> from finished goods.
            </p>
            <div className="flex gap-2 justify-end">
              <button className="px-4 py-2.5 text-sm border rounded active:bg-gray-100" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="px-4 py-2.5 text-sm bg-red-600 text-white rounded active:bg-red-800" onClick={() => handleDelete(confirmDelete)}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
