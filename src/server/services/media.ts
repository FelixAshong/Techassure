import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";

/** Images available to the product editor (mock media library). */
export async function imageLibrary(): Promise<string[]> {
  try {
    const dir = path.join(process.cwd(), "public", "images", "products");
    const files = await readdir(dir);
    return files.filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f)).sort().map((f) => `/images/products/${f}`);
  } catch {
    return [];
  }
}
