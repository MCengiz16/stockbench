const express = require('express');
const router = express.Router();
const { getDb } = require('../db/init');
const { nextOrderId } = require('../utils/ids');

router.get('/', (req, res) => {
  const db = getDb();
  let query = 'SELECT * FROM orders';
  const params = [];
  const conditions = [];

  if (req.query.source) {
    conditions.push('source = ?');
    params.push(req.query.source);
  }
  if (req.query.search) {
    conditions.push('(product_name LIKE ? OR customer_name LIKE ? OR id LIKE ?)');
    const s = `%${req.query.search}%`;
    params.push(s, s, s);
  }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY order_date DESC';

  res.json(db.prepare(query).all(...params));
});

// POST / — manually enter a sale; immediately deducts from product stock
router.post('/', (req, res) => {
  const db = getDb();
  const { source, product_id, qty, customer_name, order_date } = req.body;

  if (!source || !['Shopify', 'Amazon', 'Other'].includes(source)) {
    return res.status(400).json({ error: 'source must be Shopify, Amazon, or Other' });
  }
  if (!product_id) return res.status(400).json({ error: 'product_id is required' });
  if (!qty || qty < 1) return res.status(400).json({ error: 'qty must be at least 1' });

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const id = nextOrderId();
  const date = order_date || new Date().toISOString();

  db.transaction(() => {
    db.prepare(
      'INSERT INTO orders (id, source, product_id, product_name, qty, customer_name, status, order_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, source, product_id, product.name, qty, customer_name || null, 'Fulfilled', date);

    db.prepare(
      'UPDATE products SET qty = qty - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run(qty, product_id);
  })();

  res.status(201).json(db.prepare('SELECT * FROM orders WHERE id = ?').get(id));
});

// DELETE — remove an order and restore product stock
router.delete('/:id', (req, res) => {
  const db = getDb();
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  db.transaction(() => {
    if (order.product_id) {
      db.prepare(
        'UPDATE products SET qty = qty + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      ).run(order.qty, order.product_id);
    }
    db.prepare('DELETE FROM orders WHERE id = ?').run(order.id);
  })();

  res.json({ success: true });
});

module.exports = router;
