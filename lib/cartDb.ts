import { db } from "./db";

export const MAX_LINE_QTY = 99;

export interface CartItem {
  productId: string;
  variantId: string | null;
  qty: number;
}

interface CartRow {
  product_id: string;
  variant_id: string;
  qty: number;
}

export function getCartItems(userId: string): CartItem[] {
  const rows = db
    .prepare(
      "SELECT product_id, variant_id, qty FROM cart_items WHERE user_id = ? ORDER BY rowid"
    )
    .all(userId) as CartRow[];

  return rows.map((r) => ({
    productId: r.product_id,
    variantId: r.variant_id || null,
    qty: r.qty,
  }));
}

export function countCart(userId: string): number {
  const row = db
    .prepare("SELECT COALESCE(SUM(qty), 0) AS n FROM cart_items WHERE user_id = ?")
    .get(userId) as { n: number };
  return row.n;
}

// Adds to the existing quantity, but never above `limit`.
export function addCartItem(
  userId: string,
  productId: string,
  variantId: string | null,
  qty: number,
  limit: number
): void {
  db.prepare(
    `INSERT INTO cart_items (user_id, product_id, variant_id, qty)
     VALUES (@userId, @productId, @variantId, @qty)
     ON CONFLICT(user_id, product_id, variant_id)
     DO UPDATE SET qty = MIN(cart_items.qty + excluded.qty, @limit)`
  ).run({ userId, productId, variantId: variantId ?? "", qty, limit });
}

export function setCartQty(
  userId: string,
  productId: string,
  variantId: string | null,
  qty: number
): void {
  db.prepare(
    `UPDATE cart_items SET qty = ?
     WHERE user_id = ? AND product_id = ? AND variant_id = ?`
  ).run(qty, userId, productId, variantId ?? "");
}

export function removeCartItem(
  userId: string,
  productId: string,
  variantId: string | null
): void {
  db.prepare(
    "DELETE FROM cart_items WHERE user_id = ? AND product_id = ? AND variant_id = ?"
  ).run(userId, productId, variantId ?? "");
}

export function clearCart(userId: string): void {
  db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(userId);
}