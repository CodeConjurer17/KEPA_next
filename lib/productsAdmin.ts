import crypto from "crypto";
import { db } from "./db";
import type { ProductInput } from "./productInput";

// Pretvori v oblike, ki jih SQLite razume (seznami kot JSON, logične vrednosti kot 0/1).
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
       type, occasions, woods, colors, candle_type,
       height_cm, width_cm, depth_cm, diameter_cm
     ) VALUES (
       @id, @title, @description, @price, @old_price, @sale,
       @stock, @made_to_order, @personalizable,
       @type, @occasions, @woods, @colors, @candle_type,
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
         height_cm = @height_cm, width_cm = @width_cm,
         depth_cm = @depth_cm, diameter_cm = @diameter_cm,
         updated_at = datetime('now')
       WHERE id = @id`
    )
    .run({ id, ...toParams(input) });
  return result.changes > 0;
}

export function deleteProduct(id: string): void {
  // Vrstice v product_images se izbrišejo same (ON DELETE CASCADE).
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
}