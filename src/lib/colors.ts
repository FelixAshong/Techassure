/**
 * Swatch colours for product colour names, so the product page can show a round swatch beside each
 * name. Unknown names fall back to a neutral grey; add new finishes here as they are stocked.
 */
const SWATCHES: Record<string, string> = {
  black: "#1d1d1f",
  white: "#f5f5f0",
  silver: "#d9dcdf",
  gold: "#e6cfa3",
  burgundy: "#6b1f2e",
  "glacier blue": "#9fc4e2",
  "deep blue": "#28395a",
  "cosmic orange": "#e5772f",
  "sky blue": "#bcd8ee",
  "light gold": "#ecdcb9",
  "cloud white": "#f2f1ec",
  "space black": "#2a2a2c",
  "desert titanium": "#c9ae92",
  "natural titanium": "#b7b2a8",
  "black titanium": "#2c2d30",
  "white titanium": "#e9e7e2",
  "titanium gray": "#8a8d91",
  "titanium black": "#2c2d30",
  "titanium silverblue": "#a9b7c6",
  blue: "#3c6fd8",
  green: "#9cc3a1",
  pink: "#f2c6cf",
  purple: "#b9a7d6",
  red: "#c8102e",
  yellow: "#f5dc6b",
  midnight: "#232a35",
  starlight: "#efe9de",
  graphite: "#4a4b4d",
  "pacific blue": "#2f4f63",
};

export const swatchFor = (name: string) => SWATCHES[name.trim().toLowerCase()] ?? "#c7ccd6";
