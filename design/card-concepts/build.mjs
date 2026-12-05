// Builds index.html: 8 product card styles, each shown inside the chosen
// "Our Trending Products" layout (design 03 Swipe Rail) with View All at the top right.
// Each sits between real screenshots of the live site at 1440px desktop and 390px phone.
// Products, prices, colours, storage and stock come from the live mock database.
// Run: node design/card-concepts/build.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic as base } from "../homepage-concepts/ui.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
mkdirSync(path.join(here, "img"), { recursive: true });
const ghs = (n) => `GH₵${n.toLocaleString("en-GH")}`;
const COND = { new: "Brand New", "uk-used": "UK Used", "open-box": "Open Box", refurbished: "Refurbished" };
const ic = base;

/* Colour names used in the catalogue → swatch colours (approximate, for the dots). */
const SW = [[/black|midnight|obsidian|graphite|space|jet/i, "#1d1f24"], [/white|starlight|ivory|cloud|silver(?! ?blue)|platinum|lightgray/i, "#ecebe6"], [/natural|titanium gray|grey|gray/i, "#a8a59f"], [/desert|gold|light gold/i, "#d8c3a5"], [/orange/i, "#f07a2a"], [/rose|pink/i, "#f2c3c7"], [/lavender|violet|purple/i, "#b9a7e0"], [/sage|olive|lime|green|mint/i, "#a9c4a0"], [/teal/i, "#4aa6a6"], [/burgundy/i, "#6e1f2e"], [/yellow/i, "#f4d35e"], [/navy|deep blue|ultramarine|blue shadow/i, "#2b3a67"], [/blue|icy/i, "#9cc3e6"]];
const sw = (name) => (SW.find(([re]) => re.test(name)) ?? [0, "#c9ccd3"])[1];

const stock = (p) => p.variants.reduce((n, v) => n + v.stock, 0);
const live = db.products.filter((p) => p.status === "active" && stock(p) > 0);
const sold = new Map();
for (const o of db.orders) if (o.status !== "cancelled") for (const l of o.lines) sold.set(l.productId, (sold.get(l.productId) ?? 0) + l.quantity);
const used = new Set();
const card = (p) => {
  const vs = p.variants.filter((v) => v.stock > 0);
  const v = [...vs].sort((a, b) => a.price - b.price)[0];
  const file = p.images[0].split("/").pop();
  used.add(file);
  const sizes = [...new Set(vs.map((x) => x.label.match(/\b\d+(GB|TB)\b(?!.*\b\d+(GB|TB)\b)/)?.[0]).filter(Boolean))];
  return {
    name: p.name, brand: p.brand, cond: COND[p.condition], isUsed: p.condition === "uk-used", price: v.price, was: v.compareAtPrice,
    save: v.compareAtPrice ? v.compareAtPrice - v.price : 0, off: v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0,
    img: `img/${file}`, sold: sold.get(p.id) ?? 0, stock: stock(p), sizes, colors: p.colors ?? [], summary: p.summary,
  };
};
const TABS = [
  { label: "New Products", items: [...live].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8).map(card) },
  { label: "Best Selling", items: [...live].sort((a, b) => (sold.get(b.id) ?? 0) - (sold.get(a.id) ?? 0)).slice(0, 8).map(card) },
  { label: "UK used", items: live.filter((p) => p.condition === "uk-used").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8).map(card) },
];

/* ---------- shared bits ---------- */
const badge = `<img class="wb" src="img/warranty-1-year.png" alt="1 year warranty">`;
const heart = `<button type="button" class="fav" aria-label="Save">${ic("heart", 16, 2)}</button>`;
const offTag = (c) => (c.off ? `<span class="off">-${c.off}%</span>` : "");
const dots = (c, n = 4) => (c.colors.length ? `<p class="dots">${c.colors.slice(0, n).map((x) => `<i style="--c:${sw(x)}" title="${x}"></i>`).join("")}${c.colors.length > n ? `<small>+${c.colors.length - n}</small>` : ""}</p>` : "");
const chips = (c) => (c.sizes.length ? `<p class="sz">${c.sizes.map((s) => `<span>${s}</span>`).join("")}</p>` : "");
const stockLine = (c) => `<p class="st"><i${c.stock <= 3 ? ' class="low"' : ""}></i>${c.stock <= 3 ? `Only ${c.stock} left` : "In stock"}</p>`;

/* ---------- the 8 card styles ---------- */
const D = [
  {
    id: "current",
    name: "Current Tile",
    refs: "your site today: flyer-blue photo box, capital-letter name, round cart button",
    why: "What the home page uses now, bigger in the rail. Shown first so you can compare the others against it.",
    card: (c) => `<article class="c">${offTag(c)}${heart}<div class="ph"><img src="${c.img}" alt="">${badge}</div><p class="cond">${c.cond}</p><h3>${c.name}</h3><div class="pr"><span>${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b></span><button class="add" aria-label="Add to cart">${ic("cart", 17)}</button></div></article>`,
    css: `
.d1 .c{position:relative;display:grid;align-content:start;gap:4px}.d1 .ph{position:relative;aspect-ratio:1;border-radius:16px;background:#b4ddf8}
.d1 .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:9% 9% 15%;filter:drop-shadow(0 10px 12px #04192c2e)}
.d1 .cond{margin-top:8px;font-size:12px;color:#5f6880}.d1 h3{font-size:13.5px;font-weight:600;text-transform:uppercase;letter-spacing:.02em}
.d1 .pr{display:flex;align-items:flex-end;justify-content:space-between}.d1 .pr span{display:grid}.d1 .pr s{font-size:12px;color:#7a8399}.d1 .pr b{font-size:18px;font-weight:800}
.d1 .add{width:34px;height:34px;border-radius:50%;border:1px solid #dfe3ea;background:#fff;display:grid;place-items:center;color:#0e7fc0}`,
  },
  {
    id: "framed",
    name: "Framed Card",
    refs: "Best Buy and Currys: each product in a white bordered card with a full-width Add to cart button",
    why: "A clear box around each product and a wide button everyone recognises. Easy to tap on phones, and the name is in normal letters so long names read better than in capitals.",
    card: (c) => `<article class="c">${offTag(c)}${heart}<div class="ph"><img src="${c.img}" alt="">${badge}</div><div class="bd"><p class="cond">${c.cond} · ${c.brand}</p><h3>${c.name}</h3><div class="pr">${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b></div><button class="btn">${ic("cart", 16)} Add to cart</button></div></article>`,
    css: `
.d2 .c{position:relative;display:grid;grid-template-rows:auto 1fr;border:1px solid #e3e7ee;border-radius:18px;background:#fff;overflow:hidden;transition:box-shadow .2s,border-color .2s}.d2 .c:hover{border-color:#0e7fc0;box-shadow:0 16px 30px -22px #0e7fc0}
.d2 .ph{position:relative;aspect-ratio:1.1;margin:8px 8px 0;border-radius:12px;background:#b4ddf8}.d2 .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:8% 10% 14%}
.d2 .bd{display:grid;align-content:start;gap:4px;padding:12px 14px 14px}.d2 .cond{font-size:12px;color:#5f6880}.d2 h3{font-size:15px;font-weight:700;min-height:2.6em}
.d2 .pr{display:flex;align-items:baseline;gap:8px;margin:2px 0 8px}.d2 .pr s{font-size:12.5px;color:#7a8399}.d2 .pr b{font-size:19px;font-weight:800}
.d2 .btn{display:flex;gap:8px;align-items:center;justify-content:center;border:0;border-radius:10px;padding:10px;background:#0e7fc0;color:#fff;font-weight:700;font-size:14px}`,
  },
  {
    id: "apple",
    name: "Clean Apple",
    refs: "Apple Store and Google Store: no boxes, the photo on a soft panel, colour dots, 'From' price and a small Buy pill",
    why: "The calmest option: lets the product photos do the work. Colour dots show the choices at a glance (iPhone 17 comes in 5), which customers otherwise message to ask about.",
    card: (c) => `<article class="c">${heart}<div class="ph"><img src="${c.img}" alt="">${badge}</div>${dots(c)}<p class="k">${c.off ? `Save ${ghs(c.save)}` : c.isUsed ? "UK used, tested" : "New"}</p><h3>${c.name}</h3><p class="pr">From ${ghs(c.price)}${c.was ? ` <s>${ghs(c.was)}</s>` : ""}</p><button class="buy">Buy</button></article>`,
    css: `
.d3 .c{position:relative;display:grid;align-content:start;gap:4px}.d3 .ph{position:relative;aspect-ratio:1;border-radius:22px;background:#b4ddf8}
.d3 .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:10% 10% 14%;filter:drop-shadow(0 12px 14px #04192c26)}
.d3 .dots{display:flex;gap:6px;align-items:center;margin:12px 0 2px;min-height:12px}.d3 .dots i{width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:inset 0 0 0 1px #0000002a}.d3 .dots small{font-size:11px;color:#5f6880}
.d3 .k{font-size:12px;font-weight:700;color:#c2560c}.d3 h3{font-size:17px;font-weight:700;letter-spacing:-.01em}
.d3 .pr{margin:2px 0 10px;font-size:14px;color:#3a4258}.d3 .pr s{color:#9aa3b5}
.d3 .buy{justify-self:start;border:0;border-radius:999px;padding:7px 18px;background:#0e7fc0;color:#fff;font-weight:700;font-size:13px}`,
  },
  {
    id: "spec",
    name: "Spec Card",
    refs: "Swappa and Back Market: storage sizes and stock right on the card, so buyers compare without opening each product",
    why: "Shows the storage options and how many are left before anyone clicks. Fewer 'do you have the 512GB?' messages, and 'Only 2 left' gently pushes people to order now.",
    card: (c) => `<article class="c">${offTag(c)}${heart}<div class="ph"><img src="${c.img}" alt="">${badge}</div><div class="bd"><p class="cond">${c.cond} · ${c.brand}</p><h3>${c.name}</h3>${chips(c)}${stockLine(c)}<div class="pr"><span>${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b></span><button class="add" aria-label="Add to cart">${ic("cart", 17)}</button></div></div></article>`,
    css: `
.d4 .c{position:relative;display:grid;grid-template-rows:auto 1fr;border-radius:18px;background:#f6f8fb;overflow:hidden}
.d4 .ph{position:relative;aspect-ratio:1.15;background:#b4ddf8}.d4 .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:8% 12% 14%}
.d4 .bd{display:grid;align-content:start;gap:5px;padding:12px 14px 14px}.d4 .cond{font-size:12px;color:#5f6880}.d4 h3{font-size:15px;font-weight:700}
.d4 .sz{display:flex;flex-wrap:wrap;gap:5px}.d4 .sz span{border:1px solid #cfd6e1;background:#fff;border-radius:7px;padding:2px 8px;font-size:12px;font-weight:700}
.d4 .st{display:flex;align-items:center;gap:6px;font-size:12px;color:#3a4258}.d4 .st i{width:7px;height:7px;border-radius:50%;background:#1fa463}.d4 .st i.low{background:#e5484d}
.d4 .pr{display:flex;align-items:flex-end;justify-content:space-between;margin-top:4px}.d4 .pr span{display:grid}.d4 .pr s{font-size:12px;color:#7a8399}.d4 .pr b{font-size:18px;font-weight:800}
.d4 .add{width:36px;height:36px;border-radius:10px;border:0;background:#0d1324;display:grid;place-items:center;color:#fff}`,
  },
  {
    id: "deal",
    name: "Deal Card",
    refs: "Jumia and Takealot: the saving in cedis next to the price, and a sold-bar on best sellers",
    why: "Puts the money first: 'You save GH₵2,500' is easier to feel than a percentage. On best sellers a small bar shows how many have sold, which tells people others trust this product.",
    card: (c) => `<article class="c">${heart}<div class="ph">${c.off ? `<span class="pct">-${c.off}%</span>` : ""}<img src="${c.img}" alt="">${badge}</div><h3>${c.name}</h3><div class="pr"><b>${ghs(c.price)}</b>${c.was ? `<s>${ghs(c.was)}</s>` : ""}</div>${c.save ? `<p class="save">You save ${ghs(c.save)}</p>` : `<p class="save none">${c.cond}</p>`}${c.sold ? `<div class="bar"><i style="width:${Math.min(100, 20 + c.sold * 8)}%"></i></div><p class="sold">${c.sold} sold</p>` : ""}</article>`,
    css: `
.d5 .c{position:relative;display:grid;align-content:start;gap:4px;padding:8px 8px 14px;border-radius:18px;background:#fff;box-shadow:0 1px 0 #e7eaf1,0 10px 26px -20px #04192c55}
.d5 .ph{position:relative;aspect-ratio:1;border-radius:12px;background:#b4ddf8}.d5 .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:9% 9% 15%}
.d5 .pct{position:absolute;left:0;top:12px;z-index:1;background:#e5484d;color:#fff;font-weight:800;font-size:13px;padding:4px 10px 4px 8px;border-radius:0 8px 8px 0}
.d5 h3{margin:8px 4px 0;font-size:14px;font-weight:600}.d5 .pr{display:flex;align-items:baseline;gap:8px;margin:0 4px}.d5 .pr b{font-size:20px;font-weight:800;color:#0d1324}.d5 .pr s{font-size:12.5px;color:#7a8399}
.d5 .save{margin:0 4px;font-size:12.5px;font-weight:700;color:#1fa463}.d5 .save.none{color:#5f6880;font-weight:500}
.d5 .bar{margin:6px 4px 0;height:6px;border-radius:6px;background:#fde3d4;overflow:hidden}.d5 .bar i{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#e5484d)}.d5 .sold{margin:0 4px;font-size:11.5px;color:#5f6880}`,
  },
  {
    id: "night",
    name: "Night Glow",
    refs: "your hero slider and the MacBook flyer: deep navy behind the product with a teal glow",
    why: "Matches the hero exactly, so the whole page feels like one designed set. The glow makes every product look premium, even accessories.",
    card: (c) => `<article class="c">${offTag(c)}${heart}<div class="ph"><img src="${c.img}" alt="">${badge}</div><div class="bd"><p class="cond">${c.cond}</p><h3>${c.name}</h3><div class="pr"><span>${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b></span><button class="add" aria-label="Add to cart">${ic("cart", 17)}</button></div></div></article>`,
    css: `
.d6 .c{position:relative;display:grid;grid-template-rows:auto 1fr;border-radius:20px;overflow:hidden;color:#fff;background:radial-gradient(130% 120% at 60% 30%,#1c5a8a 0%,#253c74 50%,#342059 100%)}
.d6 .ph{position:relative;aspect-ratio:1.05}.d6 .ph::before{content:"";position:absolute;inset:14% 14% 18%;border-radius:50%;background:radial-gradient(closest-side,#22c2d0bb,#1a689088 55%,#0000);filter:blur(10px)}
.d6 .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:10% 10% 16%;filter:drop-shadow(0 14px 14px #04081e77)}
.d6 .bd{display:grid;align-content:start;gap:3px;padding:2px 14px 14px}.d6 .cond{font-size:12px;color:#22c2d0;font-weight:700;letter-spacing:.06em;text-transform:uppercase}.d6 h3{font-size:15px;font-weight:700}
.d6 .pr{display:flex;align-items:flex-end;justify-content:space-between;margin-top:4px}.d6 .pr span{display:grid}.d6 .pr s{font-size:12px;color:#ffffff8c}.d6 .pr b{font-size:18px;font-weight:800}
.d6 .add{width:36px;height:36px;border-radius:50%;border:0;background:#22c2d0;display:grid;place-items:center;color:#04192c}
.d6 .fav{background:#ffffff26;color:#fff}`,
  },
  {
    id: "flyer",
    name: "Flyer Card",
    refs: "techassure's Instagram flyers: MEGA SALES tag, name in capitals, old price struck over a big new price",
    why: "A mini flyer for every product, with the price as the loudest thing, like your posts. Followers coming from Instagram see the same style on the site.",
    card: (c) => `<article class="c">${c.off ? `<span class="tag">MEGA SALES</span>` : `<span class="tag b">${c.isUsed ? "UK USED" : "NEW"}</span>`}${heart}<div class="ph"><img src="${c.img}" alt="">${badge}</div><h3>${c.name}</h3><div class="fp">${c.was ? `<s>${ghs(c.was)}</s>` : "<small>From</small>"}<b>${ghs(c.price)}</b></div><button class="go">Order now ${ic("arrow", 14, 2.2)}</button></article>`,
    css: `
.d7 .c{position:relative;display:grid;justify-items:center;text-align:center;padding:14px 12px 16px;border-radius:20px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}
.d7 .tag{justify-self:start;background:#0d1324;color:#fff;font-size:10.5px;font-weight:800;letter-spacing:.08em;padding:4px 8px;border-radius:4px}.d7 .tag.b{background:#0e7fc0}
.d7 .ph{position:relative;width:100%;aspect-ratio:1.05}.d7 .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:4% 6% 8%;filter:drop-shadow(0 12px 12px #04192c33)}
.d7 h3{margin:4px 0;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;min-height:2.6em}
.d7 .fp{display:grid;line-height:1.05}.d7 .fp s,.d7 .fp small{font-size:12px;color:#3a5470}.d7 .fp b{font-size:24px;font-weight:900;letter-spacing:-.02em}
.d7 .go{margin-top:10px;display:inline-flex;gap:6px;align-items:center;border:0;background:#0d1324;color:#fff;font-weight:700;font-size:13px;padding:8px 14px;border-radius:10px}`,
  },
  {
    id: "whatsapp",
    name: "Cart + WhatsApp",
    refs: "Ghanaian Instagram and Jiji shops (Telefonika, Franko Trading): many buyers want to ask a quick question on WhatsApp before paying",
    why: "Two buttons on every card: Add to cart for people ready to buy, and a WhatsApp button that opens a chat about that exact product. It catches the buyers who would otherwise leave to DM you on Instagram.",
    card: (c) => `<article class="c">${offTag(c)}${heart}<div class="ph"><img src="${c.img}" alt="">${badge}</div><p class="cond">${c.cond} · ${c.brand}</p><h3>${c.name}</h3><div class="pr">${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b></div><div class="acts"><button class="cart">${ic("cart", 16)} Add to cart</button><button class="wa" aria-label="Ask on WhatsApp">${ic("chat", 18)}</button></div></article>`,
    css: `
.d8 .c{position:relative;display:grid;align-content:start;gap:4px;padding:8px 8px 12px;border:1px solid #e3e7ee;border-radius:18px;background:#fff}
.d8 .ph{position:relative;aspect-ratio:1;border-radius:12px;background:#b4ddf8}.d8 .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:9% 9% 15%}
.d8 .cond{margin:8px 4px 0;font-size:12px;color:#5f6880}.d8 h3{margin:0 4px;font-size:14.5px;font-weight:700;min-height:2.6em}
.d8 .pr{display:flex;align-items:baseline;gap:8px;margin:0 4px 6px}.d8 .pr s{font-size:12px;color:#7a8399}.d8 .pr b{font-size:18px;font-weight:800}
.d8 .acts{display:grid;grid-template-columns:1fr auto;gap:6px}.d8 .cart{display:flex;gap:6px;align-items:center;justify-content:center;border:0;border-radius:10px;background:#0d1324;color:#fff;font-weight:700;font-size:13.5px;padding:9px}
.d8 .wa{width:40px;border:0;border-radius:10px;background:#25d366;color:#05301a;display:grid;place-items:center}`,
  },
];

for (const f of used) copyFileSync(path.join(root, "public/images/products", f), path.join(here, "img", f));
copyFileSync(path.join(root, "public/images/badges/warranty-1-year.png"), path.join(here, "img/warranty-1-year.png"));
for (const f of ["desk-above.jpg", "desk-below.jpg", "phone-above.jpg", "phone-below.jpg"]) copyFileSync(path.join(here, "../trending-concepts/img", f), path.join(here, "img", f));

/* Design 03 Swipe Rail, with View All added at the top right (as asked). */
const section = (d) => `<div class="hd"><h2>Our Trending Products</h2><div class="tabs" role="tablist">${TABS.map((t, i) => `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === 0}">${t.label}</button>`).join("")}</div><a href="#" class="all">View All ${ic("arrow", 16)}</a><span class="nav"><button type="button" data-rail="-1" aria-label="Previous">${ic("left", 18)}</button><button type="button" data-rail="1" aria-label="Next">${ic("right", 18)}</button></span></div>${TABS.map((t, i) => `<div class="panel" data-panel="${i}"${i ? " hidden" : ""}><div class="rail">${t.items.map(d.card).join("")}</div></div>`).join("")}`;
const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  return `<img class="ctx" src="img/${k}-above.jpg" alt="Live site: trust bar"><section class="sec"><div class="w">${section(d)}</div></section><img class="ctx" src="img/${k}-below.jpg" alt="Live site: Shop by Brand">`;
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure product card styles</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* Review board for 8 product card styles inside the chosen Swipe Rail section.
   Real screenshots of the live home page above and below; desktop at true 1440px
   (scaled to fit) and a 390px phone. Tabs, arrows and swiping work. */
:root{color-scheme:light dark;--bg:light-dark(#eef1f5,#0f1218);--card:light-dark(#fff,#181c24);--fg:light-dark(#12141c,#eceef4);--mute:light-dark(#5d6475,#9aa2b6);--line:light-dark(#dfe2ea,#2a2f3b);--acc:light-dark(#0e7fc0,#4fc3f0)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 "DM Sans",system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;cursor:pointer}
.pick{position:sticky;top:0;z-index:40;background:var(--card);border-bottom:1px solid var(--line)}
.pick .in{display:flex;gap:14px;align-items:center;padding:10px max(16px,3vw);overflow-x:auto;scrollbar-width:thin}
.pick strong{flex:none;white-space:nowrap;font-size:14px}.pick strong span{color:var(--mute);font-weight:500}
.pick a{flex:none;display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:13px;color:var(--fg);text-decoration:none;white-space:nowrap}
.pick a b{color:var(--mute)}.pick a[aria-current=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}.pick a[aria-current=true] b{color:inherit;opacity:.7}
.brief{max-width:1320px;margin:0 auto;padding:22px max(16px,3vw) 10px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:start}
.brief .no{font-size:42px;line-height:1;font-weight:800;color:var(--acc)}.brief h1{font-size:28px;line-height:1.1;margin:0}
.brief p{margin:6px 0 0;color:var(--mute);max-width:80ch}.brief .refs{color:var(--fg);font-size:14px}.brief .refs span{color:var(--mute)}
.navb{display:flex;gap:6px}.nb{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:9px 12px;font-size:13px;min-height:40px}
.label{max-width:1320px;margin:0 auto;padding:6px max(16px,3vw);font-size:13px;color:var(--mute);font-weight:600}
.stagebox{max-width:1320px;margin:0 auto 10px;padding:0 max(16px,3vw)}
.fit{border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -30px #0008}
.frame{container-type:inline-size;position:relative;background:#fff;color:#0d1324;font-family:"DM Sans",system-ui,sans-serif}
.fit .frame{width:1440px;zoom:var(--z,1)}
.row2{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:410px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:410px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{width:390px;height:780px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}
/* the section: design 03 Swipe Rail + View All */
.frame .ctx{display:block;width:100%;height:auto}
.frame a{color:inherit;text-decoration:none}.frame p,.frame h3{margin:0}.frame h3{line-height:1.3}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .w{max-width:1400px;margin:0 auto;padding-inline:36px}.frame .sec{padding:44px 0 40px}
.frame .hd{display:flex;align-items:center;gap:22px;margin-bottom:22px}
.frame h2{margin:0;font-size:28px;font-weight:700;letter-spacing:-.01em;white-space:nowrap}
.frame .tabs{display:flex;gap:6px;background:#f2f3f5;border-radius:12px;padding:4px}.frame .tabs button{border:0;background:none;border-radius:9px;padding:8px 16px;font-weight:600;font-size:14px;color:#5f6880}.frame .tabs button[aria-selected=true]{background:#fff;color:#0d1324;box-shadow:0 2px 6px -2px #04192c33}
.frame .all{margin-left:auto;display:inline-flex;gap:6px;align-items:center;color:#0e7fc0;font-weight:700;font-size:15px;white-space:nowrap}
.frame .nav{display:flex;gap:8px}.frame .nav button{width:40px;height:40px;border-radius:50%;border:1px solid #dfe3ea;background:#fff;display:grid;place-items:center}
.frame .panel[hidden]{display:none}
.frame .rail{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 4*16px)/4.6);gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-behavior:smooth;padding-bottom:6px}
.frame .c{scroll-snap-align:start}
.frame .wb{position:absolute;left:8px;bottom:8px;width:45px;height:auto;filter:drop-shadow(0 3px 4px #04192c40)}
.frame .off{position:absolute;left:8px;top:8px;z-index:2;background:#e5484d;color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:4px}
.frame .fav{position:absolute;right:8px;top:8px;z-index:2;width:30px;height:30px;border-radius:50%;border:0;background:#fff;display:grid;place-items:center;color:#3a4258}
@container (max-width:700px){
  .frame .w{padding-inline:16px}.frame .sec{padding:30px 0 28px}.frame h2{font-size:21px}
  .frame .hd{flex-wrap:wrap;gap:10px}.frame .tabs{order:3;width:100%}.frame .tabs button{flex:1;padding:8px 6px;font-size:13px}.frame .nav{display:none}
  .frame .rail{grid-auto-columns:62%;gap:12px;margin-inline:-16px;padding-inline:16px;scroll-padding-inline:16px}
}
${D.map((d) => d.css).join("\n")}
@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick" aria-label="Choose a card style"><div class="in"><strong>techassure <span>· product cards (in the 03 Swipe Rail)</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Card ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide: design 03 Swipe Rail with View All at the top right. Try the tabs and the arrows.</p>
  <div class="stagebox"><div class="fit"><div class="frame d${i + 1}">${view(d, false)}</div></div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone, scrolled to the section (swipe the cards)</p><div class="phone"><div class="frame d${i + 1}">${view(d, true)}</div></div></div>
  <div class="notes"><h2>Notes</h2><ul><li><b>Section:</b> the 03 Swipe Rail you picked, now with <b>View All</b> at the top right, next to the arrows.</li><li><b>One card everywhere:</b> the card you pick here would also be used in Best Deals, Recommended and the shop page, so the whole site matches.</li><li><b>Live data:</b> names, prices, savings, colours, storage sizes and stock come from your products.</li><li><b>Warranty badge</b> at 45px on every card.</li></ul></div></div>
</section>`).join("\n")}
<script>
{
  const ids = ${JSON.stringify(D.map((d) => d.id))};
  const fit = () => document.querySelectorAll(".fit").forEach((f) => f.style.setProperty("--z", f.clientWidth / 1440));
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    fit();
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { f.scrollTop = f.querySelector(".sec").offsetTop - 120; });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    const t = e.target.closest("[data-tab]");
    if (t) { const sec = t.closest(".sec"); sec.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === t))); sec.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== t.dataset.tab)); }
    const r = e.target.closest("[data-rail]");
    if (r) { const rail = r.closest(".sec").querySelector(".panel:not([hidden]) .rail"); rail.scrollBy({ left: Number(r.dataset.rail) * rail.clientWidth * 0.8 }); }
    if (e.target.closest(".frame a")) e.preventDefault();
  });
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest?.("[data-tab]");
    if (t && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { const all = [...t.parentElement.querySelectorAll("[data-tab]")]; const n = all[(all.indexOf(t) + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length]; n.click(); n.focus(); return; }
    if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
  });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  window.addEventListener("resize", fit);
  show(location.hash.slice(1), false);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} card styles, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, ${used.size} product photos`);
