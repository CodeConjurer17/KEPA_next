"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  addImages,
  countImages,
  createProduct,
  deleteImage,
  deleteProduct,
  makeCover,
  syncVariants,
  updateProduct,
} from "@/lib/productsAdmin";
import { readValues, validateValues } from "@/lib/productInput";
import { MAX_IMAGES_PER_PRODUCT } from "@/lib/taxonomy";
import {
  MAX_IMAGE_BYTES,
  deleteImageFiles,
  deleteProductFolder,
  processImage,
  writeImage,
} from "@/lib/uploads";

function refreshPages() {
  revalidatePath("/admin");
  revalidatePath("/shop");
  revalidatePath("/shop/[id]", "page");
  revalidatePath("/");
}

export async function saveProduct(prevState, formData) {
  await requireAdmin(); // vsaka akcija preveri admina, ne samo layout

  const id = String(formData.get("id") ?? "");
  const values = readValues(formData);
  const fail = (error) => ({ error, values, stamp: Date.now() });

  const result = validateValues(values);
  if (!result.ok) return fail(result.error);

  /* 1. Preveri in stisni slike (po eno naenkrat). */
  const files = formData
    .getAll("images")
    .filter((f) => typeof f !== "string" && f.size > 0);

  const existing = id ? countImages(id) : 0;
  if (existing + files.length > MAX_IMAGES_PER_PRODUCT) {
    return fail(
      `Izdelek ima lahko največ ${MAX_IMAGES_PER_PRODUCT} slik (že ima ${existing}).`
    );
  }

  for (const file of files) {
    if (file.size > MAX_IMAGE_BYTES) {
      return fail(`Slika »${file.name}« je večja od 10 MB.`);
    }
  }

  const processed = [];
  for (const file of files) {
    try {
      processed.push(await processImage(Buffer.from(await file.arrayBuffer())));
    } catch {
      return fail(`»${file.name}« ni veljavna slika (uporabi JPG, PNG ali WebP).`);
    }
  }

  /* 2. Shrani izdelek. */
  let productId = id;
  if (id) {
    if (!updateProduct(id, result.data)) return fail("Izdelek ne obstaja več.");
  } else {
    productId = createProduct(result.data);
  }

  /* 3. Zapiši slike na disk in poti v bazo. */
  if (processed.length > 0) {
    const stored = [];
    for (const image of processed) {
      stored.push(await writeImage(productId, image));
    }
    addImages(productId, stored);
  }

  /* 4. Uskladi možnosti (barve, lesovi, oblike ...). */
  syncVariants(productId, result.data.variants);

  refreshPages();
  redirect("/admin");
}

export async function removeProduct(formData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (id) {
    deleteProduct(id);
    await deleteProductFolder(id); // izbriše tudi datoteke slik
  }

  refreshPages();
}

export async function removeImage(formData) {
  await requireAdmin();

  const imageId = String(formData.get("id") ?? "");
  const deleted = imageId ? deleteImage(imageId) : null;
  if (deleted) await deleteImageFiles(deleted.paths);

  refreshPages();
}

export async function setCoverImage(formData) {
  await requireAdmin();

  const productId = String(formData.get("productId") ?? "");
  const imageId = String(formData.get("imageId") ?? "");
  if (productId && imageId) makeCover(productId, imageId);

  refreshPages();
}