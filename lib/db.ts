import Database from "better-sqlite3";
import fs from "fs";
import os from "os";
import path from "path";

// The database file lives OUTSIDE the repo, so git pull can never delete it.
const DB_PATH =
  process.env.DB_PATH ?? path.join(os.homedir(), "KEPA_data", "kepa.db");

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

// Adds a column to an existing table if it is missing (instead of migrations).
function addColumnIfMissing(
  db: Database.Database,
  table: string,
  column: string,
  definition: string
) {
  const columns = db.pragma(`table_info(${table})`) as { name: string }[];
  if (!columns.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function open() {
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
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
      option_label    TEXT,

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

    CREATE TABLE IF NOT EXISTS users (
      id             TEXT PRIMARY KEY,
      email          TEXT NOT NULL UNIQUE,
      password_hash  TEXT NOT NULL,
      role           TEXT NOT NULL DEFAULT 'customer',
      created_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id          TEXT PRIMARY KEY,
      product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      position    INTEGER NOT NULL DEFAULT 0,
      name        TEXT NOT NULL,
      stock       INTEGER NOT NULL DEFAULT 0,
      image_id    TEXT REFERENCES product_images(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_variants_product
      ON product_variants(product_id, position);

    -- Basket: one row per product (+ option) per user. variant_id is '' when there is no option.
    CREATE TABLE IF NOT EXISTS cart_items (
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      variant_id  TEXT NOT NULL DEFAULT '',
      qty         INTEGER NOT NULL DEFAULT 1,
      PRIMARY KEY (user_id, product_id, variant_id)
    );

    -- Orders (used in the next step). status: new, paid, shipped, completed, cancelled
    CREATE TABLE IF NOT EXISTS orders (
      id          TEXT PRIMARY KEY,
      user_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
      status      TEXT NOT NULL DEFAULT 'new',
      total       REAL NOT NULL,
      note        TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at);

    -- A copy of what was bought, so later price or title changes don't alter old orders.
    CREATE TABLE IF NOT EXISTS order_items (
      id             TEXT PRIMARY KEY,
      order_id       TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id     TEXT REFERENCES products(id) ON DELETE SET NULL,
      title          TEXT NOT NULL,
      variant_label  TEXT,
      price          REAL NOT NULL,
      qty            INTEGER NOT NULL
    );

    -- Ratings (used later): one rating per user per product.
    CREATE TABLE IF NOT EXISTS reviews (
      id          TEXT PRIMARY KEY,
      product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment     TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (product_id, user_id)
    );
  `);

  // For databases that already existed (e.g. on the server).
  addColumnIfMissing(db, "products", "option_label", "TEXT");

  return db;
}

// One connection (important in dev, where files reload often).
const globalForDb = globalThis as unknown as { db?: Database.Database };

export const db = globalForDb.db ?? open();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}