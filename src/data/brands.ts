export type Brand = {
  id: string;
  name: string;
  src: string;
  /** Pixel size of the logo file, used to give every logo the same visual weight. */
  width?: number;
  height?: number;
};

/** Brand marks from uploaded assets in /public/images/brands */
export const brands: Brand[] = [
  { id: "sigma", name: "Sigma Appliances", src: "/images/brands/sigma.png" },
  { id: "lg", name: "LG", src: "/images/brands/lg-2026.png", width: 273, height: 120 },
  { id: "tecno", name: "TECNO", src: "/images/brands/tecno.png" },
  { id: "jbl", name: "JBL", src: "/images/brands/jbl-orange.png", width: 214, height: 120 },
  { id: "samsung", name: "Samsung", src: "/images/brands/samsung-2026.png", width: 480, height: 74 },
  { id: "dell", name: "Dell", src: "/images/brands/dell-2026.png", width: 363, height: 120 },
  { id: "grandstream", name: "Grandstream", src: "/images/brands/grandstream.png" },
  { id: "apple", name: "Apple", src: "/images/brands/apple-2026.png", width: 98, height: 120 },
  { id: "belkin", name: "Belkin", src: "/images/brands/belkin.png" },
  // Current marks (Dec 2026). Updated files carry -2026 so browsers don't show cached old logos.
  // HP is its four-stripe mark, drawn from the client's reference.
  // Apple, Samsung, JBL, LG, Dell, Lenovo, Bose and Sony
  // from Simple Icons (CC0); Dell without its old ring; JBL as orange letters, per the client.
  // Canon wordmark from Wikimedia Commons (public domain).
  { id: "lenovo", name: "Lenovo", src: "/images/brands/lenovo.png", width: 360, height: 120 },
  { id: "canon", name: "Canon", src: "/images/brands/canon.png", width: 480, height: 101 },
  { id: "hp", name: "HP", src: "/images/brands/hp-2026.png", width: 93, height: 120 },
  { id: "bose", name: "Bose", src: "/images/brands/bose.png", width: 480, height: 57 },
  { id: "sony", name: "Sony", src: "/images/brands/sony.png", width: 480, height: 85 },
  // PlayStation symbol and wordmark, from the client's reference image.
  { id: "playstation", name: "PlayStation", src: "/images/brands/playstation-2026.png", width: 143, height: 120 },
  // Xbox sphere and wordmark, laid out as in the client's reference (2019 mark, Wikimedia Commons).
  { id: "xbox", name: "Xbox", src: "/images/brands/xbox-2026.png", width: 385, height: 120 },
  // Intel's 2020 wordmark, from the client's reference image.
  { id: "intel", name: "Intel", src: "/images/brands/intel.png", width: 302, height: 120 },
];
