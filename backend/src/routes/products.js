const express = require('express');
const router = express.Router();
const { getDb } = require('../db/init');
const { nextProductId } = require('../utils/ids');

function calcMaxBuildable(db, productId) {
  const bom = db.prepare('SELECT id FROM boms WHERE product_id = ?').get(productId);
  if (!bom) return null;

  const lines = db.prepare(
    'SELECT bl.qty as required, p.qty as stock FROM bom_lines bl JOIN parts p ON p.id = bl.part_id WHERE bl.bom_id = ?'
  ).all(bom.id);

  if (!lines.length) return null;
  return Math.min(...lines.map(l => Math.floor(l.stock / l.required)));
}

router.get('/', (req, res) => {
  const db = getDb();
  let query = 'SELECT * FROM products';
  const params = [];
  const conditions = [];

  if (req.query.search) {
    conditions.push('(name LIKE ? OR id LIKE ? OR sku LIKE ?)');
    const s = `%${req.query.search}%`;
    params.push(s, s, s);
  }
  if (req.query.low_stock === 'true') {
    conditions.push('qty <= min_qty');
  }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY id';

  const products = db.prepare(query).all(...params);
  res.json(products.map(p => ({ ...p, max_buildable: calcMaxBuildable(db, p.id) })));
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ ...product, max_buildable: calcMaxBuildable(db, product.id) });
});

router.post('/', (req, res) => {
  const db = getDb();
  const { name, category, qty = 0, unit = 'pcs', min_qty = 0, price = 0, sku } = req.body;
  if (!name || !category) return res.status(400).json({ error: 'name and category are required' });

  const id = nextProductId();
  db.prepare(
    'INSERT INTO products (id, name, category, qty, unit, min_qty, price, sku) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, name, category, qty, unit, min_qty, price, sku ?? null);

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.status(201).json({ ...product, max_buildable: calcMaxBuildable(db, id) });
});

router.put('/:id', (req, res) => {
  const db = getDb();
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const { name, category, qty, unit, min_qty, price, sku } = req.body;
  db.prepare(
    `UPDATE products SET
      name = COALESCE(?, name),
      category = COALESCE(?, category),
      qty = COALESCE(?, qty),
      unit = COALESCE(?, unit),
      min_qty = COALESCE(?, min_qty),
      price = COALESCE(?, price),
      sku = COALESCE(?, sku),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`
  ).run(name ?? null, category ?? null, qty ?? null, unit ?? null, min_qty ?? null, price ?? null, sku ?? null, req.params.id);

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json({ ...updated, max_buildable: calcMaxBuildable(db, req.params.id) });
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  // Cleanly remove product but preserve historical orders/builds (FK becomes NULL,
  // product_name column keeps the historical name).
  const tx = db.transaction(() => {
    // Drop BOM lines for this product's BOMs first (cascade should handle bom_lines, but be explicit)
    const boms = db.prepare('SELECT id FROM boms WHERE product_id = ?').all(req.params.id);
    for (const b of boms) {
      db.prepare('DELETE FROM bom_lines WHERE bom_id = ?').run(b.id);
    }
    db.prepare('DELETE FROM boms WHERE product_id = ?').run(req.params.id);
    db.prepare('UPDATE orders SET product_id = NULL WHERE product_id = ?').run(req.params.id);
    db.prepare('UPDATE builds SET product_id = NULL WHERE product_id = ?').run(req.params.id);
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  });
  tx();

  res.json({ success: true });
});

module.exports = router;
