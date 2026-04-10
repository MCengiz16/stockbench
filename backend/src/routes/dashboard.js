const express = require('express');
const router = express.Router();
const { getDb } = require('../db/init');

router.get('/', (req, res) => {
  const db = getDb();

  const today = new Date().toISOString().slice(0, 10);

  const total_orders_today = db.prepare("SELECT COALESCE(SUM(qty), 0) as c FROM orders WHERE DATE(order_date) = ?").get(today).c;
  const total_orders_30d = db.prepare("SELECT COALESCE(SUM(qty), 0) as c FROM orders WHERE order_date >= datetime('now', '-30 days')").get().c;

  const low_stock_parts = db.prepare('SELECT * FROM parts WHERE qty <= min_qty ORDER BY (qty * 1.0 / NULLIF(min_qty, 0)) ASC').all();
  const low_stock_products = db.prepare('SELECT * FROM products WHERE qty <= min_qty ORDER BY (qty * 1.0 / NULLIF(min_qty, 0)) ASC').all();

  const recent_orders = db.prepare('SELECT * FROM orders ORDER BY order_date DESC LIMIT 10').all();
  const recent_builds = db.prepare('SELECT * FROM builds ORDER BY built_at DESC LIMIT 5').all();

  const inventory_value = db.prepare('SELECT COALESCE(SUM(qty * cost), 0) as v FROM parts').get().v;

  // Parts with critically low days of stock (< 14 days)
  const critical_parts = db.prepare(`
    WITH consumed AS (
      SELECT bl.part_id, SUM(o.qty * bl.qty) AS total_consumed
      FROM orders o
      JOIN boms b ON b.product_id = o.product_id
      JOIN bom_lines bl ON bl.bom_id = b.id
      WHERE o.status = 'Fulfilled' AND o.order_date >= datetime('now', '-30 days')
      GROUP BY bl.part_id
    )
    SELECT p.id, p.name, p.qty, p.min_qty,
      CAST(ROUND(p.qty / (c.total_consumed / 30.0)) AS INTEGER) AS days_of_stock
    FROM parts p
    JOIN consumed c ON c.part_id = p.id
    WHERE ROUND(p.qty / (c.total_consumed / 30.0)) < 14
    ORDER BY days_of_stock ASC
    LIMIT 5
  `).all();

  res.json({
    total_orders_today,
    total_orders_30d,
    low_stock_parts,
    low_stock_products,
    critical_parts,
    recent_orders,
    recent_builds,
    inventory_value,
  });
});

module.exports = router;
