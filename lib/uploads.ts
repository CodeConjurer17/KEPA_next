import crypto from "crypto";
import fs from "fs/promises";
import os from "os";
import path from "path";
import sharp from "sharp";

// Mapa za slike je zunaj repozitorija, poleg baze.
export const UPLOAD_DIR =
  process.env.UPLOAD_DIR ?? path.join(os.homedir(), "KEPA_data", "uploads");

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const LARGE_PX = 1600;
const THUMB_PX = 400;

// Manj pomnilnika na majhnem strežniku.
sharp.cache(false);
sharp.concurrency(1);

export interface ProcessedImage {
  id: string;
  large: Buffer;
  thumb: Buffer;
  width: number;
  height: number;
}

export interface StoredImage {
  id: string;
  path: string;
  thumbPath: string;
  width: number;
  height: number;
}

// Stisne eno sliko. Če datoteka ni veljavna slika, vrže napako.
export async function processImage(input: Buffer): Promise<ProcessedImage> {
  const base = sharp(input).rotate(); // upošteva usmerjenost iz telefona

  const large = await base
    .clone()
    .resize(LARGE_PX, LARGE_PX, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });

  const thumb = await base
    .clone()
    .resize(THUMB_PX, THUMB_PX, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 75 })
    .toBuffer();

  return {
    id: crypto.randomUUID(),
    large: large.data,
    thumb,
    width: large.info.width,
    height: large.info.height,
  };
}

// Zapiše obe datoteki na disk in vrne poti, ki gredo v bazo.
export async function writeImage(
  productId: string,
  image: ProcessedImage
): Promise<StoredImage> {
  const dir = path.join(UPLOAD_DIR, "products", productId);
  await fs.mkdir(dir, { recursive: true });

  await fs.writeFile(path.join(dir, `${image.id}.webp`), image.large);
  await fs.writeFile(path.join(dir, `${image.id}-thumb.webp`), image.thumb);

  return {
    id: image.id,
    path: `/uploads/products/${productId}/${image.id}.webp`,
    thumbPath: `/uploads/products/${productId}/${image.id}-thumb.webp`,
    width: image.width,
    height: image.height,
  };
}

// "/uploads/..." -> pot na disku. Za druge poti (npr. stare /assets/...) vrne null.
function toDiskPath(publicPath: string): string | null {
  if (!publicPath.startsWith("/uploads/")) return null;
  const root = path.resolve(UPLOAD_DIR);
  const file = path.resolve(root, publicPath.slice("/uploads/".length));
  return file.startsWith(root + path.sep) ? file : null;
}

export async function deleteImageFiles(publicPaths: string[]): Promise<void> {
  for (const p of publicPaths) {
    const file = toDiskPath(p);
    if (file) await fs.rm(file, { force: true });
  }
}

export async function deleteProductFolder(productId: string): Promise<void> {
  const dir = path.join(UPLOAD_DIR, "products", productId);
  if (path.resolve(dir).startsWith(path.resolve(UPLOAD_DIR) + path.sep)) {
    await fs.rm(dir, { recursive: true, force: true });
  }
}