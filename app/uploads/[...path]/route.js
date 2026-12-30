import fs from "fs/promises";
import path from "path";
import { UPLOAD_DIR } from "@/lib/uploads";

export async function GET(request, { params }) {
  const { path: parts } = await params;

  const root = path.resolve(UPLOAD_DIR);
  const file = path.resolve(root, ...parts);

  // Samo datoteke .webp znotraj mape za slike (zaščita pred ../ potmi).
  if (!file.startsWith(root + path.sep) || path.extname(file) !== ".webp") {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await fs.readFile(file);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}