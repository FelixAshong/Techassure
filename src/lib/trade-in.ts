import type { DeviceGrade } from "./types";

/**
 * Indicative trade-in values (GH₵) for a mint device, used for the instant
 * online estimate. Final quotes are confirmed in-store after inspection.
 * Staff can tune these numbers; they are deliberately conservative.
 */
export const TRADE_IN_TABLE: Record<string, Record<string, number>> = {
  "iPhone 17 Pro Max": { "256GB": 17500, "512GB": 19000, "1TB": 21000 },
  "iPhone 17 Pro": { "256GB": 15000, "512GB": 16500, "1TB": 18000 },
  "iPhone 17": { "256GB": 10500, "512GB": 12000 },
  "iPhone Air": { "256GB": 11000, "512GB": 12500 },
  "iPhone 16 Pro Max": { "256GB": 13000, "512GB": 14200, "1TB": 15500 },
  "iPhone 16 Pro": { "128GB": 10500, "256GB": 11500, "512GB": 12500 },
  "iPhone 16": { "128GB": 7800, "256GB": 8600 },
  "iPhone 15 Pro Max": { "256GB": 10200, "512GB": 11200, "1TB": 12000 },
  "iPhone 15 Pro": { "128GB": 8300, "256GB": 9000 },
  "iPhone 15": { "128GB": 6200, "256GB": 6900 },
  "iPhone 14 Pro Max": { "128GB": 7600, "256GB": 8200 },
  "iPhone 14 Pro": { "128GB": 6600, "256GB": 7200 },
  "iPhone 14": { "128GB": 4700, "256GB": 5200 },
  "iPhone 13 Pro Max": { "128GB": 5800, "256GB": 6300 },
  "iPhone 13": { "128GB": 3800, "256GB": 4200 },
  "iPhone 12 Pro Max": { "128GB": 4300, "256GB": 4700 },
  "iPhone 12": { "64GB": 2600, "128GB": 2900 },
  "iPhone 11": { "64GB": 1900, "128GB": 2200 },
  "Samsung Galaxy S25 Ultra": { "256GB": 11500, "512GB": 12800 },
  "Samsung Galaxy S24 Ultra": { "256GB": 8800, "512GB": 9800 },
  "Samsung Galaxy S23 Ultra": { "256GB": 6500, "512GB": 7200 },
  "Samsung Galaxy A56": { "128GB": 2600, "256GB": 2900 },
  "Google Pixel 9 Pro": { "128GB": 6800, "256GB": 7400 },
  "Google Pixel 8 Pro": { "128GB": 4800, "256GB": 5300 },
  "MacBook Air M2": { "256GB": 7000, "512GB": 8000 },
  "MacBook Air M3": { "256GB": 8800, "512GB": 9900 },
  "MacBook Pro M3 14\"": { "512GB": 13000, "1TB": 15000 },
  "iPad 10th Gen": { "64GB": 2700, "256GB": 3400 },
};

export const GRADE_INFO: Record<DeviceGrade, { label: string; hint: string; factor: number }> = {
  mint: { label: "Like new", hint: "No scratches, everything works", factor: 1 },
  good: { label: "Good", hint: "Light signs of use, fully working", factor: 0.86 },
  fair: { label: "Fair", hint: "Visible scratches or dents, fully working", factor: 0.68 },
  broken: { label: "Faulty", hint: "Cracked screen or something not working", factor: 0.32 },
};

export const TRADE_IN_ISSUES = [
  "Face ID / Touch ID not working",
  "Cracked back glass",
  "Battery service warning",
  "Camera fault",
  "Speaker / mic fault",
  "Replaced screen",
] as const;

/**
 * Questions about the version of the device (beyond model and storage), by kind of device. Each
 * answer's factor scales the estimate: a network-locked or eSIM-only phone resells for less here,
 * a cellular iPad for more. "Not sure" leaves it to the in-store check.
 */
export const DEVICE_QUESTIONS = {
  phone: [
    {
      key: "sim",
      label: "SIM",
      answers: [
        { value: "Physical SIM + eSIM", factor: 1 },
        { value: "eSIM only", factor: 0.92 },
        { value: "Not sure", factor: 1 },
      ],
    },
    {
      key: "network",
      label: "Network",
      answers: [
        { value: "Unlocked", factor: 1 },
        { value: "Locked", factor: 0.8 },
        { value: "Not sure", factor: 1 },
      ],
    },
  ],
  tablet: [
    {
      key: "connectivity",
      label: "Connectivity",
      answers: [
        { value: "Wi-Fi only", factor: 1 },
        { value: "Wi-Fi + Cellular", factor: 1.08 },
      ],
    },
  ],
  laptop: [],
} as const satisfies Record<string, readonly { key: string; label: string; answers: readonly { value: string; factor: number }[] }[]>;

export type DeviceKind = keyof typeof DEVICE_QUESTIONS;

/** What kind of device a model name is, for which questions to ask. */
export function deviceKind(model: string): DeviceKind {
  if (/\b(ipad|tab|tablet)\b/i.test(model)) return "tablet";
  if (/\b(macbook|laptop|notebook|thinkpad|xps|zenbook|surface laptop)\b/i.test(model)) return "laptop";
  return "phone";
}

export const deviceQuestions = (model: string) => DEVICE_QUESTIONS[deviceKind(model)];

export function estimateTradeIn(d: {
  model: string;
  storage: string;
  grade: DeviceGrade;
  batteryHealth?: number;
  issues: string[];
  /** Answers to `deviceQuestions(model)`, keyed by question (e.g. { network: "Locked" }). */
  options?: Record<string, string>;
}): { min: number; max: number } | null {
  const base = TRADE_IN_TABLE[d.model]?.[d.storage];
  if (!base) return null;
  let value = base * GRADE_INFO[d.grade].factor;
  for (const q of deviceQuestions(d.model)) {
    const answer = d.options?.[q.key];
    value *= q.answers.find((a) => a.value === answer)?.factor ?? 1;
  }
  if (d.batteryHealth !== undefined && d.batteryHealth < 80) value *= 0.92;
  value *= Math.max(0.5, 1 - 0.07 * d.issues.length);
  const round = (n: number) => Math.round(n / 50) * 50;
  return { min: round(value * 0.93), max: round(value * 1.04) };
}
