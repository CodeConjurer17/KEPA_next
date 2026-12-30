"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { getAddLimit } from "@/lib/cart";
import {
  addCartItem,
  getCartItems,
  removeCartItem,
  setCartQty,
} from "@/lib/cartDb";

const norm = (v) => (typeof v === "string" && v !== "" ? v : null);

export async function addToCart(productId, variantId, qty) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, needLogin: true };

  const pid = String(productId ?? "");
  const vid = norm(variantId);
  const q = Math.floor(Number(qty));
  if (!pid || !(q >= 1)) return { ok: false, error: "Neveljavna količina." };

  const limit = await getAddLimit(pid, vid);
  if (!limit.ok) return { ok: false, error: limit.error };

  const existing =
    getCartItems(user.id).find(
      (i) => i.productId === pid && i.variantId === vid
    )?.qty ?? 0;

  if (existing >= limit.max) {
    return { ok: false, error: "V košarici imate že vse razpoložljive kose." };
  }

  addCartItem(user.id, pid, vid, Math.min(q, limit.max), limit.max);
  revalidatePath("/kosarica");
  return { ok: true };
}

export async function setQuantity(productId, variantId, qty) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, needLogin: true };

  const pid = String(productId ?? "");
  const vid = norm(variantId);
  const limit = await getAddLimit(pid, vid);
  if (!limit.ok) return { ok: false, error: limit.error };

  const q = Math.max(1, Math.min(Math.floor(Number(qty)) || 1, limit.max));
  setCartQty(user.id, pid, vid, q);
  revalidatePath("/kosarica");
  return { ok: true };
}

export async function removeFromCart(productId, variantId) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, needLogin: true };

  removeCartItem(user.id, String(productId ?? ""), norm(variantId));
  revalidatePath("/kosarica");
  return { ok: true };
}