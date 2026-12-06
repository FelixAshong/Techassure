import "server-only";
import { stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/**
 * Close-up photos are cut off by their own frame (the phone runs off the edge of the picture).
 * Shown with padding they look like boxes floating in the gallery, so the gallery shows them
 * without padding, pinned to the side where they are cut, so the cut edge meets the frame.
 *
 * A whole product has rounded corners, so the picture's corners stay see-through even when it is
 * trimmed tight; a cut-off one has solid corners where it leaves the frame.
 *
 * Returns a CSS object-position such as "center bottom" for a cut-off photo, or null.
 */
async function analyse(file: string): Promise<string | null> {
  const size = 64;
  const end = size - 1;
  const { data } = await sharp(file).ensureAlpha().resize(size, size, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  const solid = (x: number, y: number) => data[(y * size + x) * 4 + 3] > 200;
  const [tl, tr, bl, br] = [solid(0, 0), solid(end, 0), solid(0, end), solid(end, end)];
  if (!tl && !tr && !bl && !br) return null;
  const left = tl || bl;
  const right = tr || br;
  const top = tl || tr;
  const bottom = bl || br;
  const x = left && !right ? "left" : right && !left ? "right" : "center";
  const y = top && !bottom ? "top" : bottom && !top ? "bottom" : "center";
  return `${x} ${y}`;
}

const cache = new Map<string, Promise<string | null>>();

/** Cut-off photos among `srcs` (local /images paths), mapped to where they meet the frame. */
export async function photoFits(srcs: string[]): Promise<Record<string, string>> {
  const entries = await Promise.all(
    srcs.map(async (src) => {
      if (!src.startsWith("/")) return [src, null] as const;
      const file = path.join(process.cwd(), "public", src);
      try {
        // Keyed by modified time so a replaced file is looked at again.
        const key = `${file}:${(await stat(file)).mtimeMs}`;
        if (!cache.has(key)) cache.set(key, analyse(file).catch(() => null));
        return [src, await cache.get(key)!] as const;
      } catch {
        return [src, null] as const;
      }
    }),
  );
  return Object.fromEntries(entries.filter((e): e is readonly [string, string] => e[1] !== null));
}
