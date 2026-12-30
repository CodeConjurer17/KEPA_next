import crypto from "crypto";
import { db } from "./db";
import type { ProductInput, VariantInput } from "./productInput";
import type { StoredImage } from "./uploads";

function toParams(input: ProductInput) {
  return {
    title: input.title,
    description: input.description,
    price: input.price,
    old_price: input.oldPrice,
    sale: input.sale ? 1 : 0,
    stock: input.stock,
    made_to_order: input.madeToOrder ? 1 : 0,
    personalizable: input.personalizable ? 1 : 0,
    type: input.type,
    occasions: JSON.stringify(input.occasions),
    woods: JSON.stringify(input.woods),
    colors: JSON.stringify(input.colors),
    candle_type: input.candleType,
    option_label: input.optionLabel,
    height_cm: input.heightCm,
    width_cm: input.widthCm,
    depth_cm: input.depthCm,
    diameter_cm: input.diameterCm,
  };
}

export function createProduct(input: ProductInput): string {
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO products (
       id, title, description, price, old_price, sale,
       stock, made_to_order, personalizable,
       type, occasions, woods, colors, candle_type, option_label,
       height_cm, width_cm, depth_cm, diameter_cm
     ) VALUES (
       @id, @title, @description, @price, @old_price, @sale,
       @stock, @made_to_order, @personalizable,
       @type, @occasions, @woods, @colors, @candle_type, @option_label,
       @height_cm, @width_cm, @depth_cm, @diameter_cm
     )`
  ).run({ id, ...toParams(input) });
  return id;
}

// Vrne false, če izdelek ne obstaja.
export function updateProduct(id: string, input: ProductInput): boolean {
  const result = db
    .prepare(
      `UPDATE products SET
         title = @title, description = @description, price = @price,
         old_price = @old_price, sale = @sale,
         stock = @stock, made_to_order = @made_to_order,
         personalizable = @personalizable,
         type = @type, occasions = @occasions, woods = @woods,
         colors = @colors, candle_type = @candle_type,
         option_label = @option_label,
         height_cm = @height_cm, width_cm = @width_cm,
         depth_cm = @depth_cm, diameter_cm = @diameter_cm,
         updated_at = datetime('now')
       WHERE id = @id`
    )
    .run({ id, ...toParams(input) });
  return result.changes > 0;
}

export function deleteProduct(id: string): void {
  // Vrstice v product_images in product_variants se izbrišejo same (ON DELETE CASCADE).
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
}

/* ───────── možnosti (barve, lesovi, oblike ...) ───────── */

// Uskladi možnosti v bazi s tistimi iz obrazca. Obstoječe možnosti obdržijo
// svoj ID (košarice v brskalnikih ostanejo veljavne), manjkajoče se izbrišejo.
export function syncVariants(productId: string, variants: VariantInput[]): void {
  const existingIds = new Set(
    (
      db
        .prepare("SELECT id FROM product_variants WHERE product_id = ?")
        .all(productId) as { id: string }[]
    ).map((r) => r.id)
  );

  const validImageIds = new Set(
    (
      db
        .prepare("SELECT id FROM product_images WHERE product_id = ?")
        .all(productId) as { id: string }[]
    ).map((r) => r.id)
  );

  const insert = db.prepare(
    `INSERT INTO product_variants (id, product_id, position, name, stock, image_id)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const update = db.prepare(
    `UPDATE product_variants
     SET position = ?, name = ?, stock = ?, image_id = ?
     WHERE id = ? AND product_id = ?`
  );
  const remove = db.prepare("DELETE FROM product_variants WHERE id = ?");

  db.transaction(() => {
    const keep = new Set<string>();

    variants.forEach((v, position) => {
      const imageId = v.imageId && validImageIds.has(v.imageId) ? v.imageId : null;

      if (v.id && existingIds.has(v.id)) {
        update.run(position, v.name, v.stock, imageId, v.id, productId);
        keep.add(v.id);
      } else {
        const id = crypto.randomUUID();
        insert.run(id, productId, position, v.name, v.stock, imageId);
        keep.add(id);
      }
    });

    for (const id of existingIds) {
      if (!keep.has(id)) remove.run(id);
    }
  })();
}

/* ───────── slike ───────── */

export function countImages(productId: string): number {
  const row = db
    .prepare("SELECT COUNT(*) AS n FROM product_images WHERE product_id = ?")
    .get(productId) as { n: number };
  return row.n;
}

// Nove slike gredo na konec; prva slika izdelka je naslovna.
export function addImages(productId: string, images: StoredImage[]): void {
  const { next } = db
    .prepare(
      "SELECT COALESCE(MAX(position), -1) + 1 AS next FROM product_images WHERE product_id = ?"
    )
    .get(productId) as { next: number };

  const insert = db.prepare(
    `INSERT INTO product_images
       (id, product_id, position, path, thumb_path, width, height)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  db.transaction(() => {
    images.forEach((img, i) => {
      insert.run(img.id, productId, next + i, img.path, img.thumbPath, img.width, img.height);
    });
  })();
}

// Izbriše vrstico in vrne poti datotek, da jih lahko izbrišemo z diska.
export function deleteImage(imageId: string): { paths: string[] } | null {
  const row = db
    .prepare("SELECT path, thumb_path FROM product_images WHERE id = ?")
    .get(imageId) as { path: string; thumb_path: string } | undefined;
  if (!row) return null;

  db.prepare("DELETE FROM product_images WHERE id = ?").run(imageId);
  return { paths: [row.path, row.thumb_path] };
}

// Izbrana slika postane naslovna (položaj 0), ostale se preštevilčijo.
export function makeCover(productId: string, imageId: string): void {
  const ids = (
    db
      .prepare("SELECT id FROM product_images WHERE product_id = ? ORDER BY position ASC")
      .all(productId) as { id: string }[]
  ).map((r) => r.id);

  if (!ids.includes(imageId)) return;

  const ordered = [imageId, ...ids.filter((id) => id !== imageId)];
  const update = db.prepare("UPDATE product_images SET position = ? WHERE id = ?");

  db.transaction(() => {
    ordered.forEach((id, i) => update.run(i, id));
  })();
}