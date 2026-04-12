import React, { useEffect, useState } from 'react';
import { api } from '../api';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import NumberInput from '../components/NumberInput';

function SourceBadge({ source }) {
  if (source === 'Shopify') return <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: '#edf6e0', color: '#4a7c10' }}>Shopify</span>;
  if (source === 'Amazon') return <span className="px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-700">Amazon</span>;
  return <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">Other</span>;
}

const EMPTY_FORM = { source: 'Shopify', product_id: '', qty: 1, customer_name: '', order_date: new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }) };
const SOURCES = ['Shopify', 'Amazon', 'Other'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ source: '', search: '' });
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { load(); }, [filters]);
  useEffect(() => { api.getProducts().then(setProducts).catch(() => {}); }, []);

  async function load() {
    const params = {};
    if (filters.source) params.source = filters.source;
    if (filters.search) params.search = filters.search;
    const data = await api.getOrders(params);
    setOrders(data);
  }

  function setFilter(k, v) { setFilters(f => ({ ...f, [k]: v })); }
  function setField(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function handleAdd(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createOrder({
        source: form.source,
        product_id: form.product_id,
        qty: Number(form.qty),
        customer_name: form.customer_name || undefined,
        order_date: form.order_date || undefined,
      });
      setToast({ message: 'Sale recorded and stock adjusted', type: 'success' });
      setShowAdd(false);
      setForm(EMPTY_FORM);
      load();
    } catch (e) {
      setToast({ message: e.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(order) {
    try {
      await api.deleteOrder(order.id);
      setToast({ message: 'Order removed and stock restored', type: 'info' });
      setConfirmDelete(null);
      load();
    } catch (e) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  const columns = [
    { key: 'id', label: 'Order ID', className: 'hidden md:table-cell', render: r => <span className="font-mono text-xs text-gray-400">{r.id}</span> },
    { key: 'source', label: 'Source', render: r => <SourceBadge source={r.source} /> },
    { key: 'product_name', label: 'Product' },
    { key: 'qty', label: 'Qty' },
    { key: 'customer_name', label: 'Customer', className: 'hidden md:table-cell', render: r => r.customer_name || '—' },
    { key: 'order_date', label: 'Date', className: 'hidden sm:table-cell', render: r => new Date(r.order_date.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', { timeZone: 'America/Chicago' }) },
    { key: '_actions', label: '', sortable: false, render: r => (
      <button
        className="px-2 py-1.5 md:px-3 md:py-2 text-xs border rounded hover:bg-red-50 active:bg-red-100 text-red-500 border-red-200"
        onClick={() => setConfirmDelete(r)}
      >Del</button>
    )},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Sales</h1>
        <button
          className="px-4 py-2.5 bg-blue-600 text-white rounded hover:bg-blue-700 active:bg-blue-800 text-sm font-medium whitespace-nowrap"
          onClick={() => { setForm(EMPTY_FORM); setShowAdd(true); }}
        >+ Record Sale</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <select className="border rounded px-3 py-2.5 text-sm" value={filters.source} onChange={e => setFilter('source', e.target.value)}>
          <option value="">All Sources</option>
          {SOURCES.map(s => <option key={s}>{s}</option>)}
        </select>
        <input
          placeholder="Search product, customer, ID..."
          className="border rounded px-3 py-2.5 text-sm flex-1 min-w-0"
          value={filters.search}
          onChange={e => setFilter('search', e.target.value)}
        />
      </div>

      <div className="bg-white rounded-lg border overflow-hidden">
        <Table columns={columns} data={orders} emptyMessage="No sales recorded yet" />
      </div>

      {/* Add sale modal */}
      {showAdd && (
        <Modal title="Record Sale" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
                <select className="w-full border rounded px-3 py-2.5 text-sm" value={form.source} onChange={e => setField('source', e.target.value)}>
                  {SOURCES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  className="w-full border rounded px-3 py-2.5 text-sm"
                  value={form.order_date}
                  onChange={e => setField('order_date', e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
              <select
                className="w-full border rounded px-3 py-2.5 text-sm"
                value={form.product_id}
                onChange={e => setField('product_id', e.target.value)}
                required
              >
                <option value="">Select product...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (stock: {p.qty})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Qty Sold</label>
                <NumberInput
                  min={1}
                  className="w-full border rounded px-3 py-2.5 text-base"
                  value={form.qty}
                  onChange={v => setField('qty', v)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer (optional)</label>
                <input
                  className="w-full border rounded px-3 py-2.5 text-sm"
                  placeholder="Name or order ref"
                  value={form.customer_name}
                  onChange={e => setField('customer_name', e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="px-4 py-2.5 text-sm border rounded active:bg-gray-100" onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60">
                {saving ? 'Saving...' : 'Record Sale'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-white md:rounded-lg rounded-t-2xl shadow-xl p-6 w-full md:max-w-sm md:mx-4" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}>
            <h3 className="font-semibold mb-2">Delete Order {confirmDelete.id}?</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will restore <strong>{confirmDelete.qty}x {confirmDelete.product_name}</strong> back to stock.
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
