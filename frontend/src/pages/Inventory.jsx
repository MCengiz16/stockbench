import React, { useEffect, useState } from 'react';
import { api } from '../api';
import Table from '../components/Table';
import StockBadge, { StockBar } from '../components/StockBadge';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import NumberInput from '../components/NumberInput';

function PartForm({ initial = {}, onSave, onClose }) {
  const [form, setForm] = useState({ name: '', category: '', qty: 0, unit: 'pcs', min_qty: 0, cost: 0, ...initial });
  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="sm:col-span-2">
          <span className="text-sm font-medium">Name *</span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.name} onChange={e => set('name', e.target.value)} required />
        </label>
        <label>
          <span className="text-sm font-medium">Category <span className="text-gray-400 font-normal">(optional)</span></span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.category} onChange={e => set('category', e.target.value)} placeholder="e.g. Electronics" />
        </label>
        <label>
          <span className="text-sm font-medium">Unit</span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.unit} onChange={e => set('unit', e.target.value)} />
        </label>
        <label>
          <span className="text-sm font-medium">Qty in Stock</span>
          <NumberInput min={0} className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.qty} onChange={v => set('qty', v)} />
        </label>
        <label>
          <span className="text-sm font-medium">Min Qty (alert)</span>
          <NumberInput min={0} className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.min_qty} onChange={v => set('min_qty', v)} />
        </label>
        <label>
          <span className="text-sm font-medium">Cost ($)</span>
          <NumberInput min={0} decimal className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.cost} onChange={v => set('cost', v)} />
        </label>
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm border rounded active:bg-gray-100">Cancel</button>
        <button type="submit" className="px-4 py-2.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 active:bg-blue-800">Save</button>
      </div>
    </form>
  );
}

function ProductForm({ initial = {}, onSave, onClose }) {
  const [form, setForm] = useState({ name: '', category: '', qty: 0, unit: 'pcs', min_qty: 0, price: 0, sku: '', ...initial });
  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="sm:col-span-2">
          <span className="text-sm font-medium">Name *</span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.name} onChange={e => set('name', e.target.value)} required />
        </label>
        <label>
          <span className="text-sm font-medium">Category *</span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.category} onChange={e => set('category', e.target.value)} required />
        </label>
        <label>
          <span className="text-sm font-medium">SKU</span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.sku} onChange={e => set('sku', e.target.value)} />
        </label>
        <label>
          <span className="text-sm font-medium">Qty in Stock</span>
          <NumberInput min={0} className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.qty} onChange={v => set('qty', v)} />
        </label>
        <label>
          <span className="text-sm font-medium">Min Qty (alert)</span>
          <NumberInput min={0} className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.min_qty} onChange={v => set('min_qty', v)} />
        </label>
        <label>
          <span className="text-sm font-medium">Price ($)</span>
          <NumberInput min={0} decimal className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.price} onChange={v => set('price', v)} />
        </label>
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm border rounded active:bg-gray-100">Cancel</button>
        <button type="submit" className="px-4 py-2.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 active:bg-blue-800">Save</button>
      </div>
    </form>
  );
}

function SupplyForm({ initial = {}, onSave, onClose }) {
  const [form, setForm] = useState({ name: '', qty: 0, unit: 'pcs', min_qty: 0, cost: 0, notes: '', ...initial });
  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="sm:col-span-2">
          <span className="text-sm font-medium">Name *</span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="e.g. Bubble wrap, Tape" />
        </label>
        <label>
          <span className="text-sm font-medium">Unit</span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.unit} onChange={e => set('unit', e.target.value)} />
        </label>
        <label>
          <span className="text-sm font-medium">Cost ($)</span>
          <NumberInput min={0} decimal className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.cost} onChange={v => set('cost', v)} />
        </label>
        <label>
          <span className="text-sm font-medium">Qty in Stock</span>
          <NumberInput min={0} className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.qty} onChange={v => set('qty', v)} />
        </label>
        <label>
          <span className="text-sm font-medium">Min Qty (alert)</span>
          <NumberInput min={0} className="mt-1 block w-full border rounded px-3 py-2.5 text-base" value={form.min_qty} onChange={v => set('min_qty', v)} />
        </label>
        <label className="sm:col-span-2">
          <span className="text-sm font-medium">Notes</span>
          <input className="mt-1 block w-full border rounded px-3 py-2.5 text-sm" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional notes" />
        </label>
      </div>
      <div className="flex gap-2 justify-end pt-2">
        <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm border rounded active:bg-gray-100">Cancel</button>
        <button type="submit" className="px-4 py-2.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 active:bg-blue-800">Save</button>
      </div>
    </form>
  );
}

function AdjustQtyModal({ item, onSave, onClose }) {
  const [delta, setDelta] = useState(undefined);
  const newQty = Math.max(0, (item.qty || 0) + (delta || 0));

  return (
    <div className="space-y-4">
      <div className="text-sm text-gray-600">Current stock: <strong>{item.qty}</strong></div>
      <label className="block">
        <span className="text-sm font-medium">Adjustment (use +/- to remove)</span>
        <NumberInput
          allowNegative
          className="mt-1 block w-full border rounded px-3 py-2.5 text-base flex-1"
          value={delta}
          onChange={setDelta}
          placeholder="e.g. 10 or -5"
        />
      </label>
      <div className="text-sm">New quantity: <strong className={newQty < item.min_qty ? 'text-red-600' : 'text-green-600'}>{newQty}</strong></div>
      <div className="flex gap-2 justify-end">
        <button onClick={onClose} className="px-4 py-2.5 text-sm border rounded active:bg-gray-100">Cancel</button>
        <button onClick={() => onSave(newQty)} className="px-4 py-2.5 text-sm bg-blue-600 text-white rounded active:bg-blue-800">Apply</button>
      </div>
    </div>
  );
}

export default function Inventory() {
  const [tab, setTab] = useState('parts');
  const [parts, setParts] = useState([]);
  const [products, setProducts] = useState([]);
  const [supplies, setSupplies] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => { load(); }, [search, tab]);

  async function load() {
    const params = search ? { search } : {};
    if (tab === 'parts') {
      setParts(await api.getParts(params));
    } else if (tab === 'products') {
      setProducts(await api.getProducts(params));
    } else if (tab === 'supplies') {
      setSupplies(await api.getSupplies(params));
    }
  }

  function showToast(msg, type = 'success') { setToast({ message: msg, type }); }

  async function savePart(data) {
    try {
      if (modal?.data?.id) {
        await api.updatePart(modal.data.id, data);
        showToast('Part updated');
      } else {
        await api.createPart(data);
        showToast('Part created');
      }
      setModal(null);
      load();
    } catch (e) { showToast(e.message, 'error'); }
  }

  async function saveProduct(data) {
    try {
      if (modal?.data?.id) {
        await api.updateProduct(modal.data.id, data);
        showToast('Product updated');
      } else {
        await api.createProduct(data);
        showToast('Product created');
      }
      setModal(null);
      load();
    } catch (e) { showToast(e.message, 'error'); }
  }

  async function saveSupply(data) {
    try {
      if (modal?.data?.id) {
        await api.updateSupply(modal.data.id, data);
        showToast('Supply updated');
      } else {
        await api.createSupply(data);
        showToast('Supply created');
      }
      setModal(null);
      load();
    } catch (e) { showToast(e.message, 'error'); }
  }

  async function adjustQty(item, newQty) {
    try {
      if (tab === 'parts') await api.updatePart(item.id, { qty: newQty });
      else if (tab === 'products') await api.updateProduct(item.id, { qty: newQty });
      else await api.updateSupply(item.id, { qty: newQty });
      showToast('Quantity updated');
      setModal(null);
      load();
    } catch (e) { showToast(e.message, 'error'); }
  }

  async function deletePart(item) {
    try {
      await api.deletePart(item.id);
      showToast('Part deleted (removed from any BOMs)', 'info');
      load();
    } catch (e) { showToast(e.message, 'error'); }
  }

  async function deleteProduct(item) {
    try {
      await api.deleteProduct(item.id);
      showToast('Product deleted', 'info');
      load();
    } catch (e) { showToast(e.message, 'error'); }
  }

  async function deleteSupply(item) {
    try {
      await api.deleteSupply(item.id);
      showToast('Supply deleted', 'info');
      load();
    } catch (e) { showToast(e.message, 'error'); }
  }

  const partCols = [
    { key: 'id', label: 'ID', className: 'hidden md:table-cell', render: r => <span className="font-mono text-xs text-gray-400">{r.id}</span> },
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category', className: 'hidden md:table-cell', render: r => r.category || <span className="text-gray-400">—</span> },
    { key: 'qty', label: 'Stock' },
    { key: 'min_qty', label: 'Min', className: 'hidden md:table-cell' },
    { key: '_stock', label: 'Status', sortable: false, render: r => <StockBadge qty={r.qty} minQty={r.min_qty} /> },
    { key: 'cost', label: 'Cost', className: 'hidden md:table-cell', render: r => `$${r.cost.toFixed(2)}` },
    { key: 'days_of_stock', label: 'Days', className: 'hidden md:table-cell', render: r => {
      if (r.days_of_stock === null || r.days_of_stock === undefined) return <span className="text-xs text-gray-400">—</span>;
      const color = r.days_of_stock < 7 ? 'text-red-600 font-semibold' : r.days_of_stock < 14 ? 'text-orange-500 font-medium' : 'text-gray-700';
      return <span className={color}>{r.days_of_stock}d</span>;
    }},
    { key: 'bom_usage', label: 'Used In', sortable: false, className: 'hidden lg:table-cell', render: r => {
      if (!r.bom_usage || r.bom_usage.length === 0) return <span className="text-gray-400 text-xs">—</span>;
      return (
        <div className="flex flex-wrap gap-1 max-w-[160px]">
          {r.bom_usage.map((u, i) => (
            <span key={i} className="px-1.5 py-0.5 bg-blue-50 text-blue-700 text-xs rounded whitespace-nowrap" title={u.bom}>{u.product}</span>
          ))}
        </div>
      );
    }},
    { key: '_actions', label: '', sortable: false, render: r => (
      <div className="flex gap-1.5">
        <button className="px-3 py-2 text-xs border rounded hover:bg-gray-50 active:bg-gray-100 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'edit-part', data: r })}>Edit</button>
        <button className="px-3 py-2 text-xs border rounded hover:bg-gray-50 active:bg-gray-100 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'adjust', data: r })}>Adj</button>
        <button className="px-3 py-2 text-xs border rounded hover:bg-red-50 active:bg-red-100 text-red-500 border-red-200 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'confirm-delete', item: r, onConfirm: () => deletePart(r) })}>Del</button>
      </div>
    )},
  ];

  const productCols = [
    { key: 'id', label: 'ID', className: 'hidden md:table-cell', render: r => <span className="font-mono text-xs text-gray-400">{r.id}</span> },
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category', className: 'hidden md:table-cell' },
    { key: 'qty', label: 'Stock' },
    { key: 'min_qty', label: 'Min', className: 'hidden md:table-cell' },
    { key: '_stock', label: 'Status', sortable: false, render: r => <StockBadge qty={r.qty} minQty={r.min_qty} /> },
    { key: 'price', label: 'Price', className: 'hidden md:table-cell', render: r => `$${r.price.toFixed(2)}` },
    { key: 'max_buildable', label: 'Build', render: r => r.max_buildable ?? '—' },
    { key: '_actions', label: '', sortable: false, render: r => (
      <div className="flex gap-1.5">
        <button className="px-3 py-2 text-xs border rounded hover:bg-gray-50 active:bg-gray-100 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'edit-product', data: r })}>Edit</button>
        <button className="px-3 py-2 text-xs border rounded hover:bg-gray-50 active:bg-gray-100 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'adjust', data: r })}>Adj</button>
        <button className="px-3 py-2 text-xs border rounded hover:bg-red-50 active:bg-red-100 text-red-500 border-red-200 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'confirm-delete', item: r, onConfirm: () => deleteProduct(r) })}>Del</button>
      </div>
    )},
  ];

  const supplyCols = [
    { key: 'id', label: 'ID', className: 'hidden md:table-cell', render: r => <span className="font-mono text-xs text-gray-400">{r.id}</span> },
    { key: 'name', label: 'Name' },
    { key: 'qty', label: 'Stock' },
    { key: 'unit', label: 'Unit', className: 'hidden md:table-cell' },
    { key: 'min_qty', label: 'Min', className: 'hidden md:table-cell' },
    { key: '_stock', label: 'Status', sortable: false, render: r => <StockBadge qty={r.qty} minQty={r.min_qty} /> },
    { key: 'cost', label: 'Cost', className: 'hidden md:table-cell', render: r => `$${r.cost.toFixed(2)}` },
    { key: 'notes', label: 'Notes', className: 'hidden md:table-cell', render: r => r.notes || <span className="text-gray-400">—</span> },
    { key: '_actions', label: '', sortable: false, render: r => (
      <div className="flex gap-1.5">
        <button className="px-3 py-2 text-xs border rounded hover:bg-gray-50 active:bg-gray-100 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'edit-supply', data: r })}>Edit</button>
        <button className="px-3 py-2 text-xs border rounded hover:bg-gray-50 active:bg-gray-100 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'adjust', data: r })}>Adj</button>
        <button className="px-3 py-2 text-xs border rounded hover:bg-red-50 active:bg-red-100 text-red-500 border-red-200 min-w-[44px] min-h-[44px]" onClick={() => setModal({ type: 'confirm-delete', item: r, onConfirm: () => deleteSupply(r) })}>Del</button>
      </div>
    )},
  ];

  const addLabel = tab === 'parts' ? 'Part' : tab === 'products' ? 'Product' : 'Supply';

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Inventory</h1>

      {/* Tab bar - scrollable on mobile */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex border rounded overflow-x-auto text-sm flex-shrink-0">
          <button className={`px-4 py-2.5 whitespace-nowrap ${tab === 'parts' ? 'bg-blue-600 text-white' : 'hover:bg-gray-50 active:bg-gray-100'}`} onClick={() => setTab('parts')}>
            Components ({parts.length})
          </button>
          <button className={`px-4 py-2.5 whitespace-nowrap ${tab === 'supplies' ? 'bg-blue-600 text-white' : 'hover:bg-gray-50 active:bg-gray-100'}`} onClick={() => setTab('supplies')}>
            Supplies ({supplies.length})
          </button>
          <button className={`px-4 py-2.5 whitespace-nowrap ${tab === 'products' ? 'bg-blue-600 text-white' : 'hover:bg-gray-50 active:bg-gray-100'}`} onClick={() => setTab('products')}>
            Finished ({products.length})
          </button>
        </div>
        <div className="flex gap-2 flex-1">
          <input
            placeholder="Search..."
            className="border rounded px-3 py-2.5 text-sm flex-1 min-w-0"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button
            className="px-4 py-2.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 active:bg-blue-800 whitespace-nowrap flex-shrink-0"
            onClick={() => setModal({ type: `add-${tab === 'parts' ? 'part' : tab === 'products' ? 'product' : 'supply'}` })}
          >
            + {addLabel}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        {tab === 'parts' && <Table columns={partCols} data={parts} emptyMessage="No parts found" />}
        {tab === 'products' && <Table columns={productCols} data={products} emptyMessage="No products found" />}
        {tab === 'supplies' && <Table columns={supplyCols} data={supplies} emptyMessage="No supplies yet — add tape, bubble wrap, glue, etc." />}
      </div>

      {modal?.type === 'add-part' && (
        <Modal title="Add Part" onClose={() => setModal(null)}>
          <PartForm onSave={savePart} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'edit-part' && (
        <Modal title="Edit Part" onClose={() => setModal(null)}>
          <PartForm initial={modal.data} onSave={savePart} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'add-product' && (
        <Modal title="Add Product" onClose={() => setModal(null)}>
          <ProductForm onSave={saveProduct} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'edit-product' && (
        <Modal title="Edit Product" onClose={() => setModal(null)}>
          <ProductForm initial={modal.data} onSave={saveProduct} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'add-supply' && (
        <Modal title="Add Supply" onClose={() => setModal(null)}>
          <SupplyForm onSave={saveSupply} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'edit-supply' && (
        <Modal title="Edit Supply" onClose={() => setModal(null)}>
          <SupplyForm initial={modal.data} onSave={saveSupply} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'adjust' && (
        <Modal title={`Adjust Qty — ${modal.data.name}`} onClose={() => setModal(null)}>
          <AdjustQtyModal item={modal.data} onSave={(newQty) => adjustQty(modal.data, newQty)} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'confirm-delete' && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative bg-white md:rounded-lg rounded-t-2xl shadow-xl p-6 w-full md:max-w-sm md:mx-4" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}>
            <h3 className="font-semibold mb-2">Delete {modal.item.name}?</h3>
            {tab === 'parts' && modal.item.bom_usage?.length > 0 && (
              <p className="text-sm text-orange-600 mb-2">
                This part is used in {modal.item.bom_usage.length} BOM(s) — it will be removed from them too.
              </p>
            )}
            <p className="text-sm text-gray-600 mb-4">This cannot be undone.</p>
            <div className="flex gap-2 justify-end">
              <button className="px-4 py-2.5 text-sm border rounded active:bg-gray-100" onClick={() => setModal(null)}>Cancel</button>
              <button className="px-4 py-2.5 text-sm bg-red-600 text-white rounded active:bg-red-800" onClick={() => { modal.onConfirm(); setModal(null); }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
