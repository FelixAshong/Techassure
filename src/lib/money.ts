/** Money helpers. All arithmetic happens in pesewas (integer) to avoid float drift. */

export const toPesewas = (cedis: number) => Math.round(cedis * 100);
export const toCedis = (pesewas: number) => pesewas / 100;

export function sumMoney(values: number[]): number {
  return toCedis(values.reduce((acc, v) => acc + toPesewas(v), 0));
}

export function multiplyMoney(value: number, qty: number): number {
  return toCedis(toPesewas(value) * qty);
}

export function formatGHS(value: number): string {
  return `GH₵${value.toLocaleString("en-GH", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function percentOff(price: number, compareAt?: number): number | undefined {
  if (!compareAt || compareAt <= price) return undefined;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
