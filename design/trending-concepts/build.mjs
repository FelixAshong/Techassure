// Builds index.html: 8 designs for the home page "Our Trending Products" section.
// Each design sits between real screenshots of the live site (trust bar above, Shop by
// Brand below), at 1440px desktop width and on a 390px phone. Products, prices, discounts
// and the three tabs (New, Best Selling, UK used) come from the live mock database, picked
// the same way the site picks them (catalog.ts homeCollections).
// Run: node design/trending-concepts/build.mjs
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic } from "../homepage-concepts/ui.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
const ghs = (n) => `GH₵${n.toLocaleString("en-GH")}`;
const COND = { new: "Brand New", "uk-used": "UK Used", "open-box": "Open Box", refurbished: "Refurbished" };

/* ---------- the three tabs, picked like the live site ---------- */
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
    name: p.name, cond: COND[p.condition], used: p.condition === "uk-used", price: v.price, was: v.compareAtPrice,
    off: v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0,
    cat: p.category, img: `img/${file}`, sold: sold.get(p.id) ?? 0, stock: stock(p), sizes, brand: p.brand,
  };
};
const TABS = [
  { label: "New Products", items: [...live].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8).map(card) },
  { label: "Best Selling", items: [...live].sort((a, b) => (sold.get(b.id) ?? 0) - (sold.get(a.id) ?? 0)).slice(0, 8).map(card) },
  { label: "UK used", items: live.filter((p) => p.condition === "uk-used").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8).map(card) },
];

/* ---------- shared pieces ---------- */
const badge = `<img class="wb" src="img/warranty-1-year.png" alt="1 year warranty">`;
const price = (c) => `${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b>`;
const offTag = (c) => (c.off ? `<span class="off">-${c.off}%</span>` : "");
const heart = `<button type="button" class="fav" aria-label="Save">${ic("heart", 16, 2)}</button>`;
const cartBtn = `<button type="button" class="add" aria-label="Add to cart">${ic("cart", 17, 2)}</button>`;
const tabBtns = (cls = "tabs") => `<div class="${cls}" role="tablist">${TABS.map((t, i) => `<button type="button" role="tab" data-tab="${i}" aria-selected="${i === 0}">${t.label}</button>`).join("")}</div>`;
const panels = (render, n = 6) => TABS.map((t, i) => `<div class="panel" data-panel="${i}"${i ? " hidden" : ""}>${render(t.items.slice(0, n), t)}</div>`).join("");
const viewAll = `<a href="#" class="all">View All ${ic("arrow", 16)}</a>`;

/* The tile card the site uses now (flyer blue photo, warranty badge, cart button). */
const tile = (c) => `<article class="tile" data-cat="${c.cat}"><div class="ph">${offTag(c)}${heart}<img src="${c.img}" alt="">${badge}</div><p class="cond">${c.cond}</p><h3>${c.name}</h3><div class="pr"><span>${price(c)}</span>${cartBtn}</div></article>`;

const D = [
  {
    id: "pills",
    name: "Pill Tabs",
    refs: "Apple Store and Samsung Ghana: rounded pill tabs on the left under the heading, product tiles in one row",
    why: "Keeps your current cards, but the tabs become big rounded buttons next to the heading, so people see at once that there are three lists to flip through. Today's thin underlined tabs sit far right and are easy to miss.",
    html: () => `<div class="hd"><h2>Our Trending Products</h2>${tabBtns()}${viewAll}</div>${panels((xs) => `<div class="grid">${xs.map(tile).join("")}</div>`)}`,
    css: `
.d1 .hd{display:flex;align-items:center;gap:22px;margin-bottom:22px}.d1 .all{margin-left:auto}
.d1 .tabs{display:flex;gap:8px}.d1 .tabs button{border:1px solid #dfe3ea;background:#fff;border-radius:999px;padding:9px 18px;font-weight:600;font-size:14px;color:#3a4258}
.d1 .tabs button[aria-selected=true]{background:#0d1324;border-color:#0d1324;color:#fff}
@container (max-width:700px){.d1 .hd{flex-wrap:wrap;gap:12px}.d1 .tabs{order:3;width:100%;overflow-x:auto;scrollbar-width:none}.d1 .tabs button{flex:none;padding:8px 14px;font-size:13px}}`,
  },
  {
    id: "hero",
    name: "Hero Pick + Grid",
    refs: "Jumia 'Top selling' and Best Buy's deal blocks: one large product beside a grid of smaller ones",
    why: "The first product in each tab gets a big card with a bigger photo and an Add to cart button, so the section has a clear focus instead of six equal boxes. Good for pushing the newest launch or the best seller.",
    html: () => `<div class="hd"><h2>Our Trending Products</h2>${tabBtns()}${viewAll}</div>${panels((xs) => `<div class="mix"><article class="big"><div class="ph">${offTag(xs[0])}${heart}<img src="${xs[0].img}" alt="">${badge}</div><div class="bt"><p class="cond">${xs[0].cond} · ${xs[0].brand}</p><h3>${xs[0].name}</h3>${xs[0].sizes.length ? `<p class="sz">${xs[0].sizes.map((s) => `<span>${s}</span>`).join("")}</p>` : ""}<div class="pr">${price(xs[0])}</div><a href="#" class="btn">Add to cart ${ic("cart", 16, 2)}</a></div></article>${xs.slice(1, 7).map(tile).join("")}</div>`, 7)}`,
    css: `
.d2 .hd{display:flex;align-items:center;gap:22px;margin-bottom:22px}.d2 .all{margin-left:auto}
.d2 .tabs{display:flex;gap:22px}.d2 .tabs button{border:0;background:none;padding:6px 0;font-weight:600;font-size:15px;color:#5f6880;border-bottom:2px solid transparent}.d2 .tabs button[aria-selected=true]{color:#0e7fc0;border-color:#0e7fc0}
.d2 .mix{display:grid;grid-template-columns:2fr repeat(3,1fr);grid-template-rows:auto auto;gap:16px}
.d2 .big{grid-row:span 2;display:grid;grid-template-rows:1fr auto;border-radius:20px;background:#b4ddf8;overflow:hidden}
.d2 .big .ph{background:none;aspect-ratio:auto;min-height:300px}.d2 .big .ph img{padding:6% 10% 4%}.d2 .big .bt{padding:0 26px 24px}
.d2 .big h3{font-size:24px;text-transform:none;letter-spacing:-.01em}.d2 .big .pr{justify-content:flex-start;gap:10px;margin:6px 0 14px}.d2 .big .pr b{font-size:26px}
.d2 .sz{display:flex;gap:6px;margin:8px 0 4px}.d2 .sz span{background:#fff;border-radius:8px;padding:3px 9px;font-size:12px;font-weight:700}
.d2 .btn{display:inline-flex;gap:8px;align-items:center;background:#0d1324;color:#fff;font-weight:700;padding:12px 20px;border-radius:12px;font-size:15px}
@container (max-width:700px){.d2 .hd{flex-wrap:wrap;gap:10px}.d2 .tabs{order:3;width:100%;gap:18px}.d2 .mix{grid-template-columns:1fr 1fr;gap:10px}.d2 .big{grid-column:1/-1;grid-row:auto}.d2 .big .ph{min-height:220px}.d2 .big .bt{padding:0 16px 18px}.d2 .big h3{font-size:20px}}`,
  },
  {
    id: "rail",
    name: "Swipe Rail",
    refs: "Amazon and Back Market product rails: larger cards in one sideways row, with arrows on desktop and swipe on phones",
    why: "Shows eight products instead of six in the same height, with bigger photos. On phones the cards slide sideways with the next one peeking in, so the section is one card tall instead of a long grid people have to scroll past.",
    html: () => `<div class="hd"><h2>Our Trending Products</h2>${tabBtns()}<span class="nav"><button type="button" data-rail="-1" aria-label="Previous">${ic("left", 18)}</button><button type="button" data-rail="1" aria-label="Next">${ic("right", 18)}</button></span></div>${panels((xs) => `<div class="rail">${xs.map(tile).join("")}</div>`, 8)}`,
    css: `
.d3 .hd{display:flex;align-items:center;gap:22px;margin-bottom:22px}
.d3 .tabs{display:flex;gap:6px;background:#f2f3f5;border-radius:12px;padding:4px}.d3 .tabs button{border:0;background:none;border-radius:9px;padding:8px 16px;font-weight:600;font-size:14px;color:#5f6880}.d3 .tabs button[aria-selected=true]{background:#fff;color:#0d1324;box-shadow:0 2px 6px -2px #04192c33}
.d3 .nav{margin-left:auto;display:flex;gap:8px}.d3 .nav button{width:40px;height:40px;border-radius:50%;border:1px solid #dfe3ea;background:#fff;display:grid;place-items:center}
.d3 .rail{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 4*16px)/4.6);gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;scroll-behavior:smooth}.d3 .tile{scroll-snap-align:start}
@container (max-width:700px){.d3 .hd{flex-wrap:wrap;gap:10px}.d3 .tabs{order:3;width:100%}.d3 .tabs button{flex:1;padding:8px 6px;font-size:13px}.d3 .nav{display:none}.d3 .rail{grid-auto-columns:62%;gap:12px;margin-inline:-16px;padding-inline:16px;scroll-padding-inline:16px}}`,
  },
  {
    id: "ranked",
    name: "Top 6 Ranked",
    refs: "Netflix 'Top 10' rows and Jumia's numbered best-seller lists: big rank numbers behind each product",
    why: "Numbers make the list feel earned (these are what people actually buy) and are fun to read. Best Selling uses your real order counts, so the ranks are true, and each card shows how many sold.",
    html: () => `<div class="hd"><h2>Our Trending Products</h2>${tabBtns()}${viewAll}</div>${panels((xs, t) => `<ol class="rank">${xs.map((c, i) => `<li><span class="n">${i + 1}</span>${tile(c).replace("<h3>", `${t.label === "Best Selling" && c.sold ? `<p class="sold">${c.sold} sold</p>` : ""}<h3>`)}</li>`).join("")}</ol>`)}`,
    css: `
.d4 .hd{display:flex;align-items:center;gap:22px;margin-bottom:22px}.d4 .all{margin-left:auto}
.d4 .tabs{display:flex;gap:22px}.d4 .tabs button{border:0;background:none;padding:6px 0;font-weight:600;font-size:15px;color:#5f6880;border-bottom:2px solid transparent}.d4 .tabs button[aria-selected=true]{color:#0d1324;border-color:#0d1324}
.d4 .rank{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,1fr);gap:16px}
.d4 li{position:relative;padding-left:34px}.d4 .n{position:absolute;left:-4px;top:-14px;z-index:0;font-size:120px;line-height:1;font-weight:900;color:#fff;-webkit-text-stroke:3px #0e7fc0;letter-spacing:-.06em}
.d4 .tile{position:relative;z-index:1}.d4 .sold{margin:2px 0 0;font-size:12px;font-weight:700;color:#e5484d}
@container (max-width:700px){.d4 .hd{flex-wrap:wrap;gap:10px}.d4 .tabs{order:3;width:100%;gap:18px}.d4 .rank{grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:56%;overflow-x:auto;scrollbar-width:none;margin-inline:-16px;padding-inline:16px;gap:10px}.d4 .n{font-size:96px}}`,
  },
  {
    id: "dark",
    name: "Navy Spotlight",
    refs: "Apple's dark 'The latest' shelf and Samsung's offer bands: the product row sits on a deep coloured panel",
    why: "Uses the same deep navy as your hero, so the trending row stands out from the white page around it and feels like a second showcase. The light-blue photo boxes pop strongly against the dark.",
    html: () => `<div class="band"><div class="hd"><div><p class="k">Live from our stock</p><h2>Our Trending Products</h2></div>${tabBtns()}${viewAll}</div>${panels((xs) => `<div class="grid">${xs.map(tile).join("")}</div>`)}</div>`,
    css: `
.d5 .band{border-radius:26px;padding:30px 30px 34px;color:#fff;background:radial-gradient(120% 140% at 70% 0%,#1c5a8a 0%,#253c74 45%,#342059 100%)}
.d5 .hd{display:flex;align-items:flex-end;gap:22px;margin-bottom:22px}.d5 .k{margin:0 0 2px;color:#22c2d0;font-size:12px;font-weight:700;letter-spacing:.18em;text-transform:uppercase}.d5 .all{margin-left:auto;color:#fff}
.d5 .tabs{display:flex;gap:8px}.d5 .tabs button{border:1px solid #ffffff40;background:none;color:#ffffffcc;border-radius:999px;padding:8px 16px;font-weight:600;font-size:14px}.d5 .tabs button[aria-selected=true]{background:#22c2d0;border-color:#22c2d0;color:#04192c}
.d5 .tile{background:#ffffff0f;border-radius:18px;padding:8px 8px 12px}.d5 .cond{color:#ffffffa6}.d5 .tile h3{color:#fff}.d5 .pr b{color:#fff}.d5 .pr s{color:#ffffff8c}.d5 .add{background:#22c2d0;color:#04192c;border:0}
@container (max-width:700px){.d5 .band{border-radius:0;margin-inline:-16px;padding:22px 16px}.d5 .hd{flex-wrap:wrap;gap:12px}.d5 .tabs{order:3;width:100%;overflow-x:auto}.d5 .tabs button{flex:none;font-size:13px;padding:7px 13px}}`,
  },
  {
    id: "list",
    name: "Detail Cards",
    refs: "Swappa and Back Market listings: photo on the left, the facts buyers compare (storage, condition, stock) on the right",
    why: "For phones, people choose by storage and condition. These wider cards show the storage sizes and how many are left before anyone clicks, which cuts down on 'is the 512GB available?' messages.",
    html: () => `<div class="hd"><h2>Our Trending Products</h2>${tabBtns()}${viewAll}</div>${panels((xs) => `<div class="cards">${xs.map((c) => `<article class="lc"><div class="ph">${offTag(c)}<img src="${c.img}" alt="">${badge}</div><div class="bd"><p class="cond">${c.cond} · ${c.brand}</p><h3>${c.name}</h3>${c.sizes.length ? `<p class="sz">${c.sizes.map((s) => `<span>${s}</span>`).join("")}</p>` : ""}<p class="st"><i></i>${c.stock <= 3 ? `Only ${c.stock} left` : "In stock"} · pickup at UPSA or delivery</p><div class="pr"><span>${price(c)}</span>${cartBtn}</div></div></article>`).join("")}</div>`)}`,
    css: `
.d6 .hd{display:flex;align-items:center;gap:22px;margin-bottom:22px}.d6 .all{margin-left:auto}
.d6 .tabs{display:flex;gap:22px}.d6 .tabs button{border:0;background:none;padding:6px 0;font-weight:600;font-size:15px;color:#5f6880;border-bottom:2px solid transparent}.d6 .tabs button[aria-selected=true]{color:#0e7fc0;border-color:#0e7fc0}
.d6 .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.d6 .lc{display:grid;grid-template-columns:42% 1fr;gap:16px;align-items:center;padding:12px;border:1px solid #e7eaf1;border-radius:18px;background:#fff}
.d6 .lc .ph{aspect-ratio:1}.d6 .bd{display:grid;gap:4px}.d6 .lc h3{font-size:15px}
.d6 .sz{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0}.d6 .sz span{border:1px solid #dfe3ea;border-radius:7px;padding:2px 8px;font-size:12px;font-weight:700}
.d6 .st{display:flex;align-items:center;gap:6px;margin:0;font-size:12px;color:#5f6880}.d6 .st i{width:7px;height:7px;border-radius:50%;background:#1fa463}
@container (max-width:700px){.d6 .hd{flex-wrap:wrap;gap:10px}.d6 .tabs{order:3;width:100%;gap:18px}.d6 .cards{grid-template-columns:1fr;gap:10px}.d6 .lc{grid-template-columns:38% 1fr;gap:12px;padding:10px}}`,
  },
  {
    id: "flyer",
    name: "Flyer Cards",
    refs: "techassure's own Instagram flyers: sky-blue panel, product name in capitals, old price struck over a big new price",
    why: "Each card looks like a mini version of the flyers your customers already know, with the price as the loudest thing. It ties the website to your Instagram so returning followers feel at home.",
    html: () => `<div class="hd"><h2>Our Trending Products</h2>${tabBtns()}${viewAll}</div>${panels((xs) => `<div class="grid">${xs.map((c) => `<article class="fc">${c.off ? `<span class="mega">MEGA SALES</span>` : `<span class="mega new">${c.used ? "UK USED" : "NEW"}</span>`}${heart}<img src="${c.img}" alt="">${badge}<h3>${c.name}</h3><div class="fp">${c.was ? `<s>${ghs(c.was)}</s>` : `<small>From</small>`}<b>${ghs(c.price)}</b></div><a href="#" class="go">Order now ${ic("arrow", 14, 2.2)}</a></article>`).join("")}</div>`)}`,
    css: `
.d7 .hd{display:flex;align-items:center;gap:22px;margin-bottom:22px}.d7 .all{margin-left:auto}
.d7 .tabs{display:flex;gap:8px}.d7 .tabs button{border:0;background:#f2f3f5;border-radius:8px;padding:8px 14px;font-weight:700;font-size:13px;letter-spacing:.02em;color:#3a4258}.d7 .tabs button[aria-selected=true]{background:#0d1324;color:#fff}
.d7 .fc{position:relative;display:grid;justify-items:center;text-align:center;padding:14px 12px 16px;border-radius:20px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}
.d7 .mega{justify-self:start;background:#0d1324;color:#fff;font-size:10.5px;font-weight:800;letter-spacing:.08em;padding:4px 8px;border-radius:4px}.d7 .mega.new{background:#0e7fc0}
.d7 .fc>img:not(.wb){width:100%;aspect-ratio:1;object-fit:contain;padding:6px 8px;filter:drop-shadow(0 12px 12px #04192c33)}
.d7 .fc .wb{position:absolute;left:12px;top:46%}
.d7 .fc h3{margin:6px 0 4px;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;min-height:2.6em}
.d7 .fp{display:grid;line-height:1.05}.d7 .fp s,.d7 .fp small{font-size:12px;color:#3a5470}.d7 .fp b{font-size:24px;font-weight:900;letter-spacing:-.02em}
.d7 .go{margin-top:10px;display:inline-flex;gap:6px;align-items:center;background:#0d1324;color:#fff;font-weight:700;font-size:13px;padding:8px 14px;border-radius:10px}
@container (max-width:700px){.d7 .hd{flex-wrap:wrap;gap:10px}.d7 .tabs{order:3;width:100%}.d7 .fp b{font-size:20px}}`,
  },
  {
    id: "chips",
    name: "Category Chips",
    refs: "Best Buy and Telefonika (Ghana): a row of category chips above the products, so people narrow the list without leaving the home page",
    why: "Adds a second row of chips (All, Phones, Laptops, TVs, Sounds…) under the tabs, so someone who only wants laptops sees only laptops. The chips filter instantly on the page.",
    html: () => `<div class="hd"><h2>Our Trending Products</h2>${tabBtns()}${viewAll}</div><div class="chips" role="group" aria-label="Filter by category">${[["All", ""], ["Phones", "phones"], ["Laptops", "laptops"], ["iPads", "tablets"], ["TVs & AC", "televisions air-conditioners"], ["Sounds", "audio"], ["Gaming", "gaming"], ["Watches", "wearables"]].map(([c, k], i) => `<button type="button" data-cats="${k}" aria-pressed="${i === 0}">${c}</button>`).join("")}</div>${panels((xs) => `<div class="grid">${xs.map(tile).join("")}</div>`)}`,
    css: `
.d8 .hd{display:flex;align-items:center;gap:22px;margin-bottom:14px}.d8 .all{margin-left:auto}
.d8 .tabs{display:flex;gap:22px}.d8 .tabs button{border:0;background:none;padding:6px 0;font-weight:600;font-size:15px;color:#5f6880;border-bottom:2px solid transparent}.d8 .tabs button[aria-selected=true]{color:#0e7fc0;border-color:#0e7fc0}
.d8 .chips{display:flex;gap:8px;margin-bottom:18px;overflow-x:auto;scrollbar-width:none}.d8 .chips button{flex:none;border:1px solid #dfe3ea;background:#fff;border-radius:999px;padding:7px 14px;font-size:13px;font-weight:600;color:#3a4258}.d8 .chips button[aria-pressed=true]{background:#e1f1fb;border-color:#0e7fc0;color:#0e7fc0}
@container (max-width:700px){.d8 .hd{flex-wrap:wrap;gap:10px}.d8 .tabs{order:3;width:100%;gap:18px}}`,
  },
];

for (const f of used) copyFileSync(path.join(root, "public/images/products", f), path.join(here, "img", f));
copyFileSync(path.join(root, "public/images/badges/warranty-1-year.png"), path.join(here, "img/warranty-1-year.png"));

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  return `<img class="ctx" src="img/${k}-above.jpg" alt="Live site: trust bar"><section class="sec"><div class="w">${d.html()}</div></section><img class="ctx" src="img/${k}-below.jpg" alt="Live site: Shop by Brand">`;
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure trending products designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* Review board for 8 "Our Trending Products" designs.
   Each design sits between real screenshots of the live home page, at true 1440px desktop
   size (scaled to fit) and on a 390px phone. Tabs, rails and chips work. */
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
/* inside the sample: the site's own section and tile card */
.frame .ctx{display:block;width:100%;height:auto}
.frame a{color:inherit;text-decoration:none}.frame p{margin:0}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .w{max-width:1400px;margin:0 auto;padding-inline:36px}
.frame .sec{padding:44px 0 40px}
.frame h2{margin:0;font-size:28px;font-weight:700;letter-spacing:-.01em;white-space:nowrap}
.frame .all{display:inline-flex;gap:6px;align-items:center;color:#0e7fc0;font-weight:700;font-size:15px;white-space:nowrap}
.frame .panel[hidden],.frame .tile[hidden]{display:none}
.frame .grid{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}
.frame .tile{display:grid;align-content:start;gap:4px}
.frame .ph{position:relative;aspect-ratio:1;border-radius:16px;background:#b4ddf8;overflow:hidden}
.frame .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:9% 9% 15%;filter:drop-shadow(0 10px 12px #04192c2e)}
.frame .wb{position:absolute;left:8px;bottom:8px;width:45px;height:auto;filter:drop-shadow(0 3px 4px #04192c40)}
.frame .off{position:absolute;left:8px;top:8px;z-index:1;background:#e5484d;color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:4px}
.frame .fav{position:absolute;right:8px;top:8px;z-index:1;width:30px;height:30px;border-radius:50%;border:0;background:#fff;display:grid;place-items:center;color:#3a4258}
.frame .cond{margin-top:8px;font-size:12px;color:#5f6880}
.frame .tile h3,.frame h3{margin:0;font-size:13.5px;font-weight:600;text-transform:uppercase;letter-spacing:.02em;line-height:1.3}
.frame .pr{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin-top:6px}.frame .pr span{display:grid;line-height:1.15}
.frame .pr s{font-size:12px;color:#7a8399}.frame .pr b{font-size:18px;font-weight:800}
.frame .add{flex:none;width:34px;height:34px;border-radius:50%;border:1px solid #dfe3ea;background:#fff;display:grid;place-items:center;color:#0e7fc0}
@container (max-width:700px){.frame .w{padding-inline:16px}.frame .sec{padding:30px 0 28px}.frame h2{font-size:21px}.frame .grid{grid-template-columns:1fr 1fr;gap:10px}.frame .pr b{font-size:16px}.frame .tile h3{font-size:12.5px}}
${D.map((d) => d.css).join("\n")}
@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick" aria-label="Choose a design"><div class="in"><strong>techassure <span>· trending products</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide (the trust bar above and Shop by Brand below are screenshots of the live site). Try the tabs.</p>
  <div class="stagebox"><div class="fit"><div class="frame d${i + 1}">${view(d, false)}</div></div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone, scrolled to the section (scroll inside it)</p><div class="phone"><div class="frame d${i + 1}">${view(d, true)}</div></div></div>
  <div class="notes"><h2>How it works on the site</h2><ul><li><b>Live products:</b> the three tabs are picked like the site does today: New Products (newest in stock), Best Selling (most ordered, from your real orders) and UK used.</li><li><b>Prices and discounts</b> come from your stock, so they change when you edit a product.</li><li><b>Warranty badge</b> at the size you chose (45px) on every product, since all carry 1 year.</li><li><b>Keyboard:</b> the tabs work with the arrow keys, as they do now.</li></ul></div></div>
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
    const c = e.target.closest(".chips button");
    if (c) {
      c.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === c)));
      const want = c.dataset.cats.split(" ").filter(Boolean);
      c.closest(".sec").querySelectorAll(".tile").forEach((t) => (t.hidden = want.length > 0 && !want.includes(t.dataset.cat)));
    }
    if (e.target.closest(".frame a")) e.preventDefault();
  });
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest?.("[data-tab]");
    if (t && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { const all = [...t.parentElement.querySelectorAll("[data-tab]")]; const n = all[(all.indexOf(t) + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length]; n.click(); n.focus(); return; }
    if (e.target.closest?.("input,textarea")) return;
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
console.log(`index.html: ${D.length} designs, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, ${used.size} product photos`);
