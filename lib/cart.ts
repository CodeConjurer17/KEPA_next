import { getCartItems, MAX_LINE_QTY } from "./cartDb";
import { getProductById } from "./products";

export interface CartLine {
  key: string;
  productId: string;
  variantId: string | null;
  qty: number;
  missing: boolean; // product or option no longer exists
  title: string;
  variantLabel: string | null; // e.g. "Barva: Rdeča"
  price: number;
  imagePath: string | null;
  maxQty: number | null; // null = no limit (made to order)
  available: boolean;
}

// Current data (price, stock, image) for everything in the user's basket.
export async function getCartLines(userId: string): Promise<CartLine[]> {
  const lines: CartLine[] = [];

  for (const item of getCartItems(userId)) {
    const key = `${item.productId}:${item.variantId ?? ""}`;
    const missing: CartLine = {
      key,
      productId: item.productId,
      variantId: item.variantId,
      qty: item.qty,
      missing: true,
      title: "",
      variantLabel: null,
      price: 0,
      imagePath: null,
      maxQty: 0,
      available: false,
    };

    const product = await getProductById(item.productId);
    if (!product) {
      lines.push(missing);
      continue;
    }

    let variant = null;
    if (product.variants.length > 0) {
      variant = product.variants.find((v) => v.id === item.variantId) ?? null;
      if (!variant) {
        lines.push(missing);
        continue;
      }
    }

    const stock = variant ? variant.stock : product.stock;
    const image =
      (variant?.imageId
        ? product.imageList.find((i) => i.id === variant.imageId)
        : null) ?? product.imageList[0];

    lines.push({
      key,
      productId: product.id,
      variantId: variant ? variant.id : null,
      qty: item.qty,
      missing: false,
      title: product.title,
      variantLabel: variant
        ? `${product.optionLabel ?? "Možnost"}: ${variant.name}`
        : null,
      price: product.price,
      imagePath: image?.thumbPath ?? null,
      maxQty: product.madeToOrder ? null : stock,
      available: product.madeToOrder || stock > 0,
    });
  }

  return lines;
}

export type AddLimit =
  | { ok: true; max: number } // largest quantity allowed in the basket
  | { ok: false; error: string };

// Checks that the product (and option) can be bought and how many pieces at most.
export async function getAddLimit(
  productId: string,
  variantId: string | null
): Promise<AddLimit> {
  const product = await getProductById(productId);
  if (!product) return { ok: false, error: "Izdelek ne obstaja več." };

  let stock = product.stock;
  if (product.variants.length > 0) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant) return { ok: false, error: "Izberite možnost izdelka." };
    stock = variant.stock;
  }

  if (product.madeToOrder) return { ok: true, max: MAX_LINE_QTY };
  if (stock <= 0) return { ok: false, error: "Izdelek je razprodan." };
  return { ok: true, max: Math.min(stock, MAX_LINE_QTY) };
}