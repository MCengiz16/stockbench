const express = require('express');
const router = express.Router();
const { getDb } = require('../db/init');
const { nextBuildId } = require('../utils/ids');

router.get('/', (req, res) => {
  const db = getDb();
  res.json(db.prepare('SELECT * FROM builds ORDER BY built_at DESC').all());
});

router.post('/', (req, res) => {
  const db = getDb();
  const { product_id, qty, notes } = req.body;
  if (!product_id || !qty || qty < 1) return res.status(400).json({ error: 'product_id and qty (>0) are required' });

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const bom = db.prepare('SELECT id FROM boms WHERE product_id = ?').get(product_id);
  if (!bom) return res.status(400).json({ error: 'No BOM found for this product' });

  const lines = db.prepare(
    'SELECT bl.part_id, bl.qty as required_per_unit, p.name as part_name, p.qty as stock FROM bom_lines bl JOIN parts p ON p.id = bl.part_id WHERE bl.bom_id = ?'
  ).all(bom.id);

  // Check stock
  const shortages = [];
  for (const line of lines) {
    const needed = line.required_per_unit * qty;
    if (line.stock < needed) {
      shortages.push({
        part_id: line.part_id,
        part_name: line.part_name,
        needed,
        available: line.stock,
        short: needed - line.stock,
      });
    }
  }

  if (shortages.length > 0) {
    return res.status(400).json({ error: 'Insufficient parts for this build', shortages });
  }

  const buildId = nextBuildId();

  const build = db.transaction(() => {
    for (const line of lines) {
      db.prepare('UPDATE parts SET qty = qty - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(line.required_per_unit * qty, line.part_id);
    }
    db.prepare('UPDATE products SET qty = qty + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(qty, product_id);
    db.prepare('INSERT INTO builds (id, product_id, product_name, qty, notes) VALUES (?, ?, ?, ?, ?)')
      .run(buildId, product_id, product.name, qty, notes ?? null);
    return db.prepare('SELECT * FROM builds WHERE id = ?').get(buildId);
  })();

  // Return build + updated stock
  const updatedParts = lines.map(l => db.prepare('SELECT id, name, qty FROM parts WHERE id = ?').get(l.part_id));
  const updatedProduct = db.prepare('SELECT id, name, qty FROM products WHERE id = ?').get(product_id);

  res.status(201).json({ build, updated_parts: updatedParts, updated_product: updatedProduct });
});

module.exports = router;
