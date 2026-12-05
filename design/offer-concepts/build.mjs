// Builds index.html: 6 live designs for the home page "Flash offers + New Arrivals" section
// (between Best Deals and Recommended for You). Every product, price and discount comes from the
// mock database: flash deals are the biggest real price drops (Deal of the Day products left out),
// new arrivals are the newest in-stock products, the way the shop's "newest" sort picks them.
// Run: node design/offer-concepts/build.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic as baseIc } from "../homepage-concepts/ui.mjs";
// lucide "shopping-bag", as the site uses; everything else from the shared set.
const BAG = '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>';
const ZAP = '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>';
const SPARK = '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>';
const own = { bag: BAG, zap: ZAP, spark: SPARK };
const ic = (name, size = 20, stroke = 2) => own[name] ? `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${own[name]}</svg>` : baseIc(name, size, stroke);

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
mkdirSync(path.join(here, "img"), { recursive: true });
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
const ghs = (n) => `GH₵${n.toLocaleString("en-GH")}`;
const img = (p) => {
  const f = path.basename(p);
  copyFileSync(path.join(root, "public", p), path.join(here, "img", f));
  return `img/${f}`;
};

/* ---------- the products, as the site would pick them ---------- */
const live = db.products.filter((p) => p.status !== "draft" && p.variants.some((v) => v.stock > 0));
const dealOfDay = new Set(["samsung-galaxy-z-fold7", "iphone-18-pro-max"]);
const card = (p) => {
  const vs = p.variants.filter((v) => v.stock > 0);
  const d = vs.filter((v) => v.compareAtPrice).sort((a, b) => b.compareAtPrice / b.price - a.compareAtPrice / a.price)[0];
  const v = d ?? [...vs].sort((a, b) => a.price - b.price)[0];
  return { name: p.name, short: p.name.replace(/^Samsung /, "").replace(/ Smart TV$/, ""), price: v.price, was: v.compareAtPrice, off: v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0, photo: img(p.images[0]), photos: p.images.map(img) };
};
const flash = live.filter((p) => !dealOfDay.has(p.slug)).map(card).filter((c) => c.off).sort((a, b) => b.off - a.off).slice(0, 4);
const newest = [...live].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
const NEWP = card(db.products.find((p) => p.slug === "iphone-18-pro-max"));
const NEWP_FROM = Math.min(...db.products.find((p) => p.slug === "iphone-18-pro-max").variants.filter((v) => v.stock > 0).map((v) => v.price));
const fresh = newest.filter((p) => p.slug !== "iphone-18-pro-max" && p.slug !== "macbook-pro-m5-pro").slice(0, 3).map(card);
const F = flash[0];
const maxOff = Math.max(...flash.map((f) => f.off));

/* ---------- shared pieces ---------- */
const clock = (cls = "cd") => `<span class="${cls}" data-countdown><b data-h>00</b><i>:</i><b data-m>00</b><i>:</i><b data-s>00</b></span>`;
const pill = (t, cls = "pill") => `<a href="#" class="${cls}">${t} ${ic("arrow", 16)}</a>`;
const fTitle = (cls = "ft") => `<h2 class="${cls}">${ic("zap", 28, 2.2)} Flash offers</h2>`;
const mini = (f) => `<a href="#" class="mini"><img src="${f.photo}" alt=""><span><b>${f.short}</b><small><s>${ghs(f.was)}</s> ${ghs(f.price)}</small></span><em>-${f.off}%</em></a>`;
const newCopy = `iPhone 18 Pro Max is here, from 256GB.`;
const swatch = `<div class="sw" role="radiogroup" aria-label="Colour"><button type="button" role="radio" aria-checked="true" aria-label="All colours" style="--c:conic-gradient(#222 0 25%,#e9e9e6 0 50%,#9cb6d3 0 75%,#6b2433 0)" data-src="${NEWP.photos[0]}"></button><button type="button" role="radio" aria-checked="false" aria-label="Burgundy" style="--c:#6b2433" data-src="${NEWP.photos[1] ?? NEWP.photos[0]}"></button></div>`;
/* Round 2. Feedback: round 1 looked "AI" and the products floated flat on deep blue. Every design
   here is a plain retail banner pair, and every product stands on something with depth: a podium,
   a floor with a reflection, or a shelf. Photos are trimmed (img/*-t.png) so their base lines up.
   CSS uses ".dq", swapped for each design's own class (.d-<id>). */
const T = (f) => f.replace(/\.png$/, "-t.png");
const FD = { ...F, t: T(F.photo) };
const NT = T(NEWP.photo);
const pod = (photo, cls = "") => `<div class="stage ${cls}"><img src="${photo}" alt="" class="sp"><span class="cs"></span><span class="pod"></span></div>`;
const btn = (t, cls = "btn") => `<a href="#" class="${cls}">${t} ${ic("arrow", 16)}</a>`;
const badge = (t) => `<span class="bdg">${t}</span>`;

/* Shared: card pair, buttons, and the podium (top disc + side + floor shadow) in light and dark. */
const base = `.dq .pr2{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.dq .card{position:relative;overflow:hidden;border-radius:20px;min-height:300px;display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;padding:28px 30px}
.dq .card h2{margin:6px 0 8px;font-size:30px;font-weight:800;line-height:1.05}.dq .card p{font-size:15px;max-width:28ch}
.dq .k{display:inline-flex;gap:6px;align-items:center;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.dq .btn{display:inline-flex;gap:8px;align-items:center;margin-top:18px;border-radius:10px;padding:12px 20px;font-weight:700;font-size:15px;background:#0e7fc0;color:#fff}.dq .btn.w{background:#fff;color:#0d1324}.dq .btn.ink{background:#0d1324;color:#fff}
.dq .pp{display:flex;gap:10px;align-items:baseline;margin-top:12px}.dq .pp b{font-size:26px;font-weight:900}.dq .pp s{opacity:.65}
.dq .bdg{position:absolute;z-index:4;width:66px;height:66px;border-radius:50%;display:grid;place-items:center;background:#e5484d;color:#fff;font-weight:900;font-size:17px;line-height:1;text-align:center;box-shadow:0 8px 18px -6px #e5484d99}
.dq .stage{position:relative;width:270px;height:250px}
.dq .stage .sp{position:absolute;z-index:3;left:50%;bottom:44px;transform:translateX(-50%);height:190px;width:auto;max-width:330px;object-fit:contain}
.dq .stage .cs{position:absolute;z-index:2;left:18%;right:18%;bottom:36px;height:18px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.45),transparent)}
.dq .stage .pod{position:absolute;z-index:1;left:0;right:0;bottom:0;height:72px}
.dq .stage .pod::before{content:"";position:absolute;left:0;right:0;top:22px;bottom:0;border-radius:0 0 50% 50%/0 0 22px 22px;background:linear-gradient(90deg,#b7c2cf,#eef2f6 38%,#fff 52%,#c3ccd7 100%)}
.dq .stage .pod::after{content:"";position:absolute;left:0;right:0;top:0;height:44px;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#fff,#e9eef4 70%,#d7dee7)}
.dq .stage::after{content:"";position:absolute;z-index:0;left:-6%;right:-6%;bottom:-14px;height:30px;border-radius:50%;background:radial-gradient(closest-side,rgba(4,25,44,.35),transparent);filter:blur(2px)}
.dq .stage.dark .pod::before{background:linear-gradient(90deg,#04122a,#123f73 40%,#2a78bd 54%,#0a2448 100%)}
.dq .stage.dark .pod::after{background:radial-gradient(ellipse at 50% 30%,#3f8fd0,#174c86 65%,#0d2f58);box-shadow:inset 0 1px 0 #9fdcff88,0 0 0 1px #4fc3f033}
.dq .stage.dark::after{background:radial-gradient(closest-side,rgba(0,0,0,.7),transparent)}
@container (max-width:700px){.dq .pr2{grid-template-columns:1fr}.dq .card{grid-template-columns:1fr;min-height:0;padding:22px 20px}.dq .stage{margin:6px auto 0;width:230px;height:210px}.dq .stage .sp{height:150px;max-width:260px}.dq .card h2{font-size:24px}}`;

const D = [
  {
    id: "podium",
    name: "Podium Pair",
    refs: "Samsung.com and Currys promo tiles: each product photographed on a round display podium",
    why: "The standard two-banner layout, but each product stands on a round display podium with a real shadow, so nothing floats. Flash offers is deep blue with a lit blue podium; New Arrivals is light sky with a white podium.",
    html: () => `<div class="pr2"><div class="card fl"><div><span class="k">${ic("zap", 15)} Flash offers</span><h2>${F.name}</h2><p>Real price drops on tested devices, today only.</p><div class="pp"><b>${ghs(F.price)}</b><s>${ghs(F.was)}</s></div>${btn("Shop flash offers", "btn w")}</div>${pod(FD.t, "dark")}${badge(`-${F.off}%`)}</div><div class="card na"><div><span class="k">${ic("spark", 15)} New arrival</span><h2>iPhone 18 Pro Max</h2><p>Just landed in Accra and Kumasi, 256GB, four colours.</p><div class="pp"><b>From ${ghs(NEWP_FROM)}</b></div>${btn("Explore new arrivals", "btn ink")}</div>${pod(NT)}</div></div>`,
    css: base + `
.dq .fl{color:#fff;background:radial-gradient(90% 120% at 78% 40%,#1a5d9c 0%,#0b3566 45%,#061a38 100%)}.dq .fl .k{color:#7fd6ff}.dq .fl p{opacity:.8}
.dq .fl .bdg{right:24px;top:20px}
.dq .na{background:linear-gradient(160deg,#e9f5fd,#cfe8f8)}.dq .na .k{color:#0e7fc0}.dq .na p{color:#4b5568}`,
  },
  {
    id: "floor",
    name: "Floor & Reflection",
    refs: "Apple Store windows and Apple.com product shots: the product stands on a glossy floor with a soft mirror image",
    why: "Each card is a small room: a back wall, a floor line and the product standing on the floor with a faint reflection under it. On deep blue this gives the depth that was missing, without any extra props.",
    html: () => `<div class="pr2"><div class="card fl"><div><span class="k">${ic("zap", 15)} Flash offers</span><h2>Up to ${maxOff}% off</h2><p>${F.name} now ${ghs(F.price)}, was ${ghs(F.was)}.</p>${btn("Shop flash offers", "btn w")}</div><div class="room"><img src="${FD.t}" alt="" class="sp"><img src="${FD.t}" alt="" class="rf"><span class="cs"></span></div></div><div class="card na"><div><span class="k">${ic("spark", 15)} New arrival</span><h2>iPhone 18 Pro Max</h2><p>From ${ghs(NEWP_FROM)}. 256GB, four colours.</p>${btn("Explore new arrivals", "btn ink")}</div><div class="room"><img src="${NT}" alt="" class="sp"><img src="${NT}" alt="" class="rf"><span class="cs"></span></div></div></div>`,
    css: base + `
.dq .card{align-items:end;padding-bottom:0}.dq .card>div:first-child{align-self:center;padding-bottom:28px}
.dq .fl{color:#fff;background:linear-gradient(180deg,#0a2f5c 0%,#0d3b70 62%,#165596 62.2%,#0a2d57 100%)}.dq .fl .k{color:#7fd6ff}.dq .fl p{opacity:.8}
.dq .na{background:linear-gradient(180deg,#f4f7fa 0%,#e9eef4 62%,#d9e2ec 62.2%,#eef2f6 100%)}.dq .na .k{color:#0e7fc0}.dq .na p{color:#4b5568}
.dq .room{position:relative;width:300px;height:300px}
.dq .room .sp{position:absolute;z-index:2;left:50%;bottom:88px;transform:translateX(-50%);height:180px;width:auto;max-width:300px}
.dq .room .rf{position:absolute;z-index:1;left:50%;top:212px;transform:translateX(-50%) scaleY(-1);height:180px;width:auto;max-width:300px;opacity:.22;-webkit-mask:linear-gradient(to top,#000 0%,transparent 35%);mask:linear-gradient(to top,#000 0%,transparent 35%)}
.dq .room .cs{position:absolute;z-index:1;left:22%;right:22%;bottom:80px;height:16px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.5),transparent)}
@container (max-width:700px){.dq .card>div:first-child{padding-bottom:0}.dq .room{margin:0 auto;width:250px;height:230px}.dq .room .sp{height:140px;bottom:70px;max-width:240px}.dq .room .rf{height:140px;top:160px;max-width:240px}.dq .room .cs{bottom:62px}.dq .fl,.dq .na{background-size:100% 100%}}`,
  },
  {
    id: "spot",
    name: "Spotlight Stage",
    refs: "PlayStation Store and Samsung launch banners: a beam of light from above onto a lit stage",
    why: "Flash offers sits in a dark blue room with a beam of light falling on a glowing podium, so the deal looks like it is on show. New Arrivals keeps the white podium on light blue, so the pair still reads as one section.",
    html: () => `<div class="pr2"><div class="card fl"><div><span class="k">${ic("zap", 15)} Flash offers</span><h2>${F.name}</h2><div class="pp"><b>${ghs(F.price)}</b><s>${ghs(F.was)}</s></div><p class="ends">Ends in ${clock()}</p>${btn("Shop flash offers", "btn w")}</div><div class="lit"><span class="beam"></span>${pod(FD.t, "dark glow")}</div>${badge(`-${F.off}%`)}</div><div class="card na"><div><span class="k">${ic("spark", 15)} New arrival</span><h2>iPhone 18 Pro Max</h2><p>From ${ghs(NEWP_FROM)}. Black, White, Blue and Burgundy.</p>${btn("Explore new arrivals", "btn ink")}</div>${pod(NT)}</div></div>`,
    css: base + `
.dq .fl{color:#fff;background:#06142b}.dq .fl .k{color:#7fd6ff}.dq .ends{margin-top:8px;color:#ffd166;font-weight:600;font-size:14px}
.dq .lit{position:relative}.dq .beam{position:absolute;z-index:0;left:50%;top:-40px;width:340px;height:330px;transform:translateX(-50%);background:linear-gradient(180deg,rgba(127,214,255,.35),rgba(127,214,255,.05) 80%,transparent);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);filter:blur(6px)}
.dq .glow .pod::after{box-shadow:inset 0 1px 0 #cfeeff,0 0 30px 6px #2ea7e688}
.dq .fl .bdg{left:auto;right:22px;top:20px}
.dq .na{background:linear-gradient(160deg,#e9f5fd,#cfe8f8)}.dq .na .k{color:#0e7fc0}.dq .na p{color:#4b5568}
@container (max-width:700px){.dq .beam{width:260px;height:250px}}`,
  },
  {
    id: "shelf",
    name: "Store Shelf",
    refs: "Currys and Game shop shelving, and Jumia's flash-sale row: products standing on a lit shelf with price tags on the edge",
    why: "Each card is a shop shelf. Flash offers puts three real deals on a glass shelf with red price tags clipped to the edge; New Arrivals stands the iPhone, MacBook Pro and Samsung TV on a light shelf. It looks like walking past your display.",
    html: () => `<div class="pr2"><div class="card fl"><div class="hd"><span class="k">${ic("zap", 15)} Flash offers</span><h2>Price drops, today only</h2></div><div class="shelf">${flash.slice(0, 3).map((f) => `<div class="it"><img src="${T(f.photo)}" alt=""><span class="tag"><b>${ghs(f.price)}</b><s>${ghs(f.was)}</s></span></div>`).join("")}</div>${btn("Shop all flash offers", "btn w")}</div><div class="card na"><div class="hd"><span class="k">${ic("spark", 15)} New arrivals</span><h2>Fresh on the shelf</h2></div><div class="shelf">${[NEWP, ...fresh.slice(0, 2)].map((c) => `<div class="it"><img src="${T(c.photo)}" alt=""><span class="tag lt"><b>${c === NEWP ? "From " + ghs(NEWP_FROM) : ghs(c.price)}</b></span></div>`).join("")}</div>${btn("Explore new arrivals", "btn ink")}</div></div>`,
    css: base + `
.dq .card{grid-template-columns:1fr;align-items:start;gap:0;min-height:0}
.dq .fl{color:#fff;background:linear-gradient(180deg,#0b3566,#061a38)}.dq .fl .k{color:#7fd6ff}
.dq .na{background:linear-gradient(180deg,#f2f7fb,#dfeaf4)}.dq .na .k{color:#0e7fc0}
.dq .hd h2{font-size:24px;margin:4px 0 0}
.dq .shelf{position:relative;display:grid;grid-template-columns:repeat(3,1fr);align-items:end;gap:14px;height:180px;margin:6px -8px 0;padding:0 8px}
.dq .shelf::after{content:"";position:absolute;left:-30px;right:-30px;bottom:-16px;height:16px;background:linear-gradient(180deg,#9fdcff 0,#4b8fc6 2px,#1e5a92 3px,#123c69);box-shadow:0 10px 16px -6px #000a}
.dq .na .shelf::after{background:linear-gradient(180deg,#fff 0,#e2e8ef 2px,#c7d1dc 3px,#b4c0cd);box-shadow:0 10px 16px -8px #0004}
.dq .it{position:relative;display:grid;justify-items:center;align-items:end;height:100%}.dq .it img{max-height:150px;max-width:100%;width:auto;object-fit:contain;filter:drop-shadow(0 6px 4px rgba(0,0,0,.35))}
.dq .tag{position:absolute;z-index:2;width:max-content;bottom:-46px;left:50%;transform:translateX(-50%);display:grid;justify-items:center;background:#e5484d;color:#fff;border-radius:6px;padding:3px 10px;font-size:13px;white-space:nowrap;box-shadow:0 4px 8px -3px #0006}.dq .tag::before{content:"";position:absolute;top:-6px;width:10px;height:6px;background:#c9ced8;border-radius:2px 2px 0 0}
.dq .tag s{font-size:11px;opacity:.8}.dq .tag.lt{background:#0d1324}
.dq .btn{margin:58px 0 0;justify-self:start}
@container (max-width:700px){.dq .shelf{height:130px;gap:8px}.dq .it img{max-height:110px}.dq .tag{font-size:11px;padding:2px 6px}}`,
  },
  {
    id: "classic",
    name: "Classic Retail Banners",
    refs: "The store templates you sent earlier (TechNova, QuickStore): light cards, red '% off' circle, product on a soft round base",
    why: "The most familiar option: two light banners like the templates you liked, a red '% off' circle, a bold title and a blue button. Each product stands on a soft round base with its own shadow, so it sits on the card instead of being pasted on.",
    html: () => `<div class="pr2"><div class="card fl"><div><span class="k">${ic("zap", 15)} Flash offers</span><h2>Top tech, lower prices</h2><p>${F.name} now <b>${ghs(F.price)}</b> <s>${ghs(F.was)}</s></p>${btn("Shop Now")}</div><div class="disc"><img src="${FD.t}" alt=""></div>${badge(`${F.off}%<br><small>OFF</small>`)}</div><div class="card na"><div><span class="k">${ic("spark", 15)} New arrivals</span><h2>iPhone 18 Pro Max is here</h2><p>From <b>${ghs(NEWP_FROM)}</b>, 256GB.</p>${btn("Explore Now", "btn ink")}</div><div class="disc"><img src="${NT}" alt=""></div><span class="nw">NEW</span></div></div>`,
    css: base + `
.dq .fl{background:#fff5f2}.dq .fl .k{color:#e5484d}.dq .na{background:#eef6fc}.dq .na .k{color:#0e7fc0}.dq .card p{color:#4b5568}.dq .card p b{color:#0d1324}.dq .card p s{margin-left:4px}
.dq .disc{position:relative;width:250px;height:240px;display:grid;justify-items:center;align-items:end}
.dq .disc::before{content:"";position:absolute;left:8%;right:8%;bottom:6px;height:56px;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#fff,#e7ebf1 70%);box-shadow:0 14px 20px -10px #04192c55,inset 0 -3px 0 #d5dce5}
.dq .disc img{position:relative;z-index:1;max-height:180px;max-width:250px;width:auto;margin-bottom:28px;filter:drop-shadow(0 8px 6px rgba(0,0,0,.3))}
.dq .fl .bdg{left:auto;right:22px;top:18px;width:72px;height:72px}.dq .bdg small{font-size:11px}
.dq .nw{position:absolute;right:22px;top:18px;background:#0e7fc0;color:#fff;border-radius:999px;padding:4px 12px;font-weight:800;font-size:12px;letter-spacing:.06em}
@container (max-width:700px){.dq .fl h2{padding-right:64px}.dq .fl .bdg{width:60px;height:60px;right:14px;top:14px}.dq .disc{margin:0 auto;width:220px;height:200px}.dq .disc img{max-height:140px;max-width:210px}}`,
  },
  {
    id: "steps",
    name: "Two-Step Podium",
    refs: "Jumia and AliExpress sale banners: deals standing on podium steps of different heights",
    why: "Flash offers shows its two biggest deals side by side on a tall and a short podium step, each with its own % badge, like a winners' stand. New Arrivals has the iPhone on one tall step. Clear, playful and very 'sale'.",
    html: () => `<div class="pr2"><div class="card fl"><div><span class="k">${ic("zap", 15)} Flash offers</span><h2>Up to ${maxOff}% off</h2><p>Today's biggest price drops.</p>${btn("Shop flash offers", "btn w")}</div><div class="steps"><div class="st hi"><img src="${FD.t}" alt=""><em>-${F.off}%</em></div><div class="st lo"><img src="${T(flash[2].photo)}" alt=""><em>-${flash[2].off}%</em></div></div></div><div class="card na"><div><span class="k">${ic("spark", 15)} New arrival</span><h2>iPhone 18 Pro Max</h2><p>From ${ghs(NEWP_FROM)}, 256GB.</p>${btn("Explore new arrivals", "btn ink")}</div><div class="steps one"><div class="st hi"><img src="${NT}" alt=""></div></div></div></div>`,
    css: base + `
.dq .fl{color:#fff;background:radial-gradient(90% 120% at 75% 40%,#1a5d9c,#0b3566 50%,#061a38)}.dq .fl .k{color:#7fd6ff}.dq .fl p{opacity:.8}
.dq .na{background:linear-gradient(160deg,#e9f5fd,#cfe8f8)}.dq .na .k{color:#0e7fc0}.dq .na p{color:#4b5568}
.dq .steps{display:flex;align-items:end;gap:0;height:270px}
.dq .st{position:relative;width:150px;display:grid;justify-items:center}
.dq .st img{position:relative;z-index:2;max-height:150px;max-width:180px;width:auto;margin-bottom:-6px;filter:drop-shadow(0 8px 6px rgba(0,0,0,.4))}
.dq .st::after{content:"";display:block;width:100%;border-radius:8px 8px 0 0;background:linear-gradient(90deg,#0a2448,#1d5f9e 45%,#2a78bd 55%,#0a2448);box-shadow:inset 0 2px 0 #7fd6ff88}
.dq .st.hi::after{height:90px}.dq .st.lo::after{height:52px}
.dq .na .st::after{background:linear-gradient(90deg,#c3ccd7,#fff 50%,#c3ccd7);box-shadow:inset 0 2px 0 #fff,0 10px 14px -8px #04192c55}
.dq .one .st{width:190px}.dq .one .st img{max-height:180px}
.dq .st em{position:absolute;z-index:3;top:-10px;right:-6px;font-style:normal;background:#e5484d;color:#fff;border-radius:999px;padding:3px 10px;font-weight:900;font-size:14px}
@container (max-width:700px){.dq .steps{margin:0 auto;height:220px}.dq .st{width:120px}.dq .st img{max-height:110px;max-width:130px}.dq .one .st img{max-height:140px}}`,
  },
];


copyFileSync(path.join(root, "public/images/badges/warranty-1-year.png"), path.join(here, "img/warranty-1-year.png"));

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  return `<img class="ctx" src="img/${k}-above.jpg" alt="Live site: Best Deals"><section class="sec"><div class="w">${d.html()}</div></section><img class="ctx" src="img/${k}-below.jpg" alt="Live site: Recommended for You">`;
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure flash offers and new arrivals designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* Review board for 8 "Flash offers + New Arrivals" designs, live at 1440px desktop and 390px phone. */
:root{color-scheme:light dark;--bg:light-dark(#eef1f5,#0f1218);--card:light-dark(#fff,#181c24);--fg:light-dark(#12141c,#eceef4);--mute:light-dark(#5d6475,#9aa2b6);--line:light-dark(#dfe2ea,#2a2f3b);--acc:light-dark(#0e7fc0,#4fc3f0)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 "DM Sans",system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;cursor:pointer}
.pick-nav{position:sticky;top:0;z-index:40;background:var(--card);border-bottom:1px solid var(--line)}
.pick-nav .in{display:flex;gap:14px;align-items:center;padding:10px max(16px,3vw);overflow-x:auto;scrollbar-width:thin}
.pick-nav strong{flex:none;white-space:nowrap;font-size:14px}.pick-nav strong span{color:var(--mute);font-weight:500}
.pick-nav a{flex:none;display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:13px;color:var(--fg);text-decoration:none;white-space:nowrap}
.pick-nav a b{color:var(--mute)}.pick-nav a[aria-current=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}.pick-nav a[aria-current=true] b{color:inherit;opacity:.7}
.brief{max-width:1320px;margin:0 auto;padding:22px max(16px,3vw) 10px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:start}
.brief .no{font-size:42px;line-height:1;font-weight:800;color:var(--acc)}.brief h1{font-size:28px;line-height:1.1;margin:0}
.brief p{margin:6px 0 0;color:var(--mute);max-width:80ch}.brief .refs{color:var(--fg);font-size:14px}.brief .refs span{color:var(--mute)}
.navb{display:flex;gap:6px}.nb{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:9px 12px;font-size:13px;min-height:40px}
.label{max-width:1320px;margin:0 auto;padding:6px max(16px,3vw);font-size:13px;color:var(--mute);font-weight:600}
.stagebox{max-width:1320px;margin:0 auto 10px;padding:0 max(16px,3vw)}
.fit{border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -30px #0008}
.frame{container-type:inline-size;position:relative;background:#fff;color:#0d1324;font-family:"DM Sans",system-ui,sans-serif}
.fit .frame{width:1440px;zoom:var(--z,1)}
.row2x{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:410px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:410px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{width:390px;height:780px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}
/* inside the sample: the site's tokens */
.frame .ctx{display:block;width:100%;height:auto}
.frame a{color:inherit;text-decoration:none}.frame p{margin:0}.frame ul{margin:0;padding:0;list-style:none}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .w{max-width:1400px;margin:0 auto;padding-inline:36px}.frame .sec{padding:44px 0}
.frame h2{margin:12px 0 14px;font-size:50px;font-weight:800;line-height:1.02;letter-spacing:-.02em}.frame h2 span{display:block;color:#0e7fc0}
.frame .kick{display:inline-flex;gap:8px;align-items:center;color:#0e7fc0;font-weight:700;font-size:15px}
.frame .sum{color:#5f6880;font-size:17px;max-width:46ch;margin-bottom:22px}
.frame .pr{display:flex;align-items:baseline;gap:12px;margin-bottom:22px}.frame .pr b{font-size:36px;font-weight:800;letter-spacing:-.02em}.frame .pr s{color:#7a8399;font-size:17px}
.frame .ctas{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px}
.frame .btn{display:inline-flex;gap:10px;align-items:center;border:1.5px solid transparent;border-radius:12px;padding:14px 26px;font-size:17px;font-weight:700;background:#0e7fc0;color:#fff}
.frame .btn.line{background:#fff;color:#0d1324;border-color:#dfe3ea}
.frame .flags{display:flex;flex-wrap:wrap;gap:10px 24px;font-size:15px;font-weight:600}.frame .flags li{display:flex;gap:6px;align-items:center}.frame .flags .ic{color:#0e7fc0}
.frame .cd{display:inline-flex;align-items:center;gap:2px;font-variant-numeric:tabular-nums;font-weight:800}.frame .cd i{font-style:normal;opacity:.6}
.frame .stk{position:absolute;right:28px;top:28px;width:120px;height:120px;border-radius:50%;background:#fff;display:grid;place-items:center;text-align:center;font-weight:800;font-size:20px;line-height:1.1;box-shadow:0 14px 30px -14px #04192c66;z-index:3}
/* the current split art (design 1) */
.frame .art{position:relative}
.frame .art img{position:absolute;object-fit:contain;filter:drop-shadow(0 24px 22px #04192c40)}
.frame .art .a1{left:6%;top:18%;height:56%}.frame .art .a2{left:30%;top:10%;height:68%;z-index:1}.frame .art .a3{left:26%;bottom:6%;height:34%;z-index:2}
.frame .split{display:grid;grid-template-columns:1.05fr 1fr;border-radius:28px;overflow:hidden;background:#f2f3f5;min-height:520px}
.frame .split .art{background:linear-gradient(105deg,transparent 0 22%,#1aa3e0 22%,#0e7fc0 60%,#073f6b)}
.frame .split .copy{padding:56px 64px}
@container (max-width:700px){.frame .w{padding-inline:16px}.frame .sec{padding:28px 0}.frame h2{font-size:30px}.frame .sum{font-size:15px}.frame .pr b{font-size:28px}.frame .btn{padding:12px 18px;font-size:15px}.frame .flags{font-size:13px;gap:8px 14px}.frame .stk{width:84px;height:84px;font-size:15px;right:14px;top:14px}
  .frame .split{grid-template-columns:1fr;min-height:0}.frame .split .art{height:280px;order:-1;background:linear-gradient(160deg,#1aa3e0,#0e7fc0 60%,#073f6b)}.frame .split .copy{padding:22px 18px 26px}}
${D.map((d) => d.css.replace(/\.dq\b/g, `.d-${d.id}`)).join("\n")}
@media (max-width:860px){.row2x{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick-nav" aria-label="Choose a design"><div class="in"><strong>techassure <span>· flash offers &amp; new arrivals</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide, live. Best Deals above and Recommended for You below are screenshots of the live site.</p>
  <div class="stagebox"><div class="fit"><div class="frame d-${d.id}">${view(d, false)}</div></div></div>
  <div class="row2x"><div><p class="label" style="padding-inline:0">Phone, scrolled to the section (scroll inside it)</p><div class="phone"><div class="frame d-${d.id}">${view(d, true)}</div></div></div>
  <div class="notes"><h2>Real data in every design</h2><ul><li><b>Flash offers:</b> your biggest real price drops, ${flash.map((f) => `${f.name} ${ghs(f.price)} (-${f.off}%)`).join(", ")}. The two Deal of the Day products are left out so nothing repeats.</li><li><b>Today's live card</b> shows AirPods Max, which has no discount; every design here shows a product that is really on offer.</li><li><b>New arrivals:</b> iPhone 18 Pro Max from ${ghs(NEWP_FROM)}, plus your newest stock: ${fresh.map((c) => c.name).join(", ")}.</li><li><b>Clock:</b> counts down to midnight in Ghana.</li></ul></div></div></div>
</section>`).join("\n")}
<script>
{
  const ids = ${JSON.stringify(D.map((d) => d.id))};
  const fit = () => document.querySelectorAll(".fit").forEach((f) => f.style.setProperty("--z", f.clientWidth / 1440));
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick-nav a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    fit();
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { f.scrollTop = f.querySelector(".sec").offsetTop - 140; });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    const sw = e.target.closest(".sw [role=radio]");
    if (sw) { sw.parentElement.querySelectorAll("[role=radio]").forEach((x) => x.setAttribute("aria-checked", String(x === sw))); sw.closest(".pick").querySelector("[data-photo]").src = sw.dataset.src; }
    const st = e.target.closest(".st [role=radio]");
    if (st) { st.parentElement.querySelectorAll("[role=radio]").forEach((x) => x.setAttribute("aria-checked", String(x === st))); const box = st.closest(".pick"); box.querySelector("[data-price]").textContent = st.dataset.price; box.querySelector("[data-was]").textContent = st.dataset.was; }
    if (e.target.closest(".frame a, .frame .btn, .frame .add")) e.preventDefault();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  window.addEventListener("resize", fit);
  show(location.hash.slice(1), false);
  /* Countdown to midnight in Ghana (GMT, no daylight saving). */
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    const now = new Date(), end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    const s = Math.max(0, Math.floor((end - now.getTime()) / 1000));
    document.querySelectorAll("[data-countdown]").forEach((c) => { c.querySelector("[data-h]").textContent = pad(Math.floor(s / 3600)); c.querySelector("[data-m]").textContent = pad(Math.floor((s % 3600) / 60)); c.querySelector("[data-s]").textContent = pad(s % 60); });
  };
  tick(); setInterval(tick, 1000);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} designs, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
