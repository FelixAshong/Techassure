// Builds index.html: 8 category dropdown (mega menu) designs for the techassure header.
// Each design shows the real header with a category hovered and its dropdown open, for
// iPhone / Samsung / Laptops / Audio, at desktop width and in a phone frame.
// Data: the live mock database (.data/db.json). Run: node design/megamenu-concepts/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic as base } from "../homepage-concepts/ui.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const db = JSON.parse(readFileSync(path.join(here, "../../.data/db.json"), "utf8"));

const extra = {
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
};
const ic = (n, s = 20, w = 2) =>
  extra[n]
    ? `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${extra[n]}</svg>`
    : base(n, s, w);
const ghs = (n) => `GH₵${n.toLocaleString("en-GH")}`;

/* ---------- data from the live catalogue ---------- */
const live = db.products.filter((p) => p.status === "active" && p.variants.some((v) => v.stock > 0));
const card = (p) => {
  const v = [...p.variants].filter((x) => x.stock > 0).sort((a, b) => a.price - b.price)[0];
  const storage = [...new Set(p.variants.flatMap((x) => x.label.match(/\b\d+(GB|TB)\b/g) ?? []))];
  return { name: p.name.replace(/^Samsung /, ""), slug: p.slug, cond: p.condition, price: v.price, was: v.compareAtPrice, img: p.images[0].split("/").pop(), storage, brand: p.brand, created: p.createdAt };
};
const CATS = [
  { key: "iphone", label: "iPhone", plural: "iPhones", f: (p) => p.category === "phones" && p.brand === "Apple", family: (p) => (/Air/.test(p.name) ? "iPhone Air" : `iPhone ${p.name.match(/\d+/)?.[0]} series`) },
  { key: "samsung", label: "Samsung", plural: "Samsung phones", f: (p) => p.brand === "Samsung", family: (p) => (/Z Fold|Z Flip/.test(p.name) ? "Galaxy Z foldables" : /Galaxy S/.test(p.name) ? "Galaxy S series" : "Galaxy A series") },
  { key: "laptops", label: "Laptops", plural: "laptops", f: (p) => p.category === "laptops", family: (p) => (p.name.startsWith("MacBook") ? "MacBook" : p.name.startsWith("iMac") ? "iMac" : `${p.brand} laptops`) },
  { key: "audio", label: "Audio", plural: "audio products", f: (p) => p.category === "audio", family: (p) => (p.name.startsWith("AirPods") ? "AirPods" : p.brand) },
].map((c) => {
  const ps = live.filter(c.f);
  const items = ps.map((p) => ({ ...card(p), family: c.family(p) })).sort((a, b) => (a.cond !== b.cond ? (a.cond === "new" ? -1 : 1) : b.created.localeCompare(a.created) || b.price - a.price)); // new first, newest models first
  const famMap = new Map();
  for (const it of items) famMap.set(it.family, [...(famMap.get(it.family) ?? []), it]);
  const families = [...famMap.entries()]
    .map(([name, list]) => ({ name, list, from: Math.min(...list.map((x) => x.price)), newest: list.map((x) => x.created).sort().at(-1), top: Math.max(...list.map((x) => x.price)) }))
    .sort((a, b) => b.newest.localeCompare(a.newest) || b.top - a.top); // newest family first
  const bands = [["Under GH₵5,000", 0, 4999], ["GH₵5,000 – 10,000", 5000, 9999], ["GH₵10,000 – 20,000", 10000, 19999], ["GH₵20,000 and above", 20000, 1e9]].map(([l, a, b]) => [l, items.filter((x) => x.price >= a && x.price <= b).length]).filter(([, n]) => n);
  const storage = [...new Set(items.flatMap((x) => x.storage))].sort((a, b) => parseInt(a) * (/TB/.test(a) ? 1024 : 1) - parseInt(b) * (/TB/.test(b) ? 1024 : 1));
  const deal = [...items].filter((x) => x.was).sort((a, b) => b.was - b.price - (a.was - a.price))[0] ?? items[0];
  return { ...c, items, families, bands, storage, deal, nNew: items.filter((x) => x.cond === "new").length, nUsed: items.filter((x) => x.cond === "uk-used").length };
});

const tag = (x) => (x.cond === "uk-used" ? `<em class="t used">UK used</em>` : `<em class="t">New</em>`);
const price = (x) => `<b class="pr">${ghs(x.price)}</b>${x.was ? `<s>${ghs(x.was)}</s>` : ""}`;
const off = (x) => (x.was ? Math.round((1 - x.price / x.was) * 100) : 0);
const QUICK = (c) => [["Compare models", "grid"], [`Swap your old ${c.key === "laptops" ? "laptop" : "phone"}`, "refresh"], ["Deals & price drops", "tag"], ["Delivery & pickup", "truck"]];

/* ---------- the real header (strip, logo row, icon category row) ---------- */
const NAV = [["iPhone", "phone"], ["Samsung", "phone"], ["Laptops", "laptop"], ["iPads", "tablet"], ["Watches", "watch"], ["Audio", "headphones"], ["Gaming", "gamepad"], ["Accessories", "plug"], ["UK used", "battery"], ["Swap & Sell", "refresh"]];
const header = (c) => `
<div class="strip"><b>MEGA SALES</b><span>Real price drops on phones, laptops &amp; audio · 1-year warranty on new devices</span><a href="#">Shop deals ›</a></div>
<div class="logorow"><div class="w"><a href="#" class="brand"><img src="img/logo-dark.png" alt="techassure"><small>Life ahead, get assured!!</small></a><span class="q">${ic("search", 18)}<span>Search 70+ phones, laptops &amp; accessories</span><i>Search</i></span><div class="acts"><a href="#">${ic("pin", 21, 1.8)}<small>Track</small></a><a href="#">${ic("user", 21, 1.8)}<small>Hi, Ama</small></a><a href="#" class="cart">${ic("cart", 21, 1.8)}<b class="n">2</b><small>Cart</small></a></div></div></div>
<nav class="cats"><div class="w">${NAV.map(([l, i]) => `<a href="#"${l === c.label ? ' class="hov" aria-expanded="true"' : ""}>${ic(i, 17)} ${l}${l === c.label ? ` ${ic("down", 13)}` : ""}</a>`).join("")}</div></nav>`;

/* ---------- the 8 dropdown designs ---------- */
const D = [
  {
    id: "flyout",
    name: "Apple Flyout",
    refs: "apple.com's menu: big model names on the left, small quick links and price ranges beside them, nothing else",
    why: "The cleanest and fastest to scan. Model names are big enough to tap, and the quick links answer the questions people actually ask (compare, swap, deals, delivery). No photos, so it opens instantly even on slow data.",
    panel: (c) => `<div class="w cols">
  <div><p class="lab">Shop ${c.label}</p>${c.items.slice(0, 7).map((x) => `<a href="#" class="big">${x.name}</a>`).join("")}<a href="#" class="all">View all ${c.items.length} ${c.plural} ${ic("arrow", 15)}</a></div>
  <div><p class="lab">Quick links</p>${QUICK(c).map(([l]) => `<a href="#" class="sm">${l}</a>`).join("")}${c.nUsed ? `<a href="#" class="sm">UK used ${c.label} (${c.nUsed})</a>` : ""}</div>
  <div><p class="lab">Shop by price</p>${c.bands.map(([l, n]) => `<a href="#" class="sm">${l} <span>${n}</span></a>`).join("")}</div>
</div>`,
    css: `
.d1 .panel{padding:34px 0 40px}.d1 .cols{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:40px}
.d1 .lab{font-size:12px;color:#6e6e73;margin:0 0 12px}
.d1 .big{display:block;font-size:22px;font-weight:700;line-height:1.25;padding:3px 0;color:#1d1d1f}.d1 .big:hover{color:#0e7fc0}
.d1 .all{display:inline-flex;gap:6px;align-items:center;margin-top:12px;color:#0e7fc0;font-weight:600;font-size:14px}
.d1 .sm{display:block;font-size:14px;font-weight:600;padding:5px 0;color:#1d1d1f}.d1 .sm span{color:#6e6e73;font-weight:400;margin-left:4px}.d1 .sm:hover{color:#0e7fc0}
@container (max-width:700px){.d1 .cols{grid-template-columns:1fr;gap:22px}.d1 .big{font-size:19px}}`,
  },
  {
    id: "strip",
    name: "Product Strip",
    refs: "samsung.com and Back Market: a row of product photos with 'From' prices straight in the menu",
    why: "Shoppers see the actual phones and their prices before they even click, which suits people comparing models on price. Works well because your photos are now clean cut-outs.",
    panel: (c) => `<div class="w"><div class="top"><strong>${c.label} <span>${c.items.length} in stock</span></strong><a href="#">Shop all ${c.plural} ${ic("arrow", 15)}</a></div>
<div class="row">${c.items.slice(0, 6).map((x) => `<a href="#" class="tile"><span class="ph"><img src="img/${x.img}" alt="">${off(x) ? `<i class="off">-${off(x)}%</i>` : ""}</span>${tag(x)}<b class="nm">${x.name}</b><span class="from">From ${price(x)}</span></a>`).join("")}</div>
<div class="chips">${QUICK(c).map(([l, i]) => `<a href="#">${ic(i, 15)} ${l}</a>`).join("")}</div></div>`,
    css: `
.d2 .panel{padding:22px 0 24px}.d2 .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
.d2 .top strong{font-size:18px}.d2 .top span{color:#5f6880;font-weight:500;font-size:13px;margin-left:6px}.d2 .top a{color:#0e7fc0;font-weight:700;font-size:14px;display:inline-flex;gap:6px;align-items:center}
.d2 .row{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
.d2 .tile{display:grid;gap:4px;align-content:start}.d2 .ph{position:relative;aspect-ratio:1;border-radius:12px;background:linear-gradient(180deg,#e4f3fd,#c9e6f8);display:grid;place-items:center;margin-bottom:6px}
.d2 .ph img{width:78%;height:78%;object-fit:contain;transition:transform .25s}.d2 .tile:hover img{transform:scale(1.05)}
.d2 .nm{font-size:13.5px;font-weight:600}.d2 .from{font-size:12px;color:#5f6880}.d2 .from .pr{color:#0d1324;font-size:14px}.d2 .from s{display:block;font-size:11px}
.d2 .chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;padding-top:16px;border-top:1px solid #e7eaf1}
.d2 .chips a{display:inline-flex;gap:6px;align-items:center;border:1px solid #e2e7ef;border-radius:999px;padding:7px 12px;font-size:13px;font-weight:600}.d2 .chips .ic{color:#0e7fc0}
@container (max-width:700px){.d2 .row{grid-template-columns:repeat(2,minmax(0,1fr))}.d2 .tile:nth-child(n+5){display:none}}`,
  },
  {
    id: "split",
    name: "Split Panel",
    refs: "Best Buy and Jumia: all categories down the left, the hovered one's models in the middle, a featured deal on the right",
    why: "The most complete. You can move between categories without leaving the menu, see new and UK used side by side with prices, and every open shows a real deal. Familiar to anyone who shops on Jumia.",
    panel: (c) => `<div class="w grid">
<ul class="side">${NAV.slice(0, 9).map(([l, i]) => `<li${l === c.label ? ' class="on"' : ""}>${ic(i, 16)} ${l} ${ic("chev", 14)}</li>`).join("")}</ul>
<div class="lists"><div><p class="lab">Brand new</p>${c.items.filter((x) => x.cond === "new").slice(0, 7).map((x) => `<a href="#"><span>${x.name}</span><b>${ghs(x.price)}</b></a>`).join("")}</div>
${c.nUsed ? `<div><p class="lab">UK used · tested</p>${c.items.filter((x) => x.cond === "uk-used").slice(0, 7).map((x) => `<a href="#"><span>${x.name}</span><b>${ghs(x.price)}</b></a>`).join("")}</div>` : `<div><p class="lab">Shop by price</p>${c.bands.map(([l, n]) => `<a href="#"><span>${l}</span><b>${n}</b></a>`).join("")}</div>`}</div>
<a href="#" class="feat"><em>Deal of the week</em><img src="img/${c.deal.img}" alt=""><b>${c.deal.name}</b><span>${price(c.deal)}</span>${c.deal.was ? `<i>Save ${ghs(c.deal.was - c.deal.price)}</i>` : ""}<u>Shop now ${ic("arrow", 14)}</u></a>
</div>`,
    css: `
.d3 .panel{padding:0}.d3 .grid{display:grid;grid-template-columns:220px minmax(0,1fr) 260px;min-height:360px;padding:0}
.d3 .side{list-style:none;margin:0;padding:14px 0;border-right:1px solid #e7eaf1;background:#f8fafc}
.d3 .side li{display:flex;gap:10px;align-items:center;padding:9px 18px;font-size:14px;font-weight:600;color:#3a4258}.d3 .side li .ic:last-child{margin-left:auto;opacity:.35}
.d3 .side .ic:first-child{color:#0e7fc0}.d3 .side li.on{background:#fff;color:#0e7fc0;box-shadow:inset 3px 0 0 #0e7fc0}.d3 .side li.on .ic:last-child{opacity:1}
.d3 .lists{display:grid;grid-template-columns:1fr 1fr;gap:28px;padding:22px 26px}
.d3 .lab{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5f6880;margin:0 0 8px}
.d3 .lists a{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px dashed #e7eaf1;font-size:14px}.d3 .lists a b{white-space:nowrap}.d3 .lists a:hover span{color:#0e7fc0}
.d3 .feat{margin:18px 18px 18px 0;border-radius:16px;background:linear-gradient(180deg,#eef7fe,#d6ebf9);padding:16px;display:grid;gap:4px;align-content:start;position:relative}
.d3 .feat em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#0e7fc0}
.d3 .feat img{width:70%;justify-self:center;margin:6px 0;filter:drop-shadow(0 10px 12px #04192c33)}.d3 .feat b{font-size:15px}.d3 .feat .pr{font-size:18px}.d3 .feat s{margin-left:6px;color:#5f6880;font-size:12px}
.d3 .feat i{font-style:normal;justify-self:start;background:#e5484d;color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:4px}.d3 .feat u{text-decoration:none;color:#0e7fc0;font-weight:700;font-size:13px;display:inline-flex;gap:5px;align-items:center;margin-top:6px}
@container (max-width:700px){.d3 .grid{grid-template-columns:1fr}.d3 .side{display:none}.d3 .lists{grid-template-columns:1fr;padding:16px}.d3 .feat{margin:0 16px 16px}}`,
  },
  {
    id: "promo",
    name: "Families & Promo",
    refs: "Currys and iStore: links grouped by model family, condition and storage, with a big promo banner on the right",
    why: "Helps people who know roughly what they want ('a 256GB iPhone 16-something') narrow down in one click, and the sky-blue Mega Sales banner keeps your flyer look inside the menu.",
    panel: (c) => `<div class="w cols">
<div><p class="lab">By model</p>${c.families.map((f) => `<a href="#">${f.name} <span>from ${ghs(f.from)}</span></a>`).join("")}</div>
<div><p class="lab">By condition</p><a href="#">Brand new <span>${c.nNew}</span></a>${c.nUsed ? `<a href="#">UK used, tested <span>${c.nUsed}</span></a>` : ""}<a href="#">On sale <span>${c.items.filter((x) => x.was).length}</span></a>
${c.storage.length > 1 ? `<p class="lab sp">By storage</p><div class="pills">${c.storage.map((s) => `<a href="#">${s}</a>`).join("")}</div>` : `<p class="lab sp">By price</p>${c.bands.map(([l, n]) => `<a href="#">${l} <span>${n}</span></a>`).join("")}`}</div>
<a href="#" class="ban"><b class="mega">MEGA SALES</b><strong>${c.deal.name}</strong><span>${c.deal.was ? `<s>${ghs(c.deal.was)}</s>` : ""}<b>${ghs(c.deal.price).replace("GH₵", "GHS ")}</b></span><u>Shop the deal ${ic("arrow", 14)}</u><img src="img/${c.deal.img}" alt=""></a>
</div>`,
    css: `
.d4 .panel{padding:28px 0 30px}.d4 .cols{display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:36px}
.d4 .lab{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5f6880;margin:0 0 10px}.d4 .lab.sp{margin-top:20px}
.d4 .cols>div>a{display:block;padding:6px 0;font-size:14.5px;font-weight:600}.d4 .cols>div>a span{color:#5f6880;font-weight:400;font-size:13px;margin-left:4px}.d4 .cols>div>a:hover{color:#0e7fc0}
.d4 .pills{display:flex;flex-wrap:wrap;gap:8px}.d4 .pills a{border:1px solid #e2e7ef;border-radius:8px;padding:6px 12px;font-size:13px;font-weight:700}.d4 .pills a:hover{border-color:#0e7fc0;color:#0e7fc0}
.d4 .ban{position:relative;overflow:hidden;border-radius:18px;background:linear-gradient(180deg,#c6e5f8,#b4dcf5);padding:22px;display:grid;align-content:start;gap:6px;min-height:240px}
.d4 .mega{justify-self:start;background:#0d1324;color:#fff;font-size:11px;font-weight:800;letter-spacing:.06em;padding:3px 8px;border-radius:4px}
.d4 .ban strong{font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;max-width:55%;margin-top:6px}
.d4 .ban span{display:grid;max-width:55%}.d4 .ban s{color:#5f6880;font-size:13px}.d4 .ban span b{font-size:28px;font-weight:900;letter-spacing:-.01em}
.d4 .ban u{text-decoration:none;font-weight:700;font-size:13px;display:inline-flex;gap:5px;align-items:center;margin-top:8px}
.d4 .ban img{position:absolute;right:-4%;bottom:-6%;width:52%;filter:drop-shadow(0 14px 16px #04192c44)}
@container (max-width:700px){.d4 .cols{grid-template-columns:1fr;gap:20px}}`,
  },
  {
    id: "pricelist",
    name: "Flyer Price List",
    refs: "Your own Instagram flyers and the printed price lists in phone shops: big category name, model-by-model prices with dotted leaders, a flyer card",
    why: "The most techassure option: it is your flyer, turned into a menu. Ghanaian buyers ask 'how much?' first, and this answers it for every model at a glance, with new and UK used kept apart.",
    panel: (c) => `<div class="w cols">
<div class="head"><strong>${c.label.toUpperCase()}</strong><span>Price list · updated today</span><small>Life ahead, get assured!!</small><a href="#">See all ${ic("arrow", 14)}</a></div>
<div class="list"><p class="lab">Brand new</p>${c.items.filter((x) => x.cond === "new").slice(0, 8).map((x) => `<a href="#"><span>${x.name}</span><i></i>${x.was ? `<s>${ghs(x.was)}</s>` : ""}<b>${ghs(x.price)}</b></a>`).join("")}</div>
${c.nUsed ? `<div class="list"><p class="lab">UK used · tested</p>${c.items.filter((x) => x.cond === "uk-used").slice(0, 8).map((x) => `<a href="#"><span>${x.name}</span><i></i>${x.was ? `<s>${ghs(x.was)}</s>` : ""}<b>${ghs(x.price)}</b></a>`).join("")}</div>` : `<div class="list"><p class="lab">More</p>${c.items.filter((x) => x.cond === "new").slice(8, 14).map((x) => `<a href="#"><span>${x.name}</span><i></i><b>${ghs(x.price)}</b></a>`).join("") || QUICK(c).map(([l]) => `<a href="#"><span>${l}</span></a>`).join("")}</div>`}
<a href="#" class="fly"><img class="lg" src="img/logo-dark.png" alt=""><hr><span class="mn">${c.deal.name.toUpperCase()}</span><hr>${c.deal.was ? `<s>GHS ${c.deal.was.toLocaleString()}</s>` : ""}<b>GHS ${c.deal.price.toLocaleString()}</b><img class="p" src="img/${c.deal.img}" alt=""><em>1 Year warranty</em></a>
</div>`,
    css: `
.d5 .panel{background:linear-gradient(180deg,#d4ecfa,#c3e3f7);padding:26px 0 28px}
.d5 .cols{display:grid;grid-template-columns:200px minmax(0,1fr) minmax(0,1fr) 220px;gap:30px;align-items:start}
.d5 .head{display:grid;gap:4px}.d5 .head strong{font-size:40px;font-weight:900;line-height:1;letter-spacing:-.01em}.d5 .head span{font-size:13px;font-weight:600;color:#3a4258}
.d5 .head small{font-size:10px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin-top:10px}.d5 .head a{margin-top:12px;font-weight:800;font-size:13px;display:inline-flex;gap:5px;align-items:center;background:#0d1324;color:#fff;padding:9px 14px;border-radius:8px;justify-self:start}
.d5 .lab{font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;margin:0 0 6px;border-bottom:2px solid #0d1324;padding-bottom:6px}
.d5 .list a{display:flex;align-items:baseline;gap:6px;padding:6px 0;font-size:13.5px;font-weight:600}
.d5 .list span{text-transform:uppercase;letter-spacing:.02em;font-size:12.5px;line-height:1.3}.d5 .list i{flex:1;border-bottom:2px dotted #0d132455;min-width:12px;transform:translateY(-3px)}
.d5 .list s{color:#3a4258;font-size:11px}.d5 .list b{font-weight:900;white-space:nowrap}.d5 .list a:hover span{color:#0e7fc0}
.d5 .fly{background:#fff;border-radius:14px;padding:14px;display:grid;justify-items:center;text-align:center;gap:4px;box-shadow:0 14px 30px -18px #04192c88}
.d5 .fly .lg{height:22px}.d5 .fly hr{width:100%;border:0;border-top:1.5px solid #0d1324;margin:6px 0}.d5 .fly .mn{font-size:11px;letter-spacing:.06em}
.d5 .fly s{font-size:12px;color:#5f6880}.d5 .fly b{font-size:26px;font-weight:900}.d5 .fly .p{width:70%;margin:4px 0}.d5 .fly em{font-style:normal;font-size:10px;font-weight:800;background:#0d1324;color:#fff;padding:3px 8px;border-radius:4px}
@container (max-width:1100px){.d5 .cols{grid-template-columns:repeat(2,minmax(0,1fr))}.d5 .head{grid-column:1/-1}.d5 .fly{display:none}}
@container (max-width:700px){.d5 .cols{grid-template-columns:1fr;gap:18px}.d5 .head strong{font-size:30px}.d5 .head small,.d5 .fly{display:none}}`,
  },
  {
    id: "compact",
    name: "Compact Card",
    refs: "Jumia app and Shopify themes: a small card that drops from the hovered word, not a full-width panel",
    why: "The lightest touch: it never covers the hero, so the page still feels calm. Six top models with tiny photos and prices, plus one 'View all' link. Best if you want the menu to stay out of the way.",
    panel: (c) => `<div class="card"><p class="lab">Popular ${c.plural}</p>${c.items.slice(0, 6).map((x) => `<a href="#"><img src="img/${x.img}" alt=""><span><b>${x.name}</b>${x.cond === "uk-used" ? "UK used · " : ""}From ${ghs(x.price)}</span>${x.was ? `<i>-${off(x)}%</i>` : ""}</a>`).join("")}<div class="ft"><a href="#">View all ${c.items.length} ${ic("arrow", 14)}</a><a href="#">${ic("refresh", 14)} Swap &amp; save</a></div></div>`,
    css: `
.d6 .panel{background:none;box-shadow:none;border:0;padding:0;pointer-events:none}
.d6 .card{pointer-events:auto;position:absolute;left:var(--x,24px);top:6px;width:360px;background:#fff;border-radius:14px;box-shadow:0 24px 50px -20px #04192c66,0 0 0 1px #e7eaf1;padding:14px}
.d6 .card::before{content:"";position:absolute;left:28px;top:-7px;width:14px;height:14px;background:#fff;rotate:45deg;box-shadow:-1px -1px 0 #e7eaf1}
.d6 .lab{font-size:12px;font-weight:700;color:#5f6880;margin:0 0 6px;padding:0 6px}
.d6 .card>a{display:flex;align-items:center;gap:10px;padding:7px 6px;border-radius:10px;font-size:12px;color:#5f6880}.d6 .card>a:hover{background:#f2f8fd}
.d6 .card>a img{width:44px;height:44px;object-fit:contain;background:linear-gradient(180deg,#eef7fe,#d6ebf9);border-radius:10px;padding:3px;flex:none}
.d6 .card>a b{display:block;color:#0d1324;font-size:13.5px}.d6 .card>a i{margin-left:auto;font-style:normal;background:#e5484d;color:#fff;font-size:10.5px;font-weight:700;padding:2px 6px;border-radius:4px}
.d6 .ft{display:flex;justify-content:space-between;border-top:1px solid #e7eaf1;margin-top:6px;padding:10px 6px 2px}.d6 .ft a{display:inline-flex;gap:5px;align-items:center;font-weight:700;font-size:13px;color:#0e7fc0}
.d6 .scrim{display:none}
@container (max-width:700px){.d6 .card{left:12px;right:12px;width:auto}}`,
  },
  {
    id: "tabs",
    name: "Condition Tabs",
    refs: "Back Market and Swappa: tabs for Brand new / UK used / On sale, each showing product cards with condition details",
    why: "New vs UK used is the first decision your buyers make, so it is the first thing in the menu. UK used cards say 'tested, battery 85%+', which builds trust in second-hand phones.",
    panel: (c) => {
      const groups = [["Brand new", c.items.filter((x) => x.cond === "new")], ["UK used", c.items.filter((x) => x.cond === "uk-used")], ["On sale", c.items.filter((x) => x.was)]].filter(([, l]) => l.length);
      return `<div class="w"><div class="tb" role="tablist">${groups.map(([l, list], i) => `<button type="button" data-tab="${i}" aria-selected="${!i}">${l} <span>${list.length}</span></button>`).join("")}<a href="#">Shop all ${c.plural} ${ic("arrow", 14)}</a></div>
${groups.map(([l, list], i) => `<div class="pane" data-pane="${i}"${i ? " hidden" : ""}>${list.slice(0, 5).map((x) => `<a href="#" class="pc"><span class="ph"><img src="img/${x.img}" alt=""></span><b>${x.name}</b><small>${x.cond === "uk-used" ? `${ic("shield", 12)} Tested · battery 85%+` : `${ic("shield", 12)} Sealed · 1-year warranty`}</small><span>${price(x)}</span></a>`).join("")}</div>`).join("")}</div>`;
    },
    css: `
.d7 .panel{padding:20px 0 24px}.d7 .tb{display:flex;gap:8px;align-items:center;margin-bottom:16px}
.d7 .tb button{border:1.5px solid #e2e7ef;background:#fff;border-radius:999px;padding:8px 14px;font:inherit;font-size:13.5px;font-weight:700;color:#3a4258;cursor:pointer}
.d7 .tb button span{color:#5f6880;font-weight:500;margin-left:3px}.d7 .tb button[aria-selected=true]{background:#0e7fc0;border-color:#0e7fc0;color:#fff}.d7 .tb button[aria-selected=true] span{color:#d6ecfa}
.d7 .tb a{margin-left:auto;color:#0e7fc0;font-weight:700;font-size:14px;display:inline-flex;gap:6px;align-items:center}
.d7 .pane{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}.d7 .pane[hidden]{display:none}
.d7 .pc{border:1px solid #e7eaf1;border-radius:14px;padding:10px;display:grid;gap:4px;align-content:start}.d7 .pc:hover{border-color:#0e7fc0}
.d7 .ph{height:130px;border-radius:10px;background:linear-gradient(180deg,#e4f3fd,#c9e6f8);display:grid;place-items:center;margin-bottom:4px}.d7 .ph img{max-height:112px;max-width:80%;width:auto;height:auto;object-fit:contain}
.d7 .pc b{font-size:13.5px}.d7 .pc small{display:flex;gap:4px;align-items:center;color:#0f7b53;font-size:11.5px}.d7 .pc .pr{font-size:15px}.d7 .pc s{margin-left:5px;color:#5f6880;font-size:12px}
@container (max-width:700px){.d7 .pane{grid-template-columns:repeat(2,minmax(0,1fr))}.d7 .pc:nth-child(n+5){display:none}.d7 .tb a{display:none}.d7 .tb{flex-wrap:wrap}}`,
  },
  {
    id: "tiles",
    name: "Family Tiles",
    refs: "Apple Store app and Back Market: big photo tiles per model family, plus a Swap tile and a UK used tile",
    why: "The most visual. Each family ('iPhone 17 series · 4 models · from GH₵15,500') gets a big product photo, like a shop window. The plum Swap tile pushes your trade-in service on every category.",
    panel: (c) => `<div class="w grid">${c.families.slice(0, 4).map((f) => `<a href="#" class="tl"><img src="img/${f.list[0].img}" alt=""><b>${f.name}</b><span>${f.list.length} model${f.list.length > 1 ? "s" : ""} · from ${ghs(f.from)}</span></a>`).join("")}
<a href="#" class="tl sw">${ic("refresh", 30, 1.6)}<b>Swap your old ${c.key === "laptops" ? "laptop" : "phone"}</b><span>Instant trade-in estimate, top up the rest</span></a>
${c.nUsed ? `<a href="#" class="tl uk"><b>UK used ${c.label}</b><span>${c.nUsed} tested phones from ${ghs(Math.min(...c.items.filter((x) => x.cond === "uk-used").map((x) => x.price)))}</span></a>` : `<a href="#" class="tl uk"><b>All ${c.plural}</b><span>${c.items.length} in stock</span></a>`}</div>`,
    css: `
.d8 .panel{padding:24px 0 26px}.d8 .grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
.d8 .tl{position:relative;border-radius:16px;background:linear-gradient(180deg,#eef7fe,#d6ebf9);padding:14px 14px 16px;display:grid;align-content:end;gap:2px;min-height:230px;overflow:hidden}
.d8 .tl img{position:absolute;left:50%;top:12px;translate:-50% 0;width:78%;height:62%;object-fit:contain;filter:drop-shadow(0 12px 14px #04192c33);transition:transform .25s}.d8 .tl:hover img{transform:translateY(-4px)}
.d8 .tl b{font-size:14.5px;position:relative}.d8 .tl span{font-size:12px;color:#3a4258;position:relative}
.d8 .sw{background:linear-gradient(150deg,#640368,#4a2a88);color:#fff;align-content:space-between}.d8 .sw span{color:#e9dcf6}
.d8 .uk{background:#0d1324;color:#fff}.d8 .uk span{color:#b8c1d6}
@container (max-width:700px){.d8 .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.d8 .tl{min-height:180px}}`,
  },
];

/* ---------- page ---------- */
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure menu designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* VOICE: a design review board, practical; the menus are the work.
   IDEA: store-fixture samples: each dropdown mounted under the real header, at shop width and in a phone.
   PICTURE: the open dropdown itself, with live products, photos and prices from the catalogue.
   COLOUR and TYPE: neutral board in DM Sans; the samples carry techassure ocean, flyer sky and plum.
   LAYOUT: sticky picker, brief, category switch, desktop sample, then phone sample beside the notes. */
:root{color-scheme:light dark;--bg:light-dark(#eef1f5,#0f1218);--card:light-dark(#fff,#181c24);--fg:light-dark(#12141c,#eceef4);--mute:light-dark(#5d6475,#9aa2b6);--line:light-dark(#dfe2ea,#2a2f3b);--acc:light-dark(#0e7fc0,#4fc3f0)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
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
.switch{max-width:1320px;margin:0 auto;padding:4px max(16px,3vw) 12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px;color:var(--mute)}
.switch button{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:7px 14px;font-size:13.5px;font-weight:600;min-height:38px}
.switch button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}
.label{max-width:1320px;margin:0 auto;padding:6px max(16px,3vw);font-size:13px;color:var(--mute);font-weight:600}
.stagebox{max-width:1320px;margin:0 auto 10px;padding:0 max(16px,3vw)}
.frame{container-type:inline-size;position:relative;background:#fff;color:#0d1324;border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -30px #0008}
.row2{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:400px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:390px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{border-radius:0;box-shadow:none;height:760px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden],.catview[hidden]{display:none}
/* the real header, as built */
.frame a{color:inherit;text-decoration:none;flex-shrink:0}.frame .w{max-width:1240px;margin:0 auto;padding:0 24px}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .strip{display:flex;justify-content:center;align-items:center;gap:14px;min-height:34px;background:#0d1324;color:#fff;font-size:12px;padding:0 12px;flex-wrap:wrap}
.frame .strip b{background:#fff;color:#0d1324;font-weight:800;letter-spacing:.04em;padding:2px 8px;border-radius:4px}.frame .strip a{color:#7fd8ff;font-weight:700}
.frame .logorow .w{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:28px;align-items:center;height:76px}
.frame .brand{display:grid;gap:3px}.frame .brand img{height:32px}.frame .brand small{font-size:9px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
.frame .q{display:flex;align-items:center;gap:10px;height:46px;border-radius:14px;background:#f2f4f7;padding:0 6px 0 16px;color:#5f6880;font-size:14px;max-width:620px;width:100%;justify-self:center}
.frame .q span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.frame .q i{font-style:normal;background:#0e7fc0;color:#fff;font-weight:700;font-size:13px;padding:8px 14px;border-radius:10px}
.frame .acts{display:flex;gap:20px}.frame .acts a{display:grid;justify-items:center;gap:2px;position:relative}.frame .acts small{font-size:11px;color:#5f6880}
.frame .n{position:absolute;right:-6px;top:-6px;display:grid;place-items:center;min-width:17px;height:17px;border-radius:9px;background:#0e7fc0;color:#fff;font-size:10px;font-weight:700}
.frame .cats{background:#f6f8fb;border-block:1px solid #e7eaf1;position:relative;z-index:3}
.frame .cats .w{display:flex;gap:22px;align-items:center;height:48px;overflow-x:auto;scrollbar-width:none;font-size:13.5px;font-weight:600}
.frame .cats a{display:inline-flex;gap:6px;align-items:center;white-space:nowrap;height:100%;border-bottom:2px solid transparent}.frame .cats .ic{color:#0e7fc0}
.frame .cats a.hov{color:#0e7fc0;border-color:#0e7fc0}
.frame .drop{position:relative}
.frame .panel{position:absolute;left:0;right:0;top:0;z-index:2;background:#fff;box-shadow:0 30px 50px -30px #04192c66;border-bottom:1px solid #e7eaf1}
.frame .scrim{position:absolute;inset:0;background:#04192c33;z-index:1}
.frame .hint{position:relative;height:560px;overflow:hidden;background:radial-gradient(60% 90% at 78% 45%,#fffd,#fff0 60%),linear-gradient(115deg,#f1f8fe,#e0effb 45%,#cbe4f7);padding:40px max(24px,calc(50% - 596px));display:grid;align-content:start;gap:4px}
.frame .hint span{color:#0e7fc0;font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}.frame .hint strong,.frame .hint em{font-size:clamp(28px,5cqi,52px);line-height:1.04;font-weight:800;font-style:normal}.frame .hint em{color:#0e7fc0}
.frame .lab{font-family:inherit}
.frame .t{font-style:normal;justify-self:start;font-size:10.5px;font-weight:700;color:#0e7fc0;background:#e7f5fc;border-radius:999px;padding:1px 8px}.frame .t.used{color:#8a5a00;background:#fff3d6}
.frame .off{position:absolute;left:8px;top:8px;font-style:normal;background:#e5484d;color:#fff;font-size:10.5px;font-weight:700;padding:2px 6px;border-radius:4px}
.frame .pr{font-weight:800}
.frame .sheethead{display:none}
@container (max-width:700px){
  .frame .w{padding:0 14px}.frame .strip span{display:none}
  .frame .logorow .w{grid-template-columns:auto auto;justify-content:space-between;height:auto;padding-block:10px;gap:10px}
  .frame .q{grid-column:1/-1;grid-row:2;max-width:none;height:42px}.frame .q i,.frame .acts small{display:none}.frame .brand img{height:26px}.frame .brand small{font-size:8px}
  .frame .panel{position:relative;box-shadow:none;border-radius:18px 18px 0 0;margin-top:-1px}
  .frame .sheethead{display:flex;justify-content:space-between;align-items:center;padding:14px 14px 4px;font-weight:800;font-size:17px}
  .frame .sheethead span{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#f2f4f7}
  .frame .hint{display:none}.frame .scrim{display:none}
}
${D.map((d, i) => d.css.replaceAll(`.d${i + 1} `, `.d${i + 1} `)).join("\n")}
@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick" aria-label="Choose a menu design"><div class="in"><strong>techassure <span>· category dropdown</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => {
  const view = (c, phone) => `<div class="catview" data-cat="${c.key}"${c.key === "iphone" ? "" : " hidden"}>${header(c)}<div class="drop"><div class="panel">${phone ? `<div class="sheethead">${c.label}<span>${ic("close", 16)}</span></div>` : ""}${d.panel(c)}</div>${phone ? "" : `<div class="scrim"></div><div class="hint"><span>New arrival</span><strong>iPhone 18 Pro Max.</strong><em>Pro, in every way.</em></div>`}</div></div>`;
  return `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <div class="switch">Show the menu for: ${CATS.map((c, k) => `<button type="button" data-cat="${c.key}" aria-pressed="${!k}">${c.label}</button>`).join("")}</div>
  <p class="label">Desktop: hovering “iPhone” in the category row</p>
  <div class="stagebox"><div class="frame d${i + 1}">${CATS.map((c) => view(c, false)).join("")}</div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone: tap a category, it opens as a sheet</p><div class="phone"><div class="frame d${i + 1}">${CATS.map((c) => view(c, true)).join("")}</div></div></div>
  <div class="notes"><h2>How it works on the site</h2><ul><li><b>Desktop:</b> opens when the mouse rests on a category for about a tenth of a second, closes when it leaves (no flicker when passing over).</li><li><b>Keyboard:</b> Tab to a category and press Enter or ↓ to open; Esc closes.</li><li><b>Phone:</b> tapping a category opens it as a sheet; tap ✕ or outside to close.</li><li><b>Live data:</b> models, photos, prices and deals come from your stock, so the menu updates itself when you add products or change prices.</li></ul></div></div>
</section>`;
}).join("\n")}
<script>
{
  const ids = ${JSON.stringify(D.map((d) => d.id))};
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  const setCat = (sec, key) => {
    sec.querySelectorAll(".switch button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === key)));
    sec.querySelectorAll(".catview").forEach((v) => (v.hidden = v.dataset.cat !== key));
    const lab = sec.querySelector(".label"); if (lab) lab.textContent = "Desktop: hovering “" + sec.querySelector('.switch button[data-cat="' + key + '"]').textContent + "” in the category row";
  };
  const keyOf = { iPhone: "iphone", Samsung: "samsung", Laptops: "laptops", Audio: "audio" };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    const s = e.target.closest(".switch button"); if (s) setCat(s.closest(".design"), s.dataset.cat);
    const nav = e.target.closest(".frame .cats a");
    if (nav) { const k = keyOf[nav.textContent.trim()]; if (k) setCat(nav.closest(".design"), k); }
    const t = e.target.closest("[data-tab]");
    if (t) { const box = t.closest(".panel"); box.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === t))); box.querySelectorAll("[data-pane]").forEach((p) => (p.hidden = p.dataset.pane !== t.dataset.tab)); }
    if (e.target.closest(".frame a")) e.preventDefault();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  // The compact card points at the hovered word: place it under that link.
  const place = () => document.querySelectorAll(".d6 .catview:not([hidden])").forEach((v) => {
    const a = v.querySelector(".cats a.hov"), f = v.closest(".frame"); if (!a || !f) return;
    const x = a.getBoundingClientRect().left - f.getBoundingClientRect().left - 14;
    v.querySelector(".card")?.style.setProperty("--x", Math.max(12, x) + "px");
  });
  new ResizeObserver(place).observe(document.body);
  document.addEventListener("click", () => requestAnimationFrame(place));
  window.addEventListener("hashchange", () => { show(location.hash.slice(1), true); requestAnimationFrame(place); });
  show(location.hash.slice(1), false); requestAnimationFrame(place);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} designs × ${CATS.length} categories, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
