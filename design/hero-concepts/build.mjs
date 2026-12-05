// Builds index.html: 10 hero section designs for the techassure home page.
// Each design sits under the real header (strip, logo row, icon category row), at shop
// width and in a phone frame. Products and prices come from the live mock database.
// Run: node design/hero-concepts/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic as base } from "../homepage-concepts/ui.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const db = JSON.parse(readFileSync(path.join(here, "../../.data/db.json"), "utf8"));

const extra = {
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
};
const ic = (n, s = 20, w = 2) =>
  extra[n]
    ? `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${extra[n]}</svg>`
    : base(n, s, w);
const ghs = (n) => `GH₵${n.toLocaleString("en-GH")}`;

/* ---------- products from the live catalogue ---------- */
const bySlug = (slug) => {
  const p = db.products.find((x) => x.slug === slug);
  if (!p) throw new Error(`missing product ${slug}`);
  const vs = p.variants.filter((v) => v.stock > 0);
  const low = [...vs].sort((a, b) => a.price - b.price)[0];
  const off = Math.max(0, ...vs.map((v) => (v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0)));
  return { slug, name: p.name.replace(/^Samsung /, ""), cond: p.condition, price: low.price, was: low.compareAtPrice, off, img: `img/${p.images[0].split("/").pop()}`, variants: vs.map((v) => ({ label: v.label, price: v.price, was: v.compareAtPrice })), stock: vs.reduce((n, v) => n + v.stock, 0) };
};
// The four slides the home page already runs (merchandising.ts SPOTLIGHT.heroSlides).
const SLIDES = [
  { ...bySlug("iphone-18-pro-max"), key: "iPhone 18 Pro Max", kicker: "New arrival", title: "iPhone 18 Pro Max.", accent: "Pro, in every way.", text: "256GB in eSIM, physical-SIM or network-locked versions. Sealed, with 1-year warranty.", cta: "Order now", tint: ["#fdeee4", "#f8d9c4"] },
  { ...bySlug("macbook-pro-14-m6"), key: "MacBook Pro M6", kicker: "Just landed", title: "MacBook Pro M6.", accent: "Power that lasts.", text: "12-core CPU, 1TB SSD and a 14-inch Liquid Retina XDR display. Up to 32GB memory.", cta: "Shop MacBook Pro", tint: ["#e8f3fc", "#cfe5f7"] },
  { ...bySlug("samsung-galaxy-z-fold7"), key: "Galaxy Z Fold7", kicker: "Mega sale", title: "Galaxy Z Fold7.", accent: "Unfold more.", text: "Samsung's thinnest Fold yet, with an 8-inch inner screen, 200MP camera and Galaxy AI.", cta: "Grab the deal", tint: ["#e6f6f1", "#c9ebe0"] },
  { ...bySlug("playstation-5-slim"), key: "PlayStation 5 Slim", kicker: "Gaming", title: "PlayStation 5 Slim.", accent: "Game night, sorted.", text: "1TB in Disc or Digital edition, with the DualSense wireless controller in the box.", cta: "Shop PS5", tint: ["#eef0fb", "#d7dcf5"] },
];
const FLASH = [bySlug("iphone-18-pro-max"), bySlug("samsung-galaxy-z-fold7"), bySlug("apple-watch-ultra-4"), bySlug("airpods-pro-3")];
const USED = bySlug("iphone-14");
const S26 = bySlug("samsung-galaxy-s26-ultra");

const off = (s) => (s.off ? `<span class="offb">-${s.off}%</span>` : "");
const priceLine = (s) => `${s.was ? `<s>${ghs(s.was)}</s> ` : ""}<b>${ghs(s.price)}</b>`;
const dots = (n = SLIDES.length) => `<div class="dots">${Array.from({ length: n }, (_, i) => `<button type="button" data-go="${i}" aria-label="Slide ${i + 1}"${i ? "" : ' aria-current="true"'}></button>`).join("")}</div>`;
const arrows = `<button type="button" class="arr prev" data-prev aria-label="Previous">${ic("left", 18)}</button><button type="button" class="arr next" data-next aria-label="Next">${ic("right", 18)}</button>`;
const slideAttr = (i) => `class="sl" data-i="${i}"${i ? "" : " data-active"}`;
const CATS = [["iPhone", "phone"], ["Samsung", "phone"], ["Laptops", "laptop"], ["iPads", "tablet"], ["Watches", "watch"], ["Audio", "headphones"], ["Gaming", "gamepad"], ["Accessories", "plug"], ["UK used", "battery"]];

/* ---------- the 10 hero designs ---------- */
const D = [
  {
    id: "flyer",
    name: "Flyer Sky",
    refs: "techassure's own Instagram flyers: sky-blue panel, black MEGA SALES tag, product name in capitals, old price struck over a big new price, warranty stamp",
    why: "Looks exactly like the posts your customers already know from Instagram, so the site and the page feel like one shop. The price is the loudest thing on the slide, which is what sells in a deal-driven market.",
    html: () => `<div class="w"><div class="hs" data-slider>
${SLIDES.map((s, i) => `<article ${slideAttr(i)}><div class="cp"><span class="tag">MEGA SALES</span><h2>${s.name}</h2><p class="sub">${s.variants[0].label}</p>${s.was ? `<s class="was">${ghs(s.was)}</s>` : `<span class="was from">From</span>`}<b class="now">${ghs(s.price)}</b><a href="#" class="btn">${s.cta} ${ic("arrow", 16)}</a></div>
<div class="ph"><img src="${s.img}" alt=""><span class="seal"><b>1 YEAR</b>WARRANTY</span></div></article>`).join("")}
${arrows}${dots()}</div></div>`,
    css: `
.d1 .hs{position:relative;display:grid;margin:22px 0;border-radius:24px;overflow:hidden;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}
.d1 .sl{display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:440px;padding:0 64px}
.d1 .cp{display:grid;justify-items:start;gap:4px}.d1 .tag{background:#0d1324;color:#fff;font-weight:800;font-size:13px;letter-spacing:.08em;padding:5px 12px;border-radius:5px}
.d1 h2{margin:16px 0 0;font-size:clamp(26px,3.6cqi,44px);font-weight:600;letter-spacing:.05em;text-transform:uppercase;line-height:1.05}
.d1 .sub{margin:4px 0 12px;color:#3a5470;font-weight:600}.d1 .was{font-size:20px;color:#53708c}.d1 .from{text-decoration:none}
.d1 .now{font-size:clamp(40px,6cqi,72px);font-weight:900;letter-spacing:-.02em;line-height:1}
.d1 .btn{margin-top:20px;background:#0d1324;color:#fff}
.d1 .ph{position:relative;display:grid;place-items:center;height:100%}.d1 .ph img{width:min(100%,430px);filter:drop-shadow(0 26px 24px #04192c44)}
.d1 .seal{position:absolute;right:4%;top:14%;width:96px;height:96px;border-radius:50%;background:#0e7fc0;color:#fff;display:grid;place-content:center;text-align:center;font-size:10px;font-weight:700;letter-spacing:.08em;rotate:-12deg;box-shadow:0 0 0 5px #ffffff88}.d1 .seal b{font-size:20px}
.d1 .dots{left:64px}
@container (max-width:700px){.d1 .hs{margin:12px 0;border-radius:18px}.d1 .sl{grid-template-columns:1fr;padding:22px 20px 54px;min-height:0}.d1 .ph{order:-1;height:220px}.d1 .ph img{width:220px}.d1 .seal{width:70px;height:70px;font-size:8px}.d1 .seal b{font-size:15px}.d1 .dots{left:20px}.d1 .arr{display:none}}`,
  },
  {
    id: "side",
    name: "Slider + Side Promos",
    refs: "Jumia and Compu Ghana home pages: a main slider with two always-visible promo tiles beside it",
    why: "Your two money-makers that are not one product, Swap & Sell and UK used iPhones, stay on screen all the time instead of waiting their turn in the slider. The slider still rotates the four big launches.",
    html: () => `<div class="w grid"><div class="hs" data-slider>
${SLIDES.map((s, i) => `<article ${slideAttr(i)}><div class="cp"><span class="k">${s.kicker}</span><h2>${s.title}<em>${s.accent}</em></h2><p class="pr">From ${priceLine(s)}</p><a href="#" class="btn">${s.cta} ${ic("arrow", 16)}</a></div><img src="${s.img}" alt="">${off(s)}</article>`).join("")}
${arrows}${dots()}</div>
<div class="side"><a href="#" class="tile swap"><span class="k">Swap &amp; Sell</span><b>Get your trade-in value in 1 minute</b><u>Start now ${ic("arrow", 14)}</u><img src="img/iphone-14-pro-black.png" alt=""></a>
<a href="#" class="tile used"><span class="k">Tested UK used</span><b>iPhones from ${ghs(USED.price)}</b><u>Shop UK used ${ic("arrow", 14)}</u><img src="${USED.img}" alt=""></a></div></div>`,
    css: `
.d2 .grid{display:grid;grid-template-columns:minmax(0,2.3fr) minmax(0,1fr);gap:16px;padding-block:20px}
.d2 .hs{position:relative;display:grid;border-radius:20px;overflow:hidden;background:radial-gradient(60% 90% at 75% 50%,#fff,#fff0 60%),linear-gradient(115deg,#f1f8fe,#d4e9f8)}
.d2 .sl{position:relative;display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:420px;padding:0 48px}
.d2 .sl img{width:100%;max-height:360px;object-fit:contain;filter:drop-shadow(0 24px 22px #04192c33)}
.d2 .k{color:#0e7fc0;font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.d2 h2{margin:10px 0 12px;font-size:clamp(28px,4cqi,46px);line-height:1.04;font-weight:800;letter-spacing:-.02em}.d2 h2 em{display:block;font-style:normal;color:#0e7fc0}
.d2 .pr{margin:0 0 18px}.d2 .pr b{font-size:22px}.d2 .pr s{color:#5f6880}
.d2 .offb{position:absolute;right:28px;top:24px}
.d2 .side{display:grid;gap:16px}.d2 .tile{position:relative;overflow:hidden;border-radius:20px;padding:22px;display:grid;align-content:start;gap:6px}
.d2 .tile b{font-size:20px;line-height:1.2;max-width:60%}.d2 .tile u{text-decoration:none;font-weight:700;font-size:14px;display:inline-flex;gap:6px;align-items:center;margin-top:6px}
.d2 .tile img{position:absolute;right:-6%;bottom:-10%;width:46%;filter:drop-shadow(0 14px 14px #04192c44)}
.d2 .swap{background:#0d1324;color:#fff}.d2 .swap .k{color:#7fd8ff}.d2 .used{background:linear-gradient(180deg,#c6e5f8,#b4dcf5)}
.d2 .dots{left:48px}
@container (max-width:700px){.d2 .grid{grid-template-columns:1fr;padding-block:12px}.d2 .sl{grid-template-columns:1fr;padding:20px 20px 52px;min-height:0}.d2 .sl img{order:-1;max-height:200px}.d2 .side{grid-template-columns:1fr 1fr;gap:10px}.d2 .tile{padding:14px;min-height:150px}.d2 .tile b{font-size:15px;max-width:none}.d2 .tile img{width:42%;bottom:-14%}.d2 .tile u{display:none}.d2 .dots{left:20px}.d2 .arr{display:none}}`,
  },
  {
    id: "stage",
    name: "Apple Stage",
    refs: "apple.com and the Apple Store app: one product, centred headline, two pill buttons, the device large and centred underneath",
    why: "The calmest, most premium option. Fits the new flagship launches (iPhone 18, MacBook M6) and makes the site feel like an authorised reseller. Less busy, so it loads fast and reads instantly on a phone.",
    html: () => `<div class="hs" data-slider>
${SLIDES.map((s, i) => `<article ${slideAttr(i)}><span class="k">${s.kicker}</span><h2>${s.title.replace(/\.$/, "")}</h2><p class="sub">${s.accent}</p><p class="pr">From ${ghs(s.price)}${s.off ? ` · <em>save up to ${s.off}%</em>` : ""}</p><div class="ctas"><a href="#" class="btn">Buy</a><a href="#" class="btn line">Learn more</a></div><img src="${s.img}" alt=""></article>`).join("")}
${dots()}</div>`,
    css: `
.d3 .hs{position:relative;display:grid;background:linear-gradient(180deg,#fbfdff,#e9f3fb)}
.d3 .sl{display:grid;justify-items:center;text-align:center;padding:40px 20px 70px;min-height:560px;align-content:start}
.d3 .k{color:#bf4800;font-size:14px;font-weight:600}.d3 .sl:nth-child(2) .k,.d3 .sl:nth-child(4) .k{color:#0e7fc0}
.d3 h2{margin:6px 0 0;font-size:clamp(34px,5.4cqi,60px);font-weight:800;letter-spacing:-.025em;line-height:1.02}
.d3 .sub{margin:6px 0 0;font-size:clamp(18px,2.4cqi,26px);color:#3a4258}.d3 .pr{margin:10px 0 0;color:#5f6880}.d3 .pr em{font-style:normal;color:#0e7fc0;font-weight:700}
.d3 .ctas{display:flex;gap:12px;margin-top:18px}.d3 .btn{border-radius:999px;padding:11px 22px}
.d3 img{width:auto;max-width:80%;max-height:300px;margin-top:14px;filter:drop-shadow(0 28px 26px #04192c33)}
.d3 .dots{left:50%;translate:-50% 0}
@container (max-width:700px){.d3 .sl{min-height:0;padding:28px 16px 56px}.d3 img{max-height:230px}}`,
  },
  {
    id: "shop",
    name: "Shop the Hero",
    refs: "Back Market and samsung.com buy pages: storage options, price and Add to cart right in the banner",
    why: "Shortens the path to buying: a shopper can choose 256GB eSIM vs physical SIM and add it to the cart without opening the product page. The price updates as they tap each option, which also shows off the cheaper network-locked deal.",
    html: () => `<div class="w"><div class="hs" data-slider>
${SLIDES.map((s, i) => `<article ${slideAttr(i)}><div class="ph"><img src="${s.img}" alt="">${off(s)}</div><div class="cp"><span class="k">${s.kicker} · ${s.cond === "new" ? "Brand new, sealed" : "UK used"}</span><h2>${s.name}</h2><p class="stars">★★★★★ <span>4.9 · 1-year warranty</span></p>
<p class="lab">Choose an option</p><div class="opts">${s.variants.map((v, k) => `<button type="button" data-price="${ghs(v.price)}" data-was="${v.was ? ghs(v.was) : ""}" aria-pressed="${v.price === s.price}">${v.label}</button>`).join("")}</div>
<p class="pp"><b>${ghs(s.price)}</b> <s>${s.was ? ghs(s.was) : ""}</s></p><div class="ctas"><a href="#" class="btn">${ic("cart", 17)} Add to cart</a><a href="#" class="btn wa">${ic("msg", 17)} Order on WhatsApp</a></div></div></article>`).join("")}
<div class="thumbs">${SLIDES.map((s, i) => `<button type="button" data-go="${i}"${i ? "" : ' aria-current="true"'}><img src="${s.img}" alt=""><span>${s.key}</span></button>`).join("")}</div></div></div>`,
    css: `
.d4 .hs{position:relative;display:grid;margin:20px 0;border-radius:22px;background:linear-gradient(115deg,#f1f8fe,#d9ecf9);overflow:hidden}
.d4 .sl{display:grid;grid-template-columns:1.05fr 1fr;align-items:center;gap:30px;min-height:470px;padding:30px 48px 96px}
.d4 .ph{position:relative;display:grid;place-items:center}.d4 .ph img{width:min(100%,400px);filter:drop-shadow(0 24px 24px #04192c33)}.d4 .offb{position:absolute;left:6%;top:4%}
.d4 .k{color:#0e7fc0;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
.d4 h2{margin:8px 0 4px;font-size:clamp(28px,3.6cqi,40px);font-weight:800;letter-spacing:-.02em}.d4 .stars{margin:0;color:#f5a524}.d4 .stars span{color:#5f6880;font-size:14px}
.d4 .lab{margin:16px 0 8px;font-size:12px;font-weight:700;color:#5f6880;text-transform:uppercase;letter-spacing:.08em}
.d4 .opts{display:flex;flex-wrap:wrap;gap:8px}.d4 .opts button{border:1.5px solid #c9d6e4;background:#fff;border-radius:10px;padding:9px 13px;font-size:13.5px;font-weight:600}
.d4 .opts button[aria-pressed=true]{border-color:#0e7fc0;color:#0e7fc0;box-shadow:inset 0 0 0 1px #0e7fc0}
.d4 .pp{margin:16px 0}.d4 .pp b{font-size:34px;font-weight:900}.d4 .pp s{color:#5f6880;margin-left:6px}
.d4 .ctas{display:flex;gap:10px;flex-wrap:wrap}.d4 .wa{background:#fff;color:#128c4a;box-shadow:inset 0 0 0 1.5px #128c4a}
.d4 .thumbs{position:absolute;left:48px;right:48px;bottom:16px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.d4 .thumbs button{display:flex;gap:8px;align-items:center;background:#ffffffb0;border:1.5px solid transparent;border-radius:12px;padding:6px 10px;font-size:13px;font-weight:600;text-align:left}
.d4 .thumbs img{width:36px;height:36px;object-fit:contain}.d4 .thumbs button[aria-current=true]{border-color:#0e7fc0;background:#fff}
@container (max-width:700px){.d4 .hs{margin:12px 0}.d4 .sl{grid-template-columns:1fr;padding:16px 16px 84px;gap:8px;min-height:0}.d4 .ph img{width:200px}.d4 .thumbs{left:12px;right:12px;gap:6px}.d4 .thumbs span{display:none}.d4 .thumbs button{justify-content:center}.d4 .pp b{font-size:28px}.d4 .wa{display:none}}`,
  },
  {
    id: "bento",
    name: "Bento Grid",
    refs: "Best Buy and Currys home pages, the Apple Store app: no slider, a grid of tiles where everything is visible at once",
    why: "Nothing hides behind a slide: all four offers are visible the moment the page opens, which research on carousels says gets far more clicks than slides 2–4 ever do. Each tile goes straight to the product.",
    html: () => {
      const [a, b, c, d] = SLIDES;
      const t = (s, cls) => `<a href="#" class="t ${cls}"><span class="k">${s.kicker}</span><b>${s.name}</b><span class="pr">From ${priceLine(s)}</span>${off(s)}<img src="${s.img}" alt=""></a>`;
      return `<div class="w bento">${t(a, "big")}${t(b, "wide")}${t(c, "sq")}${t(d, "sq")}</div>`;
    },
    css: `
.d5 .bento{display:grid;grid-template-columns:1.3fr 1fr 1fr;grid-template-rows:230px 230px;gap:14px;padding-block:20px}
.d5 .t{position:relative;overflow:hidden;border-radius:20px;padding:22px;display:grid;align-content:start;gap:4px;background:linear-gradient(180deg,#eaf5fd,#cfe6f7)}
.d5 .big{grid-row:span 2;background:linear-gradient(180deg,#fdf0e6,#f6d8c2)}.d5 .wide{grid-column:span 2}.d5 .sq:nth-of-type(3){background:linear-gradient(180deg,#e7f6f1,#c8eadf)}.d5 .sq:nth-of-type(4){background:linear-gradient(180deg,#eef0fb,#d6dbf4)}
.d5 .k{color:#0e7fc0;font-size:11.5px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}.d5 .big .k{color:#bf4800}
.d5 .t b{font-size:22px;line-height:1.15;max-width:60%}.d5 .big b{font-size:34px;max-width:none}.d5 .pr{font-size:14px;color:#3a4258}.d5 .pr b{font-size:inherit;color:#0d1324}.d5 .pr s{color:#5f6880}
.d5 .t img{position:absolute;right:-4%;bottom:-8%;width:48%;filter:drop-shadow(0 16px 16px #04192c33);transition:transform .25s}.d5 .t:hover img{transform:translateY(-6px)}
.d5 .big img{width:82%;right:9%;bottom:-6%}.d5 .wide img{width:auto;height:84%;right:3%;bottom:-6%}.d5 .sq img{width:auto;height:70%;right:5%;bottom:-3%}
.d5 .offb{position:absolute;right:16px;top:16px}
@container (max-width:700px){.d5 .bento{grid-template-columns:1fr 1fr;grid-template-rows:300px 180px 180px;gap:10px;padding-block:12px}.d5 .big{grid-column:span 2;grid-row:auto}.d5 .wide{grid-column:span 2}.d5 .t{padding:14px}.d5 .t b{font-size:16px;max-width:none}.d5 .big b{font-size:24px}.d5 .big img{width:58%;right:21%}.d5 .wide b{max-width:55%}.d5 .sq img{height:58%}}`,
  },
  {
    id: "rail",
    name: "Thumbnail Rail",
    refs: "Samsung Ghana and Telefonika: a full-width slide with a row of product cards underneath that act as the tabs",
    why: "An upgrade of the slider you have now: the tabs become little product cards with a photo and price, so shoppers see all four offers at a glance and can jump to the one they want. A progress line shows when the next slide is coming.",
    html: () => `<div class="hs" data-slider>
${SLIDES.map((s, i) => `<article ${slideAttr(i)}><div class="w in"><div class="cp"><span class="k">${s.kicker}</span><h2>${s.title}<em>${s.accent}</em></h2><p class="tx">${s.text}</p><div class="ctas"><a href="#" class="btn">${s.cta} ${ic("arrow", 16)}</a><a href="#" class="btn line">${ic("refresh", 16)} Swap &amp; save</a></div></div><div class="ph"><img src="${s.img}" alt="">${off(s)}</div></div></article>`).join("")}
<div class="w cards">${SLIDES.map((s, i) => `<button type="button" data-go="${i}"${i ? "" : ' aria-current="true"'}><img src="${s.img}" alt=""><span><b>${s.key}</b><small>From ${ghs(s.price)}</small></span><i></i></button>`).join("")}</div></div>`,
    css: `
.d6 .hs{position:relative;display:grid;background:radial-gradient(60% 90% at 78% 45%,#fffd,#fff0 60%),linear-gradient(115deg,#f1f8fe,#e0effb 45%,#cbe4f7)}
.d6 .in{display:grid;grid-template-columns:1fr 1.05fr;align-items:center;min-height:470px;padding-bottom:96px}
.d6 .k{color:#0e7fc0;font-size:13px;font-weight:700;letter-spacing:.22em;text-transform:uppercase}
.d6 h2{margin:12px 0;font-size:clamp(32px,5cqi,60px);font-weight:800;line-height:1.02;letter-spacing:-.02em}.d6 h2 em{display:block;font-style:normal;color:#0e7fc0}
.d6 .tx{color:#5f6880;max-width:42ch;margin:0 0 20px}.d6 .ctas{display:flex;gap:10px;flex-wrap:wrap}
.d6 .ph{position:relative;display:grid;place-items:center}.d6 .ph img{width:min(100%,420px);filter:drop-shadow(0 26px 24px #04192c3a)}.d6 .offb{position:absolute;right:10%;top:8%}
.d6 .cards{position:absolute;left:0;right:0;bottom:18px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.d6 .cards button{position:relative;overflow:hidden;display:flex;gap:10px;align-items:center;text-align:left;background:#fff;border:1px solid #dbe6f0;border-radius:14px;padding:8px 12px;box-shadow:0 8px 20px -16px #04192c66}
.d6 .cards img{width:46px;height:46px;object-fit:contain}.d6 .cards b{display:block;font-size:13.5px}.d6 .cards small{color:#5f6880;font-size:12px}
.d6 .cards i{position:absolute;left:0;bottom:0;height:3px;width:0;background:#0e7fc0}.d6 .cards button[aria-current=true]{border-color:#0e7fc0}.d6 .cards button[aria-current=true] i{animation:grow var(--int,5s) linear forwards}
.d6 [data-paused] .cards i{animation-play-state:paused}
@keyframes grow{to{width:100%}}
@container (max-width:700px){.d6 .in{grid-template-columns:1fr;min-height:0;padding:20px 16px 90px}.d6 .ph{order:-1}.d6 .ph img{width:210px}.d6 .tx{display:none}.d6 .cards{left:12px;right:12px;bottom:12px;grid-template-columns:repeat(4,1fr);gap:6px;padding:0}.d6 .cards span{display:none}.d6 .cards button{justify-content:center;padding:6px}.d6 .line{display:none}}`,
  },
  {
    id: "flash",
    name: "Flash Sale Countdown",
    refs: "Jumia Flash Sales and AliExpress: a ticking countdown, a big % off badge and a 'only X left' bar",
    why: "Creates urgency for the mega-sale items: the countdown resets every night, and the stock bar uses your real stock count. Best when you want the hero to push discounts rather than launches.",
    html: () => `<div class="w"><div class="hs" data-slider>
<div class="bar"><span>${ic("zap", 18)} <b>Flash sale</b></span><span>Ends in <time data-countdown>00:00:00</time></span><a href="#">See all deals ${ic("arrow", 14)}</a></div>
${FLASH.map((s, i) => `<article ${slideAttr(i)}><div class="cp"><span class="big">-${s.off}%</span><h2>${s.name}</h2><p class="pr"><b>${ghs(s.price)}</b> <s>${ghs(s.was)}</s></p><p class="save">You save ${ghs(s.was - s.price)}</p><div class="stock"><span style="--p:${Math.max(18, Math.min(85, 100 - s.stock * 4))}%"></span></div><p class="left">Only ${Math.min(s.stock, 12)} left at this price</p><a href="#" class="btn">Buy now ${ic("arrow", 16)}</a></div><div class="ph"><img src="${s.img}" alt=""></div></article>`).join("")}
${arrows}${dots(FLASH.length)}</div></div>`,
    css: `
.d7 .hs{position:relative;display:grid;margin:20px 0;border-radius:22px;overflow:hidden;background:linear-gradient(115deg,#f3f9fe,#d6ebf9)}
.d7 .bar{grid-area:1/1;align-self:start;z-index:2;display:flex;gap:18px;align-items:center;justify-content:space-between;background:#0d1324;color:#fff;padding:10px 24px;font-size:14px}
.d7 .bar span{display:inline-flex;gap:8px;align-items:center}.d7 .bar .ic{color:#ffd23f}.d7 .bar time{font-variant-numeric:tabular-nums;font-weight:800;background:#e5484d;border-radius:6px;padding:2px 8px;letter-spacing:.06em}.d7 .bar a{color:#7fd8ff;font-weight:700;display:inline-flex;gap:4px;align-items:center}
.d7 .sl{display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:460px;padding:70px 56px 40px}
.d7 .big{display:inline-block;background:#e5484d;color:#fff;font-weight:900;font-size:30px;padding:4px 14px;border-radius:10px;rotate:-3deg}
.d7 h2{margin:14px 0 6px;font-size:clamp(28px,4cqi,44px);font-weight:800;letter-spacing:-.02em}
.d7 .pr{margin:0}.d7 .pr b{font-size:36px;font-weight:900}.d7 .pr s{color:#5f6880;font-size:18px}.d7 .save{margin:2px 0 14px;color:#0a7d43;font-weight:700}
.d7 .stock{width:min(320px,100%);height:10px;border-radius:9px;background:#fff;overflow:hidden}.d7 .stock span{display:block;height:100%;width:var(--p);background:linear-gradient(90deg,#ff9f43,#e5484d)}
.d7 .left{margin:6px 0 18px;font-size:13px;color:#5f6880;font-weight:600}
.d7 .ph{display:grid;place-items:center}.d7 .ph img{width:min(100%,380px);filter:drop-shadow(0 24px 24px #04192c3a)}
.d7 .dots{left:56px}
@container (max-width:700px){.d7 .hs{margin:12px 0}.d7 .bar{padding:9px 14px;font-size:13px}.d7 .bar a{display:none}.d7 .sl{grid-template-columns:1fr;padding:60px 18px 52px;min-height:0}.d7 .ph{order:-1}.d7 .ph img{width:190px}.d7 .big{position:absolute;top:58px;left:18px;font-size:22px}.d7 .dots{left:18px}.d7 .arr{display:none}}`,
  },
  {
    id: "sidebar",
    name: "Categories Sidebar",
    refs: "TechBazaar (your reference) and the Jumia home page: a category list on the left, the slider in the middle, help tiles on the right",
    why: "Shoppers who already know what they want go straight to a category, and everyone else sees the slider. The right column answers the two questions Ghanaian shoppers ask most, WhatsApp ordering and where to pick up, before they scroll.",
    html: () => `<div class="w grid"><ul class="cats2">${CATS.map(([l, i]) => `<li><a href="#">${ic(i, 17)} ${l} ${ic("right", 14)}</a></li>`).join("")}</ul>
<div class="hs" data-slider>${SLIDES.map((s, i) => `<article ${slideAttr(i)}><div class="cp"><span class="k">${s.kicker}</span><h2>${s.title}<em>${s.accent}</em></h2><p class="pr">From ${priceLine(s)}</p><a href="#" class="btn">${s.cta} ${ic("arrow", 16)}</a></div><img src="${s.img}" alt=""></article>`).join("")}${dots()}</div>
<div class="help"><a href="#" class="h wa">${ic("msg", 22)}<b>Order on WhatsApp</b><span>Chat with a real person, pay on delivery</span></a><a href="#" class="h">${ic("pin", 22)}<b>Pick up today</b><span>UPSA, Accra · KNUST, Kumasi</span></a><a href="#" class="h">${ic("shield", 22)}<b>1-year warranty</b><span>On every brand-new device</span></a></div></div>`,
    css: `
.d8 .grid{display:grid;grid-template-columns:220px minmax(0,1fr) 220px;gap:16px;padding-block:20px}
.d8 .cats2{list-style:none;margin:0;padding:8px 0;border:1px solid #e7eaf1;border-radius:16px;background:#fff}
.d8 .cats2 a{display:flex;gap:10px;align-items:center;padding:10px 16px;font-size:14px;font-weight:600}.d8 .cats2 .ic:first-child{color:#0e7fc0}.d8 .cats2 .ic:last-child{margin-left:auto;opacity:.35}.d8 .cats2 a:hover{background:#f2f8fd;color:#0e7fc0}
.d8 .hs{position:relative;display:grid;border-radius:18px;overflow:hidden;background:radial-gradient(60% 90% at 75% 50%,#fff,#fff0 60%),linear-gradient(115deg,#f1f8fe,#d4e9f8)}
.d8 .sl{display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:0 32px;min-height:400px}
.d8 .sl img{width:100%;max-height:330px;object-fit:contain;filter:drop-shadow(0 22px 22px #04192c33)}
.d8 .k{color:#0e7fc0;font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.d8 h2{margin:10px 0;font-size:clamp(24px,3cqi,38px);line-height:1.05;font-weight:800}.d8 h2 em{display:block;font-style:normal;color:#0e7fc0}.d8 .pr{margin:0 0 16px}.d8 .pr b{font-size:20px}.d8 .pr s{color:#5f6880}
.d8 .help{display:grid;gap:12px}.d8 .h{display:grid;gap:2px;align-content:center;border:1px solid #e7eaf1;border-radius:16px;padding:14px 16px;background:#fff}.d8 .h .ic{color:#0e7fc0;margin-bottom:4px}.d8 .h b{font-size:15px}.d8 .h span{font-size:13px;color:#5f6880}
.d8 .wa{background:#e8f8ef;border-color:#bfe8cf}.d8 .wa .ic{color:#128c4a}
.d8 .dots{left:32px}
@container (max-width:900px){.d8 .grid{grid-template-columns:minmax(0,1fr)}.d8 .cats2{display:flex;overflow-x:auto;scrollbar-width:none;padding:0;border:0;background:none;gap:8px}.d8 .cats2 a{border:1px solid #e7eaf1;border-radius:999px;padding:7px 12px;white-space:nowrap;background:#fff}.d8 .cats2 .ic:last-child{display:none}.d8 .help{grid-template-columns:repeat(3,1fr)}}
@container (max-width:700px){.d8 .grid{padding-block:12px;gap:12px}.d8 .sl{grid-template-columns:1fr;padding:18px 18px 50px;min-height:0}.d8 .sl img{order:-1;max-height:190px}.d8 .help{grid-template-columns:1fr;gap:8px}.d8 .h{padding:10px 14px}.d8 .h span{display:none}.d8 .dots{left:18px}.d8 .cats2{display:none}}`,
  },
  {
    id: "tint",
    name: "Colour per Slide",
    refs: "samsung.com campaign banners and Apple product pages: every slide takes a soft tint from the product's own colour",
    why: "Keeps today's light, airy feel but gives each product its own mood: peach for iPhone, sky for MacBook, mint for the Fold, lavender for PS5. The change of colour makes it obvious the slide has moved, so slides 2–4 get noticed.",
    html: () => `<div class="hs" data-slider>
${SLIDES.map((s, i) => `<article ${slideAttr(i)} style="--a:${s.tint[0]};--b:${s.tint[1]}"><div class="w in"><div class="cp"><span class="k">${s.kicker}</span><h2>${s.title}</h2><p class="acc">${s.accent}</p><p class="tx">${s.text}</p><p class="pr">From <b>${ghs(s.price)}</b>${s.off ? ` <em>up to ${s.off}% off</em>` : ""}</p><a href="#" class="btn">${s.cta} ${ic("arrow", 16)}</a></div><img src="${s.img}" alt=""></div></article>`).join("")}
<div class="w ctl"><span class="count"><b data-now>01</b> / 0${SLIDES.length}</span><div class="prog">${SLIDES.map((_, i) => `<button type="button" data-go="${i}" aria-label="Slide ${i + 1}"${i ? "" : ' aria-current="true"'}><i></i></button>`).join("")}</div>${arrows}</div></div>`,
    css: `
.d9 .hs{position:relative;display:grid}
.d9 .sl{background:radial-gradient(55% 80% at 72% 50%,#ffffffd0,#fff0 62%),linear-gradient(120deg,var(--a),var(--b))}
.d9 .in{display:grid;grid-template-columns:1fr 1.1fr;align-items:center;min-height:500px;padding-bottom:70px}
.d9 .k{font-size:13px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;opacity:.7}
.d9 h2{margin:10px 0 0;font-size:clamp(34px,5.4cqi,64px);font-weight:800;letter-spacing:-.025em;line-height:1}.d9 .acc{margin:6px 0 0;font-size:clamp(20px,2.6cqi,30px);font-weight:600;color:#3a4258}
.d9 .tx{margin:14px 0;color:#4b5468;max-width:42ch}.d9 .pr{margin:0 0 18px}.d9 .pr b{font-size:22px}.d9 .pr em{font-style:normal;background:#0d1324;color:#fff;font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;margin-left:6px}
.d9 .sl img{width:min(100%,470px);justify-self:center;filter:drop-shadow(0 30px 28px #04192c40)}
.d9 .btn{background:#0d1324}
.d9 .ctl{position:absolute;left:0;right:0;bottom:22px;display:flex;gap:16px;align-items:center}
.d9 .count{font-size:14px;color:#3a4258}.d9 .count b{font-size:18px;color:#0d1324}
.d9 .prog{display:flex;gap:6px;flex:1;max-width:260px}.d9 .prog button{flex:1;height:4px;border:0;padding:0;border-radius:4px;background:#0d132422;overflow:hidden}
.d9 .prog i{display:block;height:100%;width:0;background:#0d1324}.d9 .prog button[aria-current=true] i{animation:grow var(--int,5s) linear forwards}.d9 [data-paused] .prog i{animation-play-state:paused}
.d9 .arr{position:static;translate:none}.d9 .ctl .prev{margin-left:auto}
@container (max-width:700px){.d9 .in{grid-template-columns:1fr;min-height:0;padding:20px 16px 70px}.d9 .sl img{order:-1;width:220px}.d9 .tx{display:none}.d9 .ctl{padding:0 16px}.d9 .arr{display:none}}`,
  },
  {
    id: "peek",
    name: "Peek Carousel",
    refs: "Google Store and Samsung Ghana offers: rounded cards that slide sideways, with the next and previous ones peeking in",
    why: "The peeking edges tell people there is more to see and invite a swipe, which is how phone users already browse Instagram. Each card is a self-contained flyer, so it also works well when you add more than four offers.",
    html: () => `<div class="hs" data-slider data-track><div class="track">
${SLIDES.map((s, i) => `<article ${slideAttr(i)} style="--a:${s.tint[0]};--b:${s.tint[1]}"><div class="cp"><span class="k">${s.kicker}</span><h2>${s.title}</h2><p class="acc">${s.accent}</p><p class="pr">From <b>${ghs(s.price)}</b></p><a href="#" class="btn">${s.cta} ${ic("arrow", 16)}</a></div><img src="${s.img}" alt="">${off(s)}</article>`).join("")}</div>
${arrows}${dots()}</div>`,
    css: `
.d10 .hs{position:relative;overflow:hidden;padding:22px 0 54px;background:#f6f8fb}
.d10 .track{display:flex;gap:2%;transition:transform .55s cubic-bezier(.3,.7,.2,1);transform:translateX(calc(15% - var(--i,0) * 72%))}
.d10 .sl{flex:0 0 70%;position:relative;overflow:hidden;display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:400px;padding:0 44px;border-radius:26px;background:linear-gradient(120deg,var(--a),var(--b));opacity:.55;scale:.94;transition:opacity .4s,scale .4s}
.d10 .sl[data-active]{opacity:1;scale:1}
.d10 .k{font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;opacity:.7}
.d10 h2{margin:8px 0 0;font-size:clamp(26px,3.6cqi,44px);font-weight:800;letter-spacing:-.02em;line-height:1.02}.d10 .acc{margin:4px 0 12px;font-size:20px;color:#3a4258;font-weight:600}.d10 .pr{margin:0 0 16px}.d10 .pr b{font-size:22px}
.d10 .sl img{width:100%;max-height:340px;object-fit:contain;filter:drop-shadow(0 24px 22px #04192c3a)}.d10 .offb{position:absolute;right:22px;top:20px}
.d10 .btn{background:#0d1324}.d10 .arr{top:calc(50% - 16px)}.d10 .prev{left:calc(15% - 22px)}.d10 .next{right:calc(15% - 22px)}
.d10 .dots{left:50%;translate:-50% 0;bottom:20px}.d10 .dots button{background:#0d132433}
@container (max-width:700px){.d10 .hs{padding:14px 0 46px}.d10 .track{gap:3%;transform:translateX(calc(7% - var(--i,0) * 89%))}.d10 .sl{flex-basis:86%;grid-template-columns:1fr;min-height:0;padding:18px 18px 22px}.d10 .sl img{order:-1;max-height:200px}.d10 .acc{font-size:16px}.d10 .arr{display:none}}`,
  },
];

/* ---------- the real header, as built ---------- */
const NAV = [["iPhone", "phone"], ["Samsung", "phone"], ["Laptops", "laptop"], ["iPads", "tablet"], ["Watches", "watch"], ["Audio", "headphones"], ["Gaming", "gamepad"], ["Accessories", "plug"], ["UK used", "battery"], ["Swap & Sell", "refresh"]];
const header = `
<div class="strip"><b>MEGA SALES</b><span>Real price drops on phones, laptops &amp; audio · 1-year warranty on new devices</span><a href="#">Shop deals ›</a></div>
<div class="logorow"><div class="w"><a href="#" class="brand"><img src="img/logo-dark.png" alt="techassure"><small>Life ahead, get assured!!</small></a><span class="q">${ic("search", 18)}<span>Search phones, laptops &amp; accessories</span><i>Search</i></span><div class="acts"><a href="#">${ic("pin", 21, 1.8)}<small>Track</small></a><a href="#">${ic("user", 21, 1.8)}<small>Hi, Ama</small></a><a href="#" class="cart">${ic("cart", 21, 1.8)}<b class="n">2</b><small>Cart</small></a></div></div></div>
<nav class="cats"><div class="w">${NAV.map(([l, i]) => `<a href="#">${ic(i, 17)} ${l}${l === "Swap & Sell" ? "" : ` ${ic("down", 13)}`}</a>`).join("")}</div></nav>`;
const trust = `<div class="trust"><div class="w">${[["shield", "100% genuine", "Tested & warrantied"], ["truck", "Fast delivery", "Across Ghana"], ["refresh", "Swap & Sell", "Trade in your old device"], ["wallet", "Pay your way", "MoMo, Telecel Cash, card"]].map(([i, b, s]) => `<span>${ic(i, 20)}<b>${b}</b><small>${s}</small></span>`).join("")}</div></div>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure hero designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* VOICE: a design review board, practical; the heroes are the work.
   IDEA: each hero mounted under the real header, at shop width and in a phone, sliding with live products.
   COLOUR and TYPE: neutral board in DM Sans; the samples carry techassure ocean, flyer sky and product tints.
   LAYOUT: sticky picker, brief, desktop sample, then phone sample beside the notes. */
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
.frame{container-type:inline-size;position:relative;background:#fff;color:#0d1324;border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -30px #0008}
.row2{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:400px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:390px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{border-radius:0;box-shadow:none;height:760px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}
/* the real header, as built */
.frame a{color:inherit;text-decoration:none}.frame .w{max-width:1240px;margin:0 auto;padding:0 24px}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .strip{display:flex;justify-content:center;align-items:center;gap:14px;min-height:34px;background:#0d1324;color:#fff;font-size:12px;padding:0 12px;flex-wrap:wrap}
.frame .strip b{background:#fff;color:#0d1324;font-weight:800;letter-spacing:.04em;padding:2px 8px;border-radius:4px}.frame .strip a{color:#7fd8ff;font-weight:700}
.frame .logorow .w{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:28px;align-items:center;height:76px}
.frame .brand{display:grid;gap:3px}.frame .brand img{height:32px}.frame .brand small{font-size:9px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
.frame .q{display:flex;align-items:center;gap:10px;height:46px;border-radius:14px;background:#f2f4f7;padding:0 6px 0 16px;color:#5f6880;font-size:14px;max-width:620px;width:100%;justify-self:center}
.frame .q span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.frame .q i{font-style:normal;background:#0e7fc0;color:#fff;font-weight:700;font-size:13px;padding:8px 14px;border-radius:10px}
.frame .acts{display:flex;gap:20px}.frame .acts a{display:grid;justify-items:center;gap:2px;position:relative}.frame .acts small{font-size:11px;color:#5f6880}
.frame .n{position:absolute;right:-6px;top:-6px;display:grid;place-items:center;min-width:17px;height:17px;border-radius:9px;background:#0e7fc0;color:#fff;font-size:10px;font-weight:700}
.frame .cats{background:#f6f8fb;border-block:1px solid #e7eaf1}
.frame .cats .w{display:flex;gap:22px;align-items:center;height:48px;overflow-x:auto;scrollbar-width:none;font-size:13.5px;font-weight:600}
.frame .cats a{flex:none;display:inline-flex;gap:6px;align-items:center;white-space:nowrap}.frame .cats .ic{color:#0e7fc0}.frame .cats .ic:last-child{color:#0d1324;opacity:.45}
.frame .trust{border-bottom:1px solid #e7eaf1}.frame .trust .w{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding-block:16px}
.frame .trust span{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center}.frame .trust .ic{grid-row:span 2;color:#0e7fc0}.frame .trust b{font-size:14px}.frame .trust small{font-size:12.5px;color:#5f6880}
/* shared hero pieces */
.frame h2{font-family:inherit}
.frame .sl{grid-area:1/1;opacity:0;visibility:hidden;transition:opacity .55s,visibility 0s linear .55s}
.frame .sl[data-active]{opacity:1;visibility:visible;transition:opacity .55s}
.frame [data-track] .sl{visibility:visible}
.frame .btn{display:inline-flex;gap:8px;align-items:center;background:#0e7fc0;color:#fff;font-weight:700;font-size:15px;padding:12px 20px;border-radius:12px;border:0}
.frame .btn.line{background:#fff;color:#0d1324;box-shadow:inset 0 0 0 1.5px #c9d6e4}
.frame .offb{background:#e5484d;color:#fff;font-weight:800;font-size:14px;padding:4px 10px;border-radius:8px}
.frame .arr{position:absolute;top:calc(50% - 20px);z-index:3;width:40px;height:40px;border-radius:50%;border:0;background:#fff;display:grid;place-items:center;box-shadow:0 6px 16px -8px #04192c66}
.frame .prev{left:14px}.frame .next{right:14px}
.frame .dots{position:absolute;bottom:20px;z-index:3;display:flex;gap:7px}.frame .dots button{width:9px;height:9px;padding:0;border:0;border-radius:9px;background:#0d132433;transition:width .3s}.frame .dots button[aria-current=true]{width:28px;background:#0e7fc0}
@container (max-width:700px){
  .frame .w{padding:0 14px}.frame .strip span{display:none}
  .frame .logorow .w{grid-template-columns:auto auto;justify-content:space-between;height:auto;padding-block:10px;gap:10px}
  .frame .q{grid-column:1/-1;grid-row:2;max-width:none;height:42px}.frame .q i,.frame .acts small{display:none}.frame .brand img{height:26px}.frame .brand small{font-size:8px}
  .frame .trust .w{grid-template-columns:1fr 1fr;padding-block:12px}.frame .trust small{display:none}
  .frame .btn{font-size:14px;padding:11px 16px}
}
${D.map((d) => d.css).join("\n")}
@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick" aria-label="Choose a hero design"><div class="in"><strong>techassure <span>· hero section</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => {
  const view = `${header}<div class="hero">${d.html()}</div>${trust}`;
  return `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop: the top of the home page (it slides by itself; hover to pause, or use the arrows and dots)</p>
  <div class="stagebox"><div class="frame d${i + 1}">${view}</div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone</p><div class="phone"><div class="frame d${i + 1}">${view}</div></div></div>
  <div class="notes"><h2>How it works on the site</h2><ul><li><b>Live products:</b> photos, prices and discounts come from your stock, so the hero updates when you change a price.</li><li><b>Slides:</b> change every 5 seconds, pause while the pointer or keyboard is on them, and stop moving for people who turn off animations.</li><li><b>Phone:</b> the product sits above the words so the photo is the first thing seen; swipe or tap the dots.</li><li><b>Under the hero:</b> the trust bar (genuine, delivery, Swap &amp; Sell, payment) stays as it is now.</li></ul></div></div>
</section>`;
}).join("\n")}
<script>
{
  const ids = ${JSON.stringify(D.map((d) => d.id))};
  const INT = 5000;
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  // Sliders: every [data-slider] holds .sl slides plus [data-go]/[data-prev]/[data-next] controls.
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sliders = [...document.querySelectorAll("[data-slider]")].map((el) => {
    const slides = el.querySelectorAll(".sl"); let i = 0, t;
    el.style.setProperty("--int", INT + "ms");
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.toggleAttribute("data-active", k === i));
      el.querySelectorAll("[data-go]").forEach((b) => b.setAttribute("aria-current", String(+b.dataset.go === i)));
      el.style.setProperty("--i", i);
      const now = el.querySelector("[data-now]"); if (now) now.textContent = String(i + 1).padStart(2, "0");
      // restart progress animations
      el.querySelectorAll("[aria-current=true] i").forEach((x) => { x.style.animation = "none"; x.offsetWidth; x.style.animation = ""; });
      clearTimeout(t); if (!reduce && !el.hasAttribute("data-paused")) t = setTimeout(() => go(i + 1), INT);
    };
    el.addEventListener("click", (e) => {
      const g = e.target.closest("[data-go]"); if (g) go(+g.dataset.go);
      if (e.target.closest("[data-prev]")) go(i - 1);
      if (e.target.closest("[data-next]")) go(i + 1);
      const o = e.target.closest("[data-price]");
      if (o) { o.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === o))); const pp = o.closest(".cp").querySelector(".pp"); pp.querySelector("b").textContent = o.dataset.price; pp.querySelector("s").textContent = o.dataset.was; }
    });
    el.addEventListener("pointerenter", () => { el.setAttribute("data-paused", ""); clearTimeout(t); });
    el.addEventListener("pointerleave", () => { el.removeAttribute("data-paused"); go(i); });
    let x0 = null;
    el.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    el.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
    go(0); return el;
  });
  // Flash-sale countdown to midnight.
  const tick = () => { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); let s = Math.floor((m - n) / 1000); const p = (v) => String(v).padStart(2, "0"); const txt = p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60); document.querySelectorAll("[data-countdown]").forEach((e) => (e.textContent = txt)); };
  tick(); setInterval(tick, 1000);
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    if (e.target.closest(".frame a")) e.preventDefault();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  show(location.hash.slice(1), false);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} designs, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
