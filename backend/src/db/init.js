const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const seed = require('./seed');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/stockbench.db');

let db;

function getDb() {
  if (!db) {
    const isNew = !fs.existsSync(DB_PATH);
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    db.exec(schema);

    // Migration: make parts.category nullable if it was NOT NULL
    const partsCols = db.prepare('PRAGMA table_info(parts)').all();
    const catCol = partsCols.find(c => c.name === 'category');
    if (catCol && catCol.notnull === 1) {
      db.pragma('foreign_keys = OFF');
      db.exec(`
        CREATE TABLE parts_new (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT,
          qty INTEGER NOT NULL DEFAULT 0,
          unit TEXT NOT NULL DEFAULT 'pcs',
          min_qty INTEGER NOT NULL DEFAULT 0,
          cost REAL NOT NULL DEFAULT 0,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        INSERT INTO parts_new SELECT id, name, category, qty, unit, min_qty, cost, updated_at FROM parts;
        DROP TABLE parts;
        ALTER TABLE parts_new RENAME TO parts;
      `);
      db.pragma('foreign_keys = ON');
    }

    // Migration: make builds.product_id nullable so we can delete products without losing build history
    const buildsCols = db.prepare('PRAGMA table_info(builds)').all();
    const buildPidCol = buildsCols.find(c => c.name === 'product_id');
    if (buildPidCol && buildPidCol.notnull === 1) {
      db.pragma('foreign_keys = OFF');
      db.exec(`
        CREATE TABLE builds_new (
          id TEXT PRIMARY KEY,
          product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
          product_name TEXT NOT NULL,
          qty INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'Completed',
          built_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          notes TEXT
        );
        INSERT INTO builds_new SELECT id, product_id, product_name, qty, status, built_at, notes FROM builds;
        DROP TABLE builds;
        ALTER TABLE builds_new RENAME TO builds;
      `);
      db.pragma('foreign_keys = ON');
    }

    if (isNew) {
      seed(db);
    }
  }
  return db;
}

module.exports = { getDb };
