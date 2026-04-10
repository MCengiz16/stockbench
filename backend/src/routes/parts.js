const express = require('express');
const router = express.Router();
const { getDb } = require('../db/init');
const { nextPartId } = require('../utils/ids');

router.get('/', (req, res) => {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (req.query.search) {
    conditions.push("(p.name LIKE ? OR p.id LIKE ? OR p.category LIKE ?)");
    const s = `%${req.query.search}%`;
    params.push(s, s, s);
  }
  if (req.query.low_stock === 'true') {
    conditions.push('p.qty <= p.min_qty');
  }

  const where = conditions.length ? ' WHERE ' + conditions.join(' AND ') : '';

  // days_of_stock: based on average daily part consumption from fulfilled orders in last 30 days
  const query = `
    WITH consumed AS (
      SELECT
        bl.part_id,
        SUM(o.qty * bl.qty) AS total_consumed
      FROM orders o
      JOIN boms b ON b.product_id = o.product_id
      JOIN bom_lines bl ON bl.bom_id = b.id
      WHERE o.status = 'Fulfilled'
        AND o.order_date >= datetime('now', '-30 days')
      GROUP BY bl.part_id
    )
    SELECT
      p.*,
      COALESCE(c.total_consumed, 0) AS consumed_30d,
      CASE
        WHEN COALESCE(c.total_consumed, 0) = 0 THEN NULL
        ELSE CAST(ROUND(p.qty / (c.total_consumed / 30.0)) AS INTEGER)
      END AS days_of_stock,
      (SELECT json_group_array(json_object('bom', b.name, 'product', pr.name))
       FROM bom_lines bl2
       JOIN boms b ON b.id = bl2.bom_id
       JOIN products pr ON pr.id = b.product_id
       WHERE bl2.part_id = p.id) AS bom_usage
    FROM parts p
    LEFT JOIN consumed c ON c.part_id = p.id
    ${where}
    ORDER BY p.id
  `;

  const rows = db.prepare(query).all(...params);
  res.json(rows.map(r => ({ ...r, bom_usage: r.bom_usage ? JSON.parse(r.bom_usage) : [] })));
});

router.get('/:id', (req, res) => {
  const part = getDb().prepare('SELECT * FROM parts WHERE id = ?').get(req.params.id);
  if (!part) return res.status(404).json({ error: 'Part not found' });
  res.json(part);
});

router.post('/', (req, res) => {
  const db = getDb();
  const { name, category, qty = 0, unit = 'pcs', min_qty = 0, cost = 0 } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  const id = nextPartId();
  db.prepare(
    'INSERT INTO parts (id, name, category, qty, unit, min_qty, cost) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, name, category || null, qty, unit, min_qty, cost);

  res.status(201).json(db.prepare('SELECT * FROM parts WHERE id = ?').get(id));
});

router.put('/:id', (req, res) => {
  const db = getDb();
  const part = db.prepare('SELECT * FROM parts WHERE id = ?').get(req.params.id);
  if (!part) return res.status(404).json({ error: 'Part not found' });

  const { name, category, qty, unit, min_qty, cost } = req.body;
  db.prepare(
    `UPDATE parts SET
      name = COALESCE(?, name),
      category = COALESCE(?, category),
      qty = COALESCE(?, qty),
      unit = COALESCE(?, unit),
      min_qty = COALESCE(?, min_qty),
      cost = COALESCE(?, cost),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`
  ).run(name ?? null, category ?? null, qty ?? null, unit ?? null, min_qty ?? null, cost ?? null, req.params.id);

  res.json(db.prepare('SELECT * FROM parts WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  const part = db.prepare('SELECT * FROM parts WHERE id = ?').get(req.params.id);
  if (!part) return res.status(404).json({ error: 'Part not found' });

  db.transaction(() => {
    db.prepare('DELETE FROM bom_lines WHERE part_id = ?').run(req.params.id);
    db.prepare('DELETE FROM boms WHERE id NOT IN (SELECT DISTINCT bom_id FROM bom_lines)').run();
    db.prepare('DELETE FROM parts WHERE id = ?').run(req.params.id);
  })();

  res.json({ success: true });
});

module.exports = router;
