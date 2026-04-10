const express = require('express');
const router = express.Router();
const { getDb } = require('../db/init');
const { nextSupplyId } = require('../utils/ids');

router.get('/', (req, res) => {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (req.query.search) {
    conditions.push('(name LIKE ? OR id LIKE ?)');
    const s = `%${req.query.search}%`;
    params.push(s, s);
  }
  if (req.query.low_stock === 'true') {
    conditions.push('qty <= min_qty');
  }

  const where = conditions.length ? ' WHERE ' + conditions.join(' AND ') : '';
  res.json(db.prepare(`SELECT * FROM supplies${where} ORDER BY name`).all(...params));
});

router.get('/:id', (req, res) => {
  const item = getDb().prepare('SELECT * FROM supplies WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Supply not found' });
  res.json(item);
});

router.post('/', (req, res) => {
  const db = getDb();
  const { name, qty = 0, unit = 'pcs', min_qty = 0, cost = 0, notes } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  const id = nextSupplyId();
  db.prepare(
    'INSERT INTO supplies (id, name, qty, unit, min_qty, cost, notes) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, name, qty, unit, min_qty, cost, notes || null);

  res.status(201).json(db.prepare('SELECT * FROM supplies WHERE id = ?').get(id));
});

router.put('/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM supplies WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Supply not found' });

  const { name, qty, unit, min_qty, cost, notes } = req.body;
  db.prepare(`
    UPDATE supplies SET
      name = COALESCE(?, name),
      qty = COALESCE(?, qty),
      unit = COALESCE(?, unit),
      min_qty = COALESCE(?, min_qty),
      cost = COALESCE(?, cost),
      notes = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(name ?? null, qty ?? null, unit ?? null, min_qty ?? null, cost ?? null, notes ?? item.notes, req.params.id);

  res.json(db.prepare('SELECT * FROM supplies WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM supplies WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Supply not found' });
  db.prepare('DELETE FROM supplies WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
