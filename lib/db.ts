import Database from "better-sqlite3";
import fs from "fs";
import os from "os";
import path from "path";

const DB_PATH =
  process.env.DB_PATH ?? path.join(os.homedir(), "KEPA_data", "kepa.db");

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

function open() {
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
        CREATE TABLE IF NOT EXISTS users (
      id             TEXT PRIMARY KEY,
      email          TEXT NOT NULL UNIQUE,
      password_hash  TEXT NOT NULL,
      role           TEXT NOT NULL DEFAULT 'customer',
      created_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );
    
    CREATE TABLE IF NOT EXISTS products (
      id              TEXT PRIMARY KEY,
      title           TEXT NOT NULL,
      description     TEXT,
      price           REAL NOT NULL,
      old_price       REAL,
      sale            INTEGER NOT NULL DEFAULT 0,

      stock           INTEGER NOT NULL DEFAULT 1,
      made_to_order   INTEGER NOT NULL DEFAULT 0,
      personalizable  INTEGER NOT NULL DEFAULT 0,

      type            TEXT NOT NULL,
      occasions       TEXT NOT NULL DEFAULT '[]',
      woods           TEXT NOT NULL DEFAULT '[]',
      colors          TEXT NOT NULL DEFAULT '[]',
      candle_type     TEXT,

      height_cm       REAL,
      width_cm        REAL,
      depth_cm        REAL,
      diameter_cm     REAL,

      created_at      TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_type ON products(type);

    CREATE TABLE IF NOT EXISTS product_images (
      id          TEXT PRIMARY KEY,
      product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      position    INTEGER NOT NULL DEFAULT 0,
      alt         TEXT,
      path        TEXT NOT NULL,
      thumb_path  TEXT NOT NULL,
      width       INTEGER,
      height      INTEGER,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_images_product
      ON product_images(product_id, position);
  `);

  return db;
}

// Reuse one connection (important in dev, where files reload often).
const globalForDb = globalThis as unknown as { db?: Database.Database };

export const db = globalForDb.db ?? open();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}