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

export interface ProductVariant {
  id: string;
  name: string;
  stock: number;
  position: number;
  imageId: string | null;
}

export interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  oldPrice: number | null;
  sale: boolean;

  // Pri izdelkih z možnostmi je zaloga vsota zalog vseh možnosti.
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

  optionLabel: string | null;
  variants: ProductVariant[];

  imageList: ProductImage[];

  // ZAČASNA združljivost z obstoječimi komponentami
  images: string[];
  color: string | null;
  size: string | null;

  createdAt: Date;
  updatedAt: Date;
}

/* ───────── vrstice iz SQLite ───────── */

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
  option_label: string | null;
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

interface VariantRow {
  id: string;
  product_id: string;
  position: number;
  name: string;
  stock: number;
  image_id: string | null;
}

/* ───────── pomožne funkcije ───────── */

function parseList(json: string): string[] {
  try {
    const value = JSON.parse(json);
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

// datetime('now') v SQLite je UTC brez "Z".
function parseDate(value: string): Date {
  return new Date(value.replace(" ", "T") + "Z");
}

function groupBy<T extends { product_id: string }>(rows: T[]): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const row of rows) {
    const list = map.get(row.product_id) ?? [];
    list.push(row);
    map.set(row.product_id, list);
  }
  return map;
}

function toProduct(
  row: ProductRow,
  imageRows: ImageRow[],
  variantRows: VariantRow[]
): Product {
  const imageList: ProductImage[] = imageRows.map((i) => ({
    id: i.id,
    position: i.position,
    alt: i.alt,
    path: i.path,
    thumbPath: i.thumb_path,
    width: i.width,
    height: i.height,
  }));

  const variants: ProductVariant[] = variantRows.map((v) => ({
    id: v.id,
    name: v.name,
    stock: v.stock,
    position: v.position,
    imageId: v.image_id,
  }));

  const madeToOrder = row.made_to_order === 1;
  const colors = parseList(row.colors);

  const stock =
    variants.length > 0 && !madeToOrder
      ? variants.reduce((sum, v) => sum + v.stock, 0)
      : row.stock;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    oldPrice: row.old_price,
    sale: row.sale === 1,

    stock,
    madeToOrder,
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

    optionLabel: variants.length > 0 ? row.option_label : null,
    variants,

    imageList,
    images: imageList.map((i) => i.path),
    color: colors.join(", ") || null,
    size: null,

    createdAt: parseDate(row.created_at),
    updatedAt: parseDate(row.updated_at),
  };
}

// Slike in možnosti za vse izdelke naloži z enim poizvedbo na tabelo.
function attachRelations(rows: ProductRow[]): Product[] {
  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");

  const imageRows = db
    .prepare(
      `SELECT * FROM product_images
       WHERE product_id IN (${placeholders}) ORDER BY position ASC`
    )
    .all(...ids) as ImageRow[];

  const variantRows = db
    .prepare(
      `SELECT * FROM product_variants
       WHERE product_id IN (${placeholders}) ORDER BY position ASC`
    )
    .all(...ids) as VariantRow[];

  const imagesBy = groupBy(imageRows);
  const variantsBy = groupBy(variantRows);

  return rows.map((row) =>
    toProduct(row, imagesBy.get(row.id) ?? [], variantsBy.get(row.id) ?? [])
  );
}

/* ───────── poizvedbe ───────── */

export async function getAllProducts(): Promise<Product[]> {
  const rows = db
    .prepare("SELECT * FROM products ORDER BY created_at DESC")
    .all() as ProductRow[];
  return attachRelations(rows);
}

export async function getProductById(id: string): Promise<Product | null> {
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as
    | ProductRow
    | undefined;
  return row ? attachRelations([row])[0] : null;
}

export async function getProductsByType(type: string): Promise<Product[]> {
  const rows = db
    .prepare("SELECT * FROM products WHERE type = ? ORDER BY created_at DESC")
    .all(type) as ProductRow[];
  return attachRelations(rows);
}

export async function getProductsByOccasion(
  occasion: string
): Promise<Product[]> {
  const rows = db
    .prepare(
      `SELECT * FROM products
       WHERE EXISTS (SELECT 1 FROM json_each(products.occasions) WHERE value = ?)
       ORDER BY created_at DESC`
    )
    .all(occasion) as ProductRow[];
  return attachRelations(rows);
}

export async function getSaleProducts(): Promise<Product[]> {
  const rows = db
    .prepare("SELECT * FROM products WHERE sale = 1 ORDER BY created_at DESC")
    .all() as ProductRow[];
  return attachRelations(rows);
}