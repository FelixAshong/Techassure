import type { ProductVariant } from "./types";

/**
 * A variant's label lists its options in order, separated by " · ", e.g. "256GB · eSIM · Unlocked"
 * or "128GB · Wi-Fi + Cellular". The product page shows one row of choices per position
 * (Storage, SIM, Network, Connectivity), so shoppers pick each option on its own.
 */
export const OPTION_SEPARATOR = " · ";

export const optionParts = (label: string) => label.split(OPTION_SEPARATOR).map((s) => s.trim());

export type OptionRow = { name: string; values: string[] };

/** What a row of values is about, from the values themselves. */
function rowName(values: string[], index: number, firstRowName: string): string {
  const all = (re: RegExp) => values.every((v) => re.test(v));
  if (all(/sim/i)) return "SIM";
  if (all(/locked/i)) return "Network";
  if (all(/wi-?fi|cellular|\b[45]g\b/i)) return "Connectivity";
  if (all(/\d\s?(gb|tb)\b/i)) return index === 0 ? firstRowName : "Storage";
  return index === 0 ? firstRowName : "Option";
}

/** The rows of choices for a product's variants. `firstRowName` names the first row (e.g. "Storage"). */
export function optionRows(variants: ProductVariant[], firstRowName: string): OptionRow[] {
  const parts = variants.map((v) => optionParts(v.label));
  const count = Math.max(...parts.map((p) => p.length));
  return Array.from({ length: count }, (_, i) => {
    const values = [...new Set(parts.map((p) => p[i]).filter((v): v is string => Boolean(v)))];
    return { name: rowName(values, i, firstRowName), values };
  });
}

/**
 * The variant to switch to when a shopper picks `value` in row `row`, keeping as many of the
 * other current choices as possible and preferring one in stock.
 */
export function variantFor(variants: ProductVariant[], current: ProductVariant, row: number, value: string): ProductVariant | undefined {
  const now = optionParts(current.label);
  const score = (v: ProductVariant) => optionParts(v.label).filter((part, i) => i !== row && part === now[i]).length;
  return variants
    .filter((v) => optionParts(v.label)[row] === value)
    .sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || score(b) - score(a))[0];
}
