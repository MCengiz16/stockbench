const { getDb } = require('../db/init');

function nextId(table, prefix, startNum) {
  const db = getDb();
  const row = db.prepare(`SELECT id FROM ${table} ORDER BY id DESC LIMIT 1`).get();
  if (!row) return `${prefix}${startNum}`;
  const num = parseInt(row.id.replace(prefix, ''), 10);
  return `${prefix}${num + 1}`;
}

module.exports = {
  nextPartId: () => nextId('parts', 'P-', 1001),
  nextProductId: () => nextId('products', 'FG-', 2001),
  nextBomId: () => nextId('boms', 'BOM-', 3001),
  nextOrderId: () => nextId('orders', 'ORD-', 5001),
  nextBuildId: () => nextId('builds', 'BLD-', 4001),
  nextSupplyId: () => nextId('supplies', 'SUP-', 6001),
};
