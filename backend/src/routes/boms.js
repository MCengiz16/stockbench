const express = require('express');
const router = express.Router();
const { getDb } = require('../db/init');
const { nextBomId } = require('../utils/ids');

function getBomWithLines(db, bomId) {
  const bom = db.prepare('SELECT b.*, p.name as product_name FROM boms b JOIN products p ON p.id = b.product_id WHERE b.id = ?').get(bomId);
  if (!bom) return null;

  const lines = db.prepare(
    `SELECT bl.id, bl.part_id, bl.qty as required_qty, p.name as part_name, p.qty as stock, p.unit
     FROM bom_lines bl
     JOIN parts p ON p.id = bl.part_id
     WHERE bl.bom_id = ?`
  ).all(bomId);

  const max_buildable = lines.length
    ? Math.min(...lines.map(l => Math.floor(l.stock / l.required_qty)))
    : null;

  return { ...bom, lines, max_buildable };
}

router.get('/', (req, res) => {
  const db = getDb();
  const boms = db.prepare('SELECT id FROM boms ORDER BY id').all();
  res.json(boms.map(b => getBomWithLines(db, b.id)));
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const bom = getBomWithLines(db, req.params.id);
  if (!bom) return res.status(404).json({ error: 'BOM not found' });
  res.json(bom);
});

router.post('/', (req, res) => {
  const db = getDb();
  const { product_id, name, lines = [] } = req.body;
  if (!product_id || !name) return res.status(400).json({ error: 'product_id and name are required' });

  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(product_id);
  if (!product) return res.status(400).json({ error: 'Product not found' });

  const id = nextBomId();

  db.transaction(() => {
    db.prepare('INSERT INTO boms (id, product_id, name) VALUES (?, ?, ?)').run(id, product_id, name);
    const insertLine = db.prepare('INSERT INTO bom_lines (bom_id, part_id, qty) VALUES (?, ?, ?)');
    for (const line of lines) {
      insertLine.run(id, line.part_id, line.qty);
    }
  })();

  res.status(201).json(getBomWithLines(db, id));
});

router.put('/:id', (req, res) => {
  const db = getDb();
  const bom = db.prepare('SELECT id FROM boms WHERE id = ?').get(req.params.id);
  if (!bom) return res.status(404).json({ error: 'BOM not found' });

  const { name, lines } = req.body;

  db.transaction(() => {
    if (name) db.prepare('UPDATE boms SET name = ? WHERE id = ?').run(name, req.params.id);
    if (lines) {
      db.prepare('DELETE FROM bom_lines WHERE bom_id = ?').run(req.params.id);
      const insertLine = db.prepare('INSERT INTO bom_lines (bom_id, part_id, qty) VALUES (?, ?, ?)');
      for (const line of lines) {
        insertLine.run(req.params.id, line.part_id, line.qty);
      }
    }
  })();

  res.json(getBomWithLines(db, req.params.id));
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  const bom = db.prepare('SELECT id FROM boms WHERE id = ?').get(req.params.id);
  if (!bom) return res.status(404).json({ error: 'BOM not found' });
  db.prepare('DELETE FROM boms WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
