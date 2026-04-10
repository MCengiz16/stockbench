import React, { useEffect, useState } from 'react';
import { api } from '../api';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import NumberInput from '../components/NumberInput';

function BomCard({ bom, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-lg border">
      <div
        className="flex items-center justify-between p-4 cursor-pointer"
        onClick={() => setExpanded(e => !e)}
      >
        <div>
          <div className="font-medium">{bom.name}</div>
          <div className="text-sm text-gray-500">{bom.product_id} · {bom.product_name} · {bom.lines?.length || 0} components</div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">Max buildable: <strong>{bom.max_buildable ?? '—'}</strong></span>
          <button className="px-3 py-2 text-xs border rounded hover:bg-gray-50 min-w-[44px]" onClick={e => { e.stopPropagation(); onEdit(bom); }}>Edit</button>
          <button className="px-3 py-2 text-xs border rounded hover:bg-red-50 text-red-600 min-w-[44px]" onClick={e => { e.stopPropagation(); onDelete(bom.id); }}>Delete</button>
          <span className="text-gray-400">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>
      {expanded && (
        <div className="border-t overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b">
              <th className="px-4 py-2 text-left text-gray-500">Part ID</th>
              <th className="px-4 py-2 text-left text-gray-500">Part Name</th>
              <th className="px-4 py-2 text-left text-gray-500">Required</th>
              <th className="px-4 py-2 text-left text-gray-500">In Stock</th>
              <th className="px-4 py-2 text-left text-gray-500">Status</th>
            </tr></thead>
            <tbody>
              {(bom.lines || []).map(line => {
                const ok = line.stock >= line.required_qty;
                return (
                  <tr key={line.id} className="border-b last:border-0">
                    <td className="px-4 py-2 font-mono text-xs text-gray-400">{line.part_id}</td>
                    <td className="px-4 py-2">{line.part_name}</td>
                    <td className="px-4 py-2">{line.required_qty}</td>
                    <td className="px-4 py-2">{line.stock}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${ok ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {ok ? 'Enough' : 'Short'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function BomForm({ initial, products, parts, onSave, onClose }) {
  const [productId, setProductId] = useState(initial?.product_id || '');
  const [name, setName] = useState(initial?.name || '');
  const [lines, setLines] = useState(initial?.lines?.map(l => ({ part_id: l.part_id, qty: l.required_qty })) || [{ part_id: '', qty: 1 }]);

  function addLine() { setLines(l => [...l, { part_id: '', qty: 1 }]); }
  function removeLine(i) { setLines(l => l.filter((_, idx) => idx !== i)); }
  function updateLine(i, k, v) { setLines(l => l.map((item, idx) => idx === i ? { ...item, [k]: v } : item)); }

  function handleSubmit(e) {
    e.preventDefault();
    onSave({ product_id: productId, name, lines: lines.filter(l => l.part_id) });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2">
          <span className="text-sm font-medium">Product *</span>
          <select className="mt-1 block w-full border rounded px-3 py-1.5 text-sm" value={productId} onChange={e => setProductId(e.target.value)} required>
            <option value="">Select product...</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
          </select>
        </label>
        <label className="col-span-2">
          <span className="text-sm font-medium">BOM Name *</span>
          <input className="mt-1 block w-full border rounded px-3 py-1.5 text-sm" value={name} onChange={e => setName(e.target.value)} required />
        </label>
      </div>

      <div>
        <div className="text-sm font-medium mb-2">Components</div>
        <div className="space-y-2">
          {lines.map((line, i) => (
            <div key={i} className="flex gap-2 items-center">
              <select
                className="flex-1 border rounded px-2 py-1.5 text-sm"
                value={line.part_id}
                onChange={e => updateLine(i, 'part_id', e.target.value)}
              >
                <option value="">Select part...</option>
                {parts.map(p => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
              </select>
              <NumberInput
                min={1}
                className="w-20 border rounded px-2 py-2 text-base"
                value={line.qty}
                onChange={v => updateLine(i, 'qty', v)}
              />
              <button type="button" className="text-red-500 hover:text-red-700 px-1" onClick={() => removeLine(i)}>×</button>
            </div>
          ))}
        </div>
        <button type="button" className="mt-2 text-sm text-blue-600 hover:underline" onClick={addLine}>+ Add component</button>
      </div>

      <div className="flex gap-2 justify-end pt-2">
        <button type="button" onClick={onClose} className="px-4 py-1.5 text-sm border rounded">Cancel</button>
        <button type="submit" className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded">Save BOM</button>
      </div>
    </form>
  );
}

export default function BOMs() {
  const [boms, setBoms] = useState([]);
  const [products, setProducts] = useState([]);
  const [parts, setParts] = useState([]);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => { load(); }, []);

  async function load() {
    const [b, p, pr] = await Promise.all([api.getBoms(), api.getParts(), api.getProducts()]);
    setBoms(b);
    setParts(p);
    setProducts(pr);
  }

  async function saveBom(data) {
    try {
      if (modal?.data?.id) {
        await api.updateBom(modal.data.id, data);
        setToast({ message: 'BOM updated', type: 'success' });
      } else {
        await api.createBom(data);
        setToast({ message: 'BOM created', type: 'success' });
      }
      setModal(null);
      load();
    } catch (e) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  async function deleteBom(id) {
    if (!confirm('Delete this BOM?')) return;
    try {
      await api.deleteBom(id);
      setToast({ message: 'BOM deleted', type: 'info' });
      load();
    } catch (e) {
      setToast({ message: e.message, type: 'error' });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Bills of Materials</h1>
        <button className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700" onClick={() => setModal({ type: 'create' })}>
          + Create BOM
        </button>
      </div>

      <div className="space-y-3">
        {boms.length === 0 ? (
          <div className="text-gray-400 text-sm text-center py-12 bg-white rounded-lg border">No BOMs yet</div>
        ) : (
          boms.map(bom => (
            <BomCard key={bom.id} bom={bom} onEdit={b => setModal({ type: 'edit', data: b })} onDelete={deleteBom} />
          ))
        )}
      </div>

      {(modal?.type === 'create' || modal?.type === 'edit') && (
        <Modal title={modal.type === 'edit' ? 'Edit BOM' : 'Create BOM'} onClose={() => setModal(null)}>
          <BomForm
            initial={modal.data}
            products={products}
            parts={parts}
            onSave={saveBom}
            onClose={() => setModal(null)}
          />
        </Modal>
      )}

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}
