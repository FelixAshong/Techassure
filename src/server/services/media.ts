import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";

/** Images available to the product editor (mock media library). */
export async function imageLibrary(): Promise<string[]> {
  try {
    const dir = path.join(process.cwd(), "public", "images", "products");
    const files = await readdir(dir);
    return files
      .filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f))
      .sort()
      .map((f) => `/images/products/${f}`);
  } catch {
    return [];
  }
}

export type ImageFit = { foot: number; fill: number };
const fits = new Map<string, Promise<ImageFit>>();

/** Where the product sits in its photo, as shares of the photo's height (0–1): `foot` is the
    empty space under it and `fill` the height of the product itself. Banners use these to
    stand a product on a floor line at a set size. Measured once per image, then cached. */
export function imageFit(src: string): Promise<ImageFit> {
  let fit = fits.get(src);
  if (!fit) {
    fit = (async () => {
      try {
        const { default: sharp } = await import("sharp");
        const file = path.join(process.cwd(), "public", src);
        const { info } = await sharp(file)
          .trim()
          .toBuffer({ resolveWithObject: true });
        const { height = 0 } = await sharp(file).metadata();
        if (!height) return { foot: 0, fill: 1 };
        const top = -(info.trimOffsetTop ?? 0);
        return {
          foot: Math.max(0, (height - top - info.height) / height),
          fill: Math.min(1, info.height / height),
        };
      } catch {
        return { foot: 0, fill: 1 };
      }
    })();
    fits.set(src, fit);
  }
  return fit;
}
