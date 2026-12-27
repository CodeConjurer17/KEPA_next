import { db } from "./db";

export interface ProductImage {
  id: string;
  position: number;
  alt: string | null;
  path: string;
  thumbPath: string;
  width: number | null;
  height: number | null;
}

export interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  oldPrice: number | null;
  sale: boolean;

  stock: number;
  madeToOrder: boolean;
  personalizable: boolean;

  type: string;
  occasions: string[];
  woods: string[];
  colors: string[];
  candleType: string | null;

  heightCm: number | null;
  widthCm: number | null;
  depthCm: number | null;
  diameterCm: number | null;

  // New: full image records
  imageList: ProductImage[];

  // TEMPORARY compatibility with the existing components
  images: string[]; // paths only, cover image first
  color: string | null; // colors joined into one text
  size: string | null; // always null, replaced by the cm fields

  createdAt: Date;
  updatedAt: Date;
}

/* ───────── row types (what SQLite returns) ───────── */

interface ProductRow {
  id: string;
  title: string;
  description: string | null;
  price: number;
  old_price: number | null;
  sale: number;
  stock: number;
  made_to_order: number;
  personalizable: number;
  type: string;
  occasions: string;
  woods: string;
  colors: string;
  candle_type: string | null;
  height_cm: number | null;
  width_cm: number | null;
  depth_cm: number | null;
  diameter_cm: number | null;
  created_at: string;
  updated_at: string;
}

interface ImageRow {
  id: string;
  product_id: string;
  position: number;
  alt: string | null;
  path: string;
  thumb_path: string;
  width: number | null;
  height: number | null;
}

/* ───────── helpers ───────── */

function parseList(json: string): string[] {
  try {
    const value = JSON.parse(json);
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

// SQLite's datetime('now') is UTC without a "Z", so add it before parsing.
function parseDate(value: string): Date {
  return new Date(value.replace(" ", "T") + "Z");
}

function toProduct(row: ProductRow, imageRows: ImageRow[]): Product {
  const imageList: ProductImage[] = imageRows.map((i) => ({
    id: i.id,
    position: i.position,
    alt: i.alt,
    path: i.path,
    thumbPath: i.thumb_path,
    width: i.width,
    height: i.height,
  }));
  const colors = parseList(row.colors);

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    oldPrice: row.old_price,
    sale: row.sale === 1,

    stock: row.stock,
    madeToOrder: row.made_to_order === 1,
    personalizable: row.personalizable === 1,

    type: row.type,
    occasions: parseList(row.occasions),
    woods: parseList(row.woods),
    colors,
    candleType: row.candle_type,

    heightCm: row.height_cm,
    widthCm: row.width_cm,
    depthCm: row.depth_cm,
    diameterCm: row.diameter_cm,

    imageList,
    images: imageList.map((i) => i.path),
    color: colors.join(", ") || null,
    size: null,

    createdAt: parseDate(row.created_at),
    updatedAt: parseDate(row.updated_at),
  };
}

// Loads images for the given products in ONE query and attaches them.
function attachImages(rows: ProductRow[]): Product[] {
  if (rows.length === 0) return [];

  const placeholders = rows.map(() => "?").join(",");
  const imageRows = db
    .prepare(
      `SELECT * FROM product_images
       WHERE product_id IN (${placeholders})
       ORDER BY position ASC`
    )
    .all(...rows.map((r) => r.id)) as ImageRow[];

  const byProduct = new Map<string, ImageRow[]>();
  for (const img of imageRows) {
    const list = byProduct.get(img.product_id) ?? [];
    list.push(img);
    byProduct.set(img.product_id, list);
  }

  return rows.map((row) => toProduct(row, byProduct.get(row.id) ?? []));
}

/* ───────── queries (same names as before) ───────── */

export async function getAllProducts(): Promise<Product[]> {
  const rows = db
    .prepare("SELECT * FROM products ORDER BY created_at DESC")
    .all() as ProductRow[];
  return attachImages(rows);
}

export async function getProductById(id: string): Promise<Product | null> {
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as
    | ProductRow
    | undefined;
  return row ? attachImages([row])[0] : null;
}

export async function getProductsByType(type: string): Promise<Product[]> {
  const rows = db
    .prepare("SELECT * FROM products WHERE type = ? ORDER BY created_at DESC")
    .all(type) as ProductRow[];
  return attachImages(rows);
}

export async function getProductsByOccasion(
  occasion: string
): Promise<Product[]> {
  // occasions is stored as JSON text, so match it with SQLite's json_each.
  const rows = db
    .prepare(
      `SELECT * FROM products
       WHERE EXISTS (SELECT 1 FROM json_each(products.occasions) WHERE value = ?)
       ORDER BY created_at DESC`
    )
    .all(occasion) as ProductRow[];
  return attachImages(rows);
}

export async function getSaleProducts(): Promise<Product[]> {
  const rows = db
    .prepare("SELECT * FROM products WHERE sale = 1 ORDER BY created_at DESC")
    .all() as ProductRow[];
  return attachImages(rows);
}