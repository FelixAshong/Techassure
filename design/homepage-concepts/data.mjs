// Shared content for all 10 homepage concepts. Real catalogue items and prices
// (flyer prices where the shop published them; others are the catalogue's estimates).

export const STORE = {
  name: "Techassure Limited",
  phone: "057 227 3425",
  handle: "@techassureltd",
  instagramFollowers: "19.6K",
  email: "Techassureltd@gmail.com",
  tagline: "Phones, laptops & accessories. We swap, buy & sell.",
  hours: "Mon – Sat · 9am – 7pm",
  branches: [
    { city: "Accra", place: "Opposite Sel Filling Station, UPSA", area: "UPSA · Madina" },
    { city: "Kumasi", place: "Ayeduase Gate, KNUST", area: "KNUST" },
  ],
};

/** Brand colours sampled from the real logo mark and flyers. */
export const BRAND = {
  plum: "#640368", indigo: "#4A2A88", ocean: "#179DDA", cyan: "#07BFF5",
  studio: "#F0ECDF", night: "#0B1230", ink: "#11131A",
};

export const P = {
  ip17pm: { name: "iPhone 17 Pro Max", spec: "256GB · eSIM unlocked", price: "24,500", cond: "New", img: "iphone-17-pro-max-orange.png" },
  ip17p: { name: "iPhone 17 Pro", spec: "256GB · Deep Blue", price: "22,000", cond: "New", img: "iphone-17-pro-blue.png" },
  ip17: { name: "iPhone 17", spec: "256GB · Black", price: "15,500", cond: "New", img: "iphone-17-black.png" },
  air: { name: "iPhone Air", spec: "256GB · Sky Blue", price: "19,000", cond: "New", img: "iphone-air-skyblue.png" },
  ip16pm: { name: "iPhone 16 Pro Max", spec: "256GB · Battery 91%", price: "13,500", was: "14,800", cond: "UK used", grade: "Like new", img: "iphone-16-pro-max-desert.png" },
  ip15p: { name: "iPhone 15 Pro", spec: "128GB · Battery 88%", price: "8,800", was: "9,500", cond: "UK used", grade: "Good", img: "iphone-15-pro-natural.png" },
  ip13: { name: "iPhone 13", spec: "128GB · Battery 86%", price: "4,000", was: "4,400", cond: "UK used", grade: "Good", img: "iphone-13-midnight.png" },
  s25u: { name: "Galaxy S25 Ultra", spec: "12GB / 256GB", price: "16,500", cond: "New", img: "galaxy-s25-ultra.png" },
  s24u: { name: "Galaxy S24 Ultra", spec: "256GB · Battery 92%", price: "9,000", was: "10,200", cond: "UK used", grade: "Like new", img: "galaxy-s24-ultra.png" },
  a56: { name: "Galaxy A56 5G", spec: "8GB / 128GB", price: "5,200", was: "5,600", cond: "New", img: "galaxy-a56.png" },
  mba: { name: 'MacBook Air 13" M4', spec: "16GB / 256GB", price: "17,500", was: "18,900", cond: "New", img: "macbook-air-13-skyblue.png" },
  mbp: { name: 'MacBook Pro 14" M4', spec: "16GB / 512GB", price: "29,000", cond: "New", img: "macbook-pro-14-black.png" },
  ipad: { name: "iPad 11th Gen", spec: "128GB Wi-Fi", price: "5,700", cond: "New", img: "ipad-11-yellow.png" },
  app3: { name: "AirPods Pro 3", spec: "USB-C", price: "3,600", was: "3,950", cond: "New", img: "airpods-pro-3.png" },
  apmax: { name: "AirPods Max", spec: "USB-C · Blue", price: "7,500", cond: "New", img: "airpods-max-blue.png" },
  mag: { name: "MagSafe Charger", spec: "1m", price: "650", cond: "New", img: "magsafe-charger.png" },
  dell: { name: "Dell 14 Laptop", spec: "Core 5 · 8GB / 512GB", price: "10,500", was: "11,500", cond: "New", img: "dell-14.png" },
};

export const CATS = [
  { name: "iPhone", count: 14, img: "iphone-17-black.png" },
  { name: "Samsung", count: 6, img: "galaxy-s25-ultra.png" },
  { name: "Laptops", count: 7, img: "macbook-air-13-skyblue.png" },
  { name: "iPads", count: 5, img: "ipad-11-yellow.png" },
  { name: "Audio", count: 3, img: "airpods-pro-3.png" },
  { name: "Accessories", count: 3, img: "magsafe-charger.png" },
];

/** Trade-in estimate shown in swap widgets (matches the site's estimator for iPhone 13 128GB, Good). */
export const SWAP = { device: "iPhone 13 · 128GB · Good", low: "3,050", high: "3,400" };

export const img = (f) => `img/${f}`;
export const ghs = (n) => `GH₵${n}`;

// Extra catalogue items used by the v2 designs.
Object.assign(P, {
  ip16: { name: "iPhone 16", spec: "128GB · Black", price: "11,500", cond: "New", img: "iphone-16-black.png" },
  ip16e: { name: "iPhone 16e", spec: "128GB · White", price: "9,000", cond: "New", img: "iphone-16e-white.png" },
  ip14p: { name: "iPhone 14 Pro", spec: "128GB · Battery 87%", price: "6,300", cond: "UK used", grade: "Good", img: "iphone-14-pro-black.png" },
  ip17lav: { name: "iPhone 17", spec: "256GB · Lavender", price: "15,500", cond: "New", img: "iphone-17-lavender.png" },
  s25: { name: "Galaxy S25", spec: "12GB / 128GB · Navy", price: "10,500", cond: "New", img: "galaxy-s25.png" },
  s25fe: { name: "Galaxy S25 FE", spec: "8GB / 256GB", price: "7,600", cond: "New", img: "galaxy-s25-fe.png" },
  a36: { name: "Galaxy A36 5G", spec: "8GB / 128GB", price: "4,200", cond: "New", img: "galaxy-a36.png" },
  mba15: { name: 'MacBook Air 15" M4', spec: "16GB / 256GB", price: "21,500", cond: "New", img: "macbook-air-15-starlight.png" },
  mbp16: { name: 'MacBook Pro 16" M4 Pro', spec: "24GB / 512GB", price: "45,000", cond: "New", img: "macbook-pro-16-silver.png" },
  xps: { name: "Dell XPS 14", spec: "Core Ultra 7 · 32GB / 1TB", price: "32,000", cond: "New", img: "dell-xps-14.png" },
  ipadpro: { name: 'iPad Pro 13" M4', spec: "256GB Wi-Fi", price: "16,500", cond: "New", img: "ipad-pro-13-silver.png" },
  ipadmini: { name: "iPad mini (A17 Pro)", spec: "128GB Wi-Fi", price: "7,200", cond: "New", img: "ipad-mini-blue.png" },
  ap4: { name: "AirPods 4", spec: "USB-C", price: "2,200", cond: "New", img: "airpods-4.png" },
  adapter: { name: "Apple 20W USB-C Adapter", spec: "Fast charging", price: "350", cond: "New", img: "apple-20w-adapter.png" },
  pencil: { name: "Apple Pencil (USB-C)", spec: "For iPad", price: "1,350", cond: "New", img: "apple-pencil-usbc.png" },
});

export const BRANDS = ["apple", "samsung", "dell", "jbl", "lg", "tecno", "belkin"];
