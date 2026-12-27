"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createProduct, deleteProduct, updateProduct } from "@/lib/productsAdmin";
import { readValues, validateValues } from "@/lib/productInput";

function refreshPages() {
  // Spremembe so takoj vidne, brez čakanja na 60 sekund.
  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/shop/[id]", "page");
  revalidatePath("/");
}

export async function saveProduct(prevState, formData) {
  await requireAdmin(); // vsaka akcija preveri admina, ne samo layout

  const id = String(formData.get("id") ?? "");
  const values = readValues(formData);
  const result = validateValues(values);

  // "stamp" prisili obrazec, da se znova izriše z vpisanimi vrednostmi.
  if (!result.ok) return { error: result.error, values, stamp: Date.now() };

  if (id) {
    if (!updateProduct(id, result.data)) {
      return { error: "Izdelek ne obstaja več.", values, stamp: Date.now() };
    }
  } else {
    createProduct(result.data);
  }

  refreshPages();
  redirect("/admin");
}

export async function removeProduct(formData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (id) deleteProduct(id);

  refreshPages();
}