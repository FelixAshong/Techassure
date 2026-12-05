// Section kit for the v3 homepage designs. Every design uses the same section order
// (chosen by the client from designs 01, 02, 03 and 05); designs differ by theme,
// hero slider style and page layout (full width, or left sidebar with optional mini cart).
import { BRANDS, P, STORE, img } from "./data.mjs";
import { ic, pct, payCss, payMarks } from "./ui.mjs";

/* ---------- content ---------- */

const SLIDES = [
  {
    key: "Smarter upgrade",
    k: "NEXT GEN TECH",
    h: "A Smarter Upgrade<br><em>Starts Here</em>",
    p: "New &amp; tested UK used phones, MacBooks and iPads in Accra and Kumasi.",
    btn: "Shop the Latest",
    note: "Bring your old<br>phone, top up the rest ↙",
    thumb: P.mbp,
    art: [[P.mbp, "s-lap", "MacBook Pro"], [P.ap4, "s-pad", ""], [P.ip17p, "s-ph", "iPhone 17 Pro"], [P.ipadmini, "s-pods", ""]],
  },
  {
    key: "iPhone 17 Pro Max",
    k: "NEW ARRIVAL",
    h: "iPhone 17 Pro Max<br><em>From GH₵24,500</em>",
    p: "A19 Pro chip, 48MP triple camera, eSIM unlocked. In stock at UPSA and KNUST.",
    btn: "Order Now",
    note: "Swap your iPhone 13,<br>save up to GH₵3,400 ↙",
    thumb: P.ip17pm,
    art: [[P.ip17p, "s-l", ""], [P.ip17lav, "s-r", ""], [P.ip17pm, "s-c", "iPhone 17 Pro Max"]],
  },
  {
    key: "Galaxy S25 Ultra",
    k: "GALAXY AI IS HERE",
    h: "Galaxy S25 Ultra<br><em>Built-in S Pen</em>",
    p: "200MP camera and 12GB RAM. Brand new with 12-month warranty, from GH₵16,500.",
    btn: "Shop Samsung",
    note: "Pay with MoMo<br>or card ↙",
    thumb: P.s25u,
    art: [[P.s25, "s-l", ""], [P.s25fe, "s-r", ""], [P.s25u, "s-c", "Galaxy S25 Ultra"]],
  },
];

const CATS = [
  ["iPhone", "New &amp; UK used, eSIM ready", P.ip17],
  ["Samsung", "Galaxy S &amp; A series", P.s25u],
  ["Laptops", "MacBook &amp; Dell", P.mba],
  ["Audio", "AirPods &amp; headphones", P.app3],
  ["iPads", "For study &amp; drawing", P.ipad],
  ["Deals", "Price drops this week", P.ip15p],
];

const TRENDING = {
  "New Products": [P.mba, P.ip17, P.ip17pm, P.app3, P.ipad, P.s25u],
  "Best Selling": [P.ip16pm, P.ip15p, P.s24u, P.ip13, P.a56, P.mag],
  "UK used": [P.ip16pm, P.ip15p, P.ip14p, P.ip13, P.s24u, P.ip16pm],
};
const BEST_DEALS = [P.ip15p, P.s24u, P.mba, P.app3, P.dell, P.a56];
const RECOMMENDED = [P.mag, P.adapter, P.pencil, P.ap4, P.ipadmini, P.apmax];
const DAY_DEALS = [
  P.ip13,
  { ...P.s25fe, was: "8,200" },
  { ...P.ap4, was: "2,450" },
  { ...P.ipad, was: "6,200" },
  P.dell,
  { ...P.apmax, was: "8,100" },
];
const IDEAS = [
  ["Campus Setup", 12, [P.mba, P.ap4]],
  ["Creator Kit", 8, [P.ip17pm, P.mag]],
  ["Study on iPad", 6, [P.ipad, P.pencil]],
  ["Audio Corner", 5, [P.apmax, P.app3]],
  ["Under GH₵5,000", 9, [P.ip13, P.a36]],
];

/* ---------- small renderers ---------- */

const cond = (p) => (p.cond === "UK used" ? `UK used · ${p.grade}` : "Brand new");
const head = (title, link = "View All", extra = "") =>
  `<div class="head"><h2>${title}</h2>${extra}<a href="#">${link} ${ic("arrow", 16)}</a></div>`;

/** QuickStore (design 05) product card. */
const card = (p) => `
<article class="pc">${p.was ? `<span class="off">-${pct(p)}%</span>` : ""}
  <button class="pc__fav" aria-label="Save ${p.name}">${ic("heart", 16)}</button>
  <a class="pc__img" href="#"><img src="${img(p.img)}" alt="${p.name}" loading="lazy"></a>
  <p class="pc__b">${cond(p)}</p><h3>${p.name}</h3>
  <div class="pc__pr"><span><b>GH₵${p.price}</b>${p.was ? `<s>GH₵${p.was}</s>` : ""}</span><button class="pc__add" aria-label="Add ${p.name} to cart">${ic("cart", 16)}</button></div>
</article>`;

const seeAll = (label) => `<a class="pc pc--all" href="#"><span class="pc__img">${ic("arrow", 28)}</span><h3>${label}</h3></a>`;

/* ---------- sections ---------- */

const util = () => `
<div class="util"><div class="wrap"><div><span>${ic("truck", 14)} Free Accra delivery over GH₵5,000</span><span>7-day fault returns</span><span>We swap, buy &amp; sell</span></div><div><span>${ic("phone", 14)} ${STORE.phone}</span><span>${ic("pin", 14)} Track order</span></div></div></div>`;

const header = () => `
<header class="hdr"><div class="wrap">
  <a href="#" class="logo"><img src="${img("logo-dark-ink.png")}" alt="techassure"></a>
  <div class="search"><span>${ic("search", 18)} Search for phones, laptops, accessories…</span><i>${ic("search", 20)}</i></div>
  <div class="acts"><a href="#">${ic("user", 26, 1.6)}<span>Sign In<small>My account</small></span></a><a href="#">${ic("heart", 26, 1.6)}<span>Wishlist</span></a><a href="#">${ic("cart", 26, 1.6)}<em class="n">3</em><span>Cart</span></a></div>
</div></header>`;

const navMain = () => `
<nav class="mainnav" aria-label="Shop"><div class="wrap"><a class="all" href="#">${ic("menu", 20)} All Categories ${ic("down", 14)}</a><a href="#">iPhone</a><a href="#">Samsung</a><a href="#">Laptops</a><a href="#">iPads</a><a href="#">Audio</a><a href="#">Accessories</a><a href="#">UK used</a><a href="#">Swap &amp; Sell</a><a class="hot" href="#">${ic("zap", 16)} Deals</a></div></nav>`;

function hero(variant, contained) {
  const slides = SLIDES.map(
    (s, i) => `
  <article class="slide${i ? "" : " is-on"}" aria-roledescription="slide" aria-label="${i + 1} of ${SLIDES.length}: ${s.key}"${i ? " inert" : ""}>
    <div class="slide__in${contained ? "" : " wrap"}">
      <div class="slide__copy">
        <span class="k">${s.k}</span>
        <h1>${s.h}</h1>
        <p class="l">${s.p}</p>
        <a class="btn" href="#">${s.btn} ${ic("arrow", 18)}</a>
        <div class="pills"><span><i>${ic("shield", 15)}</i>Tested devices</span><span><i>${ic("check", 15)}</i>Genuine brands</span><span><i>${ic("swap", 15)}</i>Swap your old phone</span></div>
      </div>
      <div class="stage">${s.art.map(([p, c, alt]) => `<img class="${c}" src="${img(p.img)}" alt="${alt}">`).join("")}</div>
      <span class="note scr">${s.note}</span>
    </div>
  </article>`,
  ).join("");
  const dots = `<div class="dots">${SLIDES.map((s, i) => `<button type="button" data-to="${i}" aria-label="Show slide ${i + 1}" aria-current="${!i}"></button>`).join("")}</div>`;
  const arrows = `<button type="button" class="arr arr--prev" data-go="-1" aria-label="Previous slide">${ic("left", 18)}</button><button type="button" class="arr arr--next" data-go="1" aria-label="Next slide">${ic("right", 18)}</button>`;
  const rail = `<div class="rail">${SLIDES.map((s, i) => `<button type="button" data-to="${i}" aria-current="${!i}"><b>0${i + 1}</b><span>${s.key}<small>${s.k.toLowerCase()}</small></span></button>`).join("")}</div>`;
  const thumbs = `<div class="thumbs">${SLIDES.map((s, i) => `<button type="button" data-to="${i}" aria-current="${!i}"><img src="${img(s.thumb.img)}" alt=""><span>${s.key}</span></button>`).join("")}</div>`;
  const ctl = {
    stage: `<div class="ctl ctl--pill"><button type="button" data-go="-1" aria-label="Previous slide">${ic("left", 16)}</button>${dots}<button type="button" data-go="1" aria-label="Next slide">${ic("right", 16)}</button></div>`,
    rail: `${arrows}${dots}${rail}`,
    thumbs: `${dots}${thumbs}`,
    center: `${arrows}${dots}`,
    boxed: `${arrows}${dots}`,
  }[variant];
  return `<section class="hero hero--${variant}${contained ? " is-contained" : ""}" data-slider aria-roledescription="carousel" aria-label="Featured offers">
  <div class="slides">${slides}</div>
  <div class="hctl${contained ? "" : " wrap"}">${ctl}</div>
</section>`;
}

const minis = () => `
<aside class="minis">
  <a class="mini mini--a" href="#"><span><small>Swap &amp; Sell</small><b>Get your trade-in value in 1 minute</b><em>Start now ${ic("arrow", 14)}</em></span><img src="${img(P.ip13.img)}" alt=""></a>
  <a class="mini mini--b" href="#"><span><small>Tested UK used</small><b>iPhones from GH₵4,000</b><em>Shop UK used ${ic("arrow", 14)}</em></span><img src="${img(P.ip15p.img)}" alt=""></a>
</aside>`;

const trust = () => `
<section class="strip"><div class="strip__in">
  <div>${ic("truck", 28, 1.5)}<p><b>Delivery across Ghana</b><span>Free in Accra over GH₵5,000</span></p></div>
  <div>${ic("shield", 28, 1.5)}<p><b>Tested &amp; warrantied</b><span>New and UK used</span></p></div>
  <div>${ic("swap", 28, 1.5)}<p><b>Swap &amp; sell</b><span>Instant trade-in estimate</span></p></div>
  <div>${ic("store", 28, 1.5)}<p><b>Two branches</b><span>UPSA · KNUST</span></p></div>
</div></section>`;

const cats = (n) => `
<section class="sec ccs">${CATS.slice(0, n)
  .map(([t, s, p]) => `<a class="cc" href="#"><img src="${img(p.img)}" alt=""><div><b>${t}</b><span>${s}</span></div><i>${ic("right", 16, 2.4)}</i></a>`)
  .join("")}</section>`;

const trending = (n) => {
  const tabs = Object.keys(TRENDING);
  return `
<section class="sec" data-tabs>
  <div class="head head--tabs"><h2>Our Trending Products</h2><div class="tabs" role="tablist">${tabs
    .map((t, i) => `<button type="button" role="tab" data-tab="${i}" aria-selected="${!i}">${t}</button>`)
    .join("")}</div></div>
  ${tabs
    .map((t, i) => {
      const items = TRENDING[t].slice(0, n).map(card);
      if (t === "UK used") items[items.length - 1] = seeAll("All UK used phones");
      return `<div class="grid" role="tabpanel" data-panel="${i}"${i ? " hidden" : ""}>${items.join("")}</div>`;
    })
    .join("")}
</section>`;
};

const brands = () => `
<section class="sec">${head("Shop by Brand")}
  <div class="brands">${BRANDS.map((b) => `<a class="brand" href="#"><img src="${img(`brands/${b}.png`)}" alt="${b}" loading="lazy"></a>`).join("")}</div>
</section>`;

const grid = (title, items, n, extra = "") => `
<section class="sec">${head(title, "View All", extra)}<div class="grid">${items.slice(0, n).map(card).join("")}</div></section>`;

const banners = () => `
<section class="sec banners">
  <div class="flash"><h3>${ic("zap", 30)} FLASH OFFERS</h3><p>Top tech, lower prices. This week only.</p><a class="pill" href="#">Shop Now ${ic("arrow", 16)}</a><span class="ends"><b>Sun</b>Ends</span><img src="${img(P.apmax.img)}" alt=""></div>
  <div class="newarr"><h3>New Arrivals</h3><p>Be the first to get the iPhone 17 family.</p><a class="pill pill--dark" href="#">Explore Now ${ic("arrow", 16)}</a><span class="tag">NEW</span><img src="${img(P.ip17pm.img)}" alt=""></div>
</section>`;

const ideas = (n) => `
<section class="sec">${head("Ideas for Your Next Upgrade", "See more ideas")}
  <div class="ideas">${IDEAS.slice(0, n)
    .map(
      ([t, c, ps]) =>
        `<a class="idea" href="#"><div class="idea__art">${ps.map((p) => `<img src="${img(p.img)}" alt="" loading="lazy">`).join("")}</div><div class="idea__txt"><b>${t}</b><span>${c} products</span></div><i>${ic("right", 16, 2.4)}</i></a>`,
    )
    .join("")}</div>
</section>`;

const swapPromo = () => `
<section class="sec promo">
  <div class="promo__copy"><small>Swap &amp; save</small><h2>Up to GH₵3,400 off</h2><p>when you trade in your iPhone 13 towards a new phone</p><a class="btn btn--white" href="#">Get my swap value ${ic("arrow", 16)}</a></div>
  <div class="promo__fan"><img src="${img(P.ip16e.img)}" alt=""><img src="${img(P.ip17lav.img)}" alt=""><img src="${img(P.ip17p.img)}" alt=""><img src="${img(P.ip16pm.img)}" alt=""></div>
  <div class="scr">Better<br>Faster<br>Smarter</div>
</section>`;

/** Design 02's hero, reused as the "Deal of the Day" spotlight. */
const spotlight = () => `
<section class="sec spot">
  <div class="spot__copy">
    <span class="kick">${ic("clock", 16)} Deal of the Day · ends midnight</span>
    <h2>iPhone 16 Pro Max<br><span>Save GH₵1,300</span></h2>
    <p>UK used, battery 91%, like new. Tested at our UPSA desk and covered by our warranty.</p>
    <div class="spot__pr"><b>GH₵13,500</b><s>GH₵14,800</s></div>
    <div class="ctas"><a class="btn" href="#">Buy Now ${ic("arrow", 18)}</a><a class="btn btn--line" href="#">${ic("cart", 18)} Add to Cart</a></div>
    <div class="flags"><span>${ic("pin", 16)} UPSA, Accra</span><span>${ic("pin", 16)} KNUST, Kumasi</span><span>${ic("truck", 16)} Delivery across Ghana</span></div>
  </div>
  <div class="spot__art"><img class="h" src="${img(P.apmax.img)}" alt=""><img class="p" src="${img(P.ip16pm.img)}" alt="iPhone 16 Pro Max"><img class="e" src="${img(P.app3.img)}" alt=""><span class="sticker">Today<br>only</span></div>
</section>`;

const pair = () => `
<section class="sec pair">
  <div class="ex"><span class="g">${ic("gift", 40, 1.6)}</span><div><h3>Exclusive Deals for You!</h3><p>Weekly drops on tested phones, posted first on ${STORE.handle}.</p><a href="#">Shop Deals ${ic("arrow", 16)}</a></div></div>
  <div class="nl"><h3>Get the Latest Tech &amp; Deals</h3><p>New stock and swap prices in your inbox. No spam.</p><form onsubmit="return false"><input type="email" aria-label="Email" placeholder="Enter your email"><button>Subscribe</button></form></div>
</section>`;

const footer = (dark) => `
<footer class="ftr"><div class="wrap cols">
  <div><img src="${img(dark ? "logo-white-ink.png" : "logo-dark-ink.png")}" alt="techassure"><p>${STORE.tagline}</p><p>${STORE.phone} · ${STORE.email}</p><div class="socials"><a href="#" aria-label="Instagram">${ic("instagram", 18)}</a><a href="#" aria-label="Facebook">${ic("facebook", 18)}</a><a href="#" aria-label="X">${ic("x", 18)}</a></div></div>
  <div><h4>Shop</h4><a href="#">All products</a><a href="#">New arrivals</a><a href="#">UK used</a><a href="#">Deals</a></div>
  <div><h4>Support</h4><a href="#">Track order</a><a href="#">Returns &amp; warranty</a><a href="#">Swap &amp; sell</a><a href="#">Contact us</a></div>
  <div><h4>Visit us</h4>${STORE.branches.map((b) => `<p>${b.city}: ${b.place}</p>`).join("")}<p>${STORE.hours}</p></div>
</div>
<div class="wrap legal"><span>© 2026 ${STORE.name}. All rights reserved.</span><div>${ic("shield", 16)} Secure shopping ${payMarks}</div></div></footer>`;

const sidebar = () => `
<aside class="side" aria-label="Browse">
  <nav class="side__nav">
    <a class="on" href="#">${ic("home", 18)} Home</a><a href="#">${ic("grid", 18)} Categories</a><a href="#">${ic("tag", 18)} Deals</a><a href="#">${ic("zap", 18)} New Arrivals</a><a href="#">${ic("star", 18)} Best Sellers</a><a href="#">${ic("swap", 18)} Swap &amp; Sell</a><a href="#">${ic("truck", 18)} Track Order</a>
  </nav>
  <p class="side__lbl">Shop by category</p>
  <nav class="side__nav">
    <a href="#">${ic("phone", 18)} iPhone</a><a href="#">${ic("phone", 18)} Samsung</a><a href="#">${ic("laptop", 18)} Laptops</a><a href="#">${ic("tablet", 18)} iPads</a><a href="#">${ic("headphones", 18)} Audio</a><a href="#">${ic("plug", 18)} Chargers &amp; Cables</a><a href="#">${ic("battery", 18)} UK used</a>
  </nav>
  <a class="side__help" href="#">${ic("headset", 22, 1.6)}<span><b>Need help?</b>WhatsApp ${STORE.phone}</span></a>
  <a class="side__promo" href="#"><b>Upgrade your phone, swap the old one</b><span>Instant estimate · free check</span><img src="${img(P.ip17p.img)}" alt=""></a>
</aside>`;

const cartItems = [[P.ip15p, 1, "8,800"], [P.app3, 1, "3,600"], [P.mag, 1, "650"]];
const cartCol = () => `
<aside class="cartcol" aria-label="Your cart">
  <div class="box"><div class="box__h"><h3>My Cart (3)</h3><button aria-label="Close cart">${ic("x", 16)}</button></div>
    ${cartItems.map(([p, q, t]) => `<div class="ci"><img src="${img(p.img)}" alt=""><div><b>${p.name}</b><span>${p.spec}</span><div class="ci__q"><button aria-label="Fewer">${ic("minus", 12)}</button>${q}<button aria-label="More">${ic("plus", 12)}</button><strong>GH₵${t}</strong></div></div><button class="ci__rm" aria-label="Remove">${ic("trash", 15)}</button></div>`).join("")}
    <dl class="tot"><div><dt>Subtotal</dt><dd>GH₵13,050</dd></div><div><dt>Pickup at UPSA</dt><dd>Free</dd></div><div class="t"><dt>Total</dt><dd>GH₵13,050</dd></div></dl>
    <a class="btn btn--block" href="#">Checkout Now ${ic("arrow", 16)}</a>
  </div>
  <div class="box"><h3>You Might Also Like</h3>${[P.adapter, P.pencil, P.ap4, P.ipad].map((p) => `<div class="ml"><img src="${img(p.img)}" alt=""><span><b>${p.name}</b>GH₵${p.price}</span><button aria-label="Add ${p.name}">${ic("cart", 14)}</button></div>`).join("")}</div>
  <div class="box"><h3>Why Shop with techassure?</h3>${[["shield", "Genuine &amp; tested", "Every device checked"], ["truck", "Delivery across Ghana", "Free in Accra over GH₵5,000"], ["swap", "7-day fault returns", "Plus warranty"], ["wallet", "Pay with MoMo", "Or card, or cash on pickup"]].map(([i, b, s]) => `<div class="why"><i>${ic(i, 18)}</i><span><b>${b}</b>${s}</span></div>`).join("")}</div>
</aside>`;

/* ---------- page ---------- */

/**
 * @param {object} t
 * @param {string} t.id @param {string} t.name @param {string} t.why @param {string[]} t.refs
 * @param {"stage"|"rail"|"thumbs"|"center"|"boxed"} t.hero
 * @param {"full"|"side"} [t.layout] @param {boolean} [t.cart] mini cart column (sidebar layout)
 * @param {boolean} [t.footDark] @param {Record<string,string>} t.vars theme custom properties
 */
const DEFAULT_ORDER = ["trust", "cats", "trending", "brands", "bestDeals", "banners", "recommended", "ideas", "swap", "spotlight", "dayDeals", "pair"];

export function page(t) {
  const side = t.layout === "side";
  const n = side ? (t.cart ? 4 : 5) : 6; // product cards per row
  const m = side && t.cart ? 4 : 5; // category / idea tiles per row
  const contained = side || t.hero === "boxed";
  const heroHtml = t.hero === "boxed" && !side ? `<div class="wrap boxed">${hero("boxed", true)}${minis()}</div>` : hero(t.hero, contained);
  const sections = {
    trust,
    cats: () => cats(m),
    trending: () => trending(n),
    brands,
    bestDeals: () => grid("Best Deals", BEST_DEALS, n),
    banners,
    recommended: () => grid("Recommended for You", RECOMMENDED, n),
    ideas: () => ideas(m),
    offers: () => `<section class="sec offers">${minis()}</section>`,
    swap: swapPromo,
    spotlight,
    dayDeals: () => grid("Deals of the Day", DAY_DEALS, n, `<span class="chip">${ic("clock", 14)} Ends midnight</span>`),
    pair,
  };
  const body = (t.order ?? DEFAULT_ORDER).map((k) => sections[k]()).join("\n");
  const footAttr = t.footDark ? ' data-foot="dark"' : "";
  const html = side
    ? `<div class="kit t-${t.id} is-side${t.cart ? " has-cart" : ""}"${t.sideDark ? ' data-side="dark"' : ""}${footAttr}>${util()}${header()}
<div class="wrap shell">${sidebar()}<main class="main">${heroHtml}${body}</main>${t.cart ? cartCol() : ""}</div>${footer(t.footDark)}</div>`
    : `<div class="kit t-${t.id}"${footAttr}>${util()}${header()}${navMain()}${heroHtml}<main class="wrap main">${body}</main>${footer(t.footDark)}</div>`;
  const vars = Object.entries(t.vars)
    .map(([k, v]) => `--${k}:${v}`)
    .join(";");
  return { id: t.id, name: t.name, refs: t.refs, why: t.why, baseCss: KIT_CSS, css: `.kit.t-${t.id}{${vars}}${t.css ?? ""}`, html };
}

/* ---------- styles (shared by every v3 design; colours come from theme variables) ---------- */

const KIT_CSS = `
.kit{--page:#FFFFFF;--card:#FFFFFF;--soft:#F2F3F5;--ink:#0D1324;--mute:#5F6880;--line:#E7EAF1;--acc:#2563EB;--acc-2:#3B82F6;--on-acc:#FFFFFF;--hi:#07BFF5;--tint:#EEF3FF;--night:#070B1E;
  --hero:radial-gradient(70% 120% at 75% 40%,#1A2A6B 0%,#0B1236 45%,#050817 100%);--stage-floor:#1D2550;--flash:linear-gradient(110deg,#0B0F2A,#271052 60%,#3E1773);--newarr:linear-gradient(110deg,#F3F5FF,#E6EBFF);
  --promo:linear-gradient(100deg,#0A2577 0%,#1240B8 55%,#2C6BFF 100%);--ex:linear-gradient(120deg,#640368,#8A1E9A);--spot-block:linear-gradient(160deg,#7E1A8C,#640368 55%,#3E0247);--deal:#E5484D;
  --fh:"Poppins",system-ui,sans-serif;--fb:"Inter",system-ui,sans-serif;--hw:700;--htt:none;--hls:0;--r:20px;--rs:10px;--wrap:1240px;
  --side:#FFFFFF;--side-ink:var(--ink);--side-mute:var(--mute);--side-line:var(--line);--side-on:var(--tint);--side-on-ink:var(--acc);
  background:var(--page);color:var(--ink);font-family:var(--fb)}
.kit[data-side="dark"]{--side:#0E1226;--side-ink:#E8EBF5;--side-mute:#8D94AE;--side-line:#20263F;--side-on:rgba(255,255,255,.08);--side-on-ink:#fff}
.kit h1,.kit h2,.kit h3,.kit h4,.kit .btn,.kit .pill{font-family:var(--fh)}
.kit .scr{font-family:"Caveat",cursive;font-weight:700}
.kit .wrap{max-width:var(--wrap);margin:0 auto;padding-inline:max(20px,env(safe-area-inset-left,0px))}
.kit.is-side{--wrap:1400px}
.kit .ic{flex:none}
.kit button{font:inherit;color:inherit;cursor:pointer}
.kit a{color:inherit}
.kit :focus-visible{outline:2px solid var(--hi);outline-offset:2px}

/* top bar + header (design 03) */
.kit .util{background:var(--night);color:#C9D2EA;font-size:12px}
.kit .util .wrap{display:flex;justify-content:space-between;gap:16px;min-height:36px;align-items:center;flex-wrap:wrap}
.kit .util span{display:inline-flex;gap:6px;align-items:center}
.kit .util div span+span::before{content:"|";margin-inline:4px 6px;opacity:.4}
.kit .hdr{background:var(--card);border-bottom:1px solid var(--line)}
.kit .hdr .wrap{display:grid;grid-template-columns:auto 1fr auto;gap:36px;align-items:center;height:82px}
.kit .logo img{height:34px}
.kit .search{display:flex;border:1.5px solid var(--line);border-radius:12px;overflow:hidden;max-width:620px;width:100%;justify-self:center;background:var(--card)}
.kit .search span{flex:1;display:flex;gap:10px;align-items:center;padding:0 16px;color:var(--mute);font-size:14px}
.kit .search i{background:var(--acc);color:var(--on-acc);width:52px;display:grid;place-items:center;height:46px}
.kit .acts{display:flex;gap:24px}
.kit .acts a{display:flex;gap:10px;align-items:center;text-decoration:none;font-size:14px;font-weight:500;position:relative}
.kit .acts small{display:block;color:var(--mute);font-size:11px;font-weight:400}
.kit .acts .n{position:absolute;left:16px;top:-8px;background:var(--acc);color:var(--on-acc);font-size:10px;font-style:normal;width:17px;height:17px;border-radius:50%;display:grid;place-items:center}
.kit .mainnav{background:var(--card);border-bottom:1px solid var(--line)}
.kit .mainnav .wrap{display:flex;gap:30px;align-items:center;height:52px;font-size:14px;font-weight:500;overflow-x:auto}
.kit .mainnav a{text-decoration:none;white-space:nowrap;display:inline-flex;gap:8px;align-items:center}
.kit .mainnav a.all{font-weight:600;background:var(--acc);color:var(--on-acc);padding:8px 14px;border-radius:8px}
.kit .mainnav a.hot{color:var(--deal);margin-left:auto;font-weight:600}

/* hero slider (design 03 stage) */
.kit .hero{position:relative;color:#fff;overflow:hidden;background:var(--hero)}
.kit .hero.is-contained{border-radius:var(--r)}
.kit .slides{display:grid}
.kit .slide{grid-area:1/1;opacity:0;visibility:hidden;transition:opacity .6s ease,visibility 0s linear .6s}
.kit .slide.is-on{opacity:1;visibility:visible;transition:opacity .6s ease}
.kit .slide__in{display:grid;grid-template-columns:1fr 1.15fr;align-items:center;min-height:440px;position:relative}
.kit .is-contained .slide__in{padding-inline:44px;min-height:400px;grid-template-columns:1fr 1fr}
.kit .slide__copy{padding-block:48px 64px;position:relative;z-index:2}
.kit .k{letter-spacing:.42em;font-size:13px;color:#C8D3F5}
.kit .hero h1{font-size:clamp(40px,5vw,64px);line-height:1.02;font-weight:800;margin:14px 0;text-transform:var(--htt);letter-spacing:var(--hls)}
.kit .is-contained h1{font-size:clamp(32px,3.4vw,48px)}
.kit .hero h1 em{font-style:normal;background:var(--em,linear-gradient(90deg,var(--acc-2),var(--hi)));-webkit-background-clip:text;background-clip:text;color:transparent}
.kit .hero p.l{font-size:17px;opacity:.85;max-width:44ch;line-height:1.5}
.kit .btn{display:inline-flex;gap:10px;align-items:center;justify-content:center;margin-top:24px;background:linear-gradient(90deg,var(--acc),var(--acc-2));color:var(--on-acc);font-weight:600;padding:14px 26px;border-radius:999px;text-decoration:none;font-size:15px;border:0}
.kit .pills{display:flex;gap:18px;margin-top:28px;flex-wrap:wrap}
.kit .pills span{display:inline-flex;gap:8px;align-items:center;font-size:13px;opacity:.9}
.kit .pills span i{width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,.35);display:grid;place-items:center}
.kit .stage{position:relative;height:420px;align-self:stretch}
.kit .is-contained .stage{height:380px}
.kit .stage::after{content:"";position:absolute;left:4%;right:-6%;bottom:0;height:34%;background:radial-gradient(60% 100% at 50% 100%,var(--stage-floor),transparent 75%);border-top-left-radius:50% 30%;border-top-right-radius:50% 30%}
.kit .stage img{position:absolute;z-index:1;filter:drop-shadow(0 30px 30px rgba(0,0,0,.6));transition:transform .8s cubic-bezier(.2,.7,.2,1),opacity .8s;transform:translateY(24px);opacity:0}
.kit .slide.is-on .stage img{transform:none;opacity:1}
.kit .slide.is-on .stage .s-l{transform:rotate(-10deg)}
.kit .slide.is-on .stage .s-r{transform:rotate(10deg)}
.kit .stage .s-lap{width:60%;left:0;bottom:16%}
.kit .stage .s-ph{width:30%;left:50%;bottom:20%}
.kit .stage .s-pad{width:22%;left:38%;bottom:14%;z-index:2}
.kit .stage .s-pods{width:22%;right:0;bottom:16%}
.kit .stage .s-c{width:44%;left:28%;bottom:10%;z-index:2}
.kit .stage .s-l{width:34%;left:4%;bottom:16%}
.kit .stage .s-r{width:34%;right:2%;bottom:16%}
.kit .note{position:absolute;right:20px;top:26px;transform:rotate(-6deg);font-size:26px;line-height:1.1;text-align:right;opacity:.9;z-index:2}
.kit .is-contained .note{display:none}
.kit .hctl{position:absolute;inset:0;pointer-events:none;z-index:3}
.kit .hctl>*{pointer-events:auto}
.kit .dots{display:flex;gap:6px;align-items:center}
.kit .dots button{width:8px;height:8px;border-radius:4px;border:0;padding:0;background:rgba(255,255,255,.45);transition:width .3s}
.kit .dots button[aria-current="true"]{background:#fff;width:24px}
.kit .arr{position:absolute;top:50%;translate:0 -50%;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;backdrop-filter:blur(6px)}
.kit .arr--prev{left:14px}.kit .arr--next{right:14px}
.kit .ctl--pill{position:absolute;right:20px;bottom:20px;display:flex;gap:8px;align-items:center;background:rgba(255,255,255,.08);padding:6px;border-radius:999px}
.kit .hero .hctl.wrap{max-width:var(--wrap)}
.kit .ctl--pill>button{width:30px;height:30px;border-radius:50%;border:0;background:none;color:#fff;display:grid;place-items:center}
.kit .hero--center .dots,.kit .hero--boxed .dots{position:absolute;left:50%;translate:-50% 0;bottom:20px}
.kit .hero--boxed .dots{left:44px;translate:none}
/* left-aligned copy: keep arrows clear of the headline */
.kit .hero--rail .arr{top:20px;translate:none}
.kit .hero--rail .note{right:130px}
.kit .hero--boxed .arr{top:auto;bottom:16px;translate:none;width:38px;height:38px}
.kit .hero--rail .arr--prev,.kit .hero--boxed .arr--prev{left:auto;right:64px}
.kit .hero--rail .arr--next,.kit .hero--boxed .arr--next{right:16px}
/* rail variant: slide tabs with a progress line */
.kit .hero--rail .slide__copy{padding-bottom:110px}
.kit .hero--rail .stage{height:440px}
.kit .hero--rail>.hctl>.dots{display:none}
.kit .rail{position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.18);backdrop-filter:blur(8px)}
.kit .hero.is-contained .rail{border-radius:0 0 var(--r) var(--r)}
.kit .hctl.wrap .rail{left:max(20px,env(safe-area-inset-left,0px));right:20px;background:none;backdrop-filter:none;border-top:0}
.kit .hero--rail:not(.is-contained){padding-bottom:0}
.kit .rail button{display:flex;gap:14px;align-items:center;text-align:left;border:0;background:none;color:rgba(255,255,255,.6);padding:18px 20px 20px;position:relative}
.kit .rail button::before{content:"";position:absolute;left:20px;right:20px;top:0;height:2px;background:rgba(255,255,255,.2)}
.kit .rail button::after{content:"";position:absolute;left:20px;top:0;height:2px;width:0;background:var(--hi)}
.kit .rail button[aria-current="true"]{color:#fff}
.kit .rail button[aria-current="true"]::after{animation:railfill 6s linear forwards}
.kit .rail b{font:700 22px var(--fh);opacity:.6}
.kit .rail span{font-weight:600;font-size:15px}
.kit .rail small{display:block;font-weight:400;font-size:11px;letter-spacing:.2em;text-transform:uppercase;opacity:.7;margin-top:2px}
@keyframes railfill{to{width:calc(100% - 40px)}}
/* thumbs variant: vertical slide pickers on the right */
.kit .hero--thumbs .slide__in{padding-right:250px}
.kit .hero--thumbs.is-contained .slide__in{padding-right:200px}
.kit .hero--thumbs>.hctl>.dots{display:none}
.kit .thumbs{position:absolute;right:max(20px,env(safe-area-inset-right,0px));top:50%;translate:0 -50%;display:grid;gap:12px;width:220px}
.kit .is-contained .thumbs{width:170px;right:18px}
.kit .thumbs button{display:flex;gap:12px;align-items:center;text-align:left;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px;color:rgba(255,255,255,.75);font-size:13px;font-weight:600}
.kit .thumbs button img{width:52px;height:52px;object-fit:contain;background:rgba(255,255,255,.08);border-radius:10px;padding:4px}
.kit .thumbs button[aria-current="true"]{background:#fff;color:var(--ink);border-color:#fff}
/* centre variant: copy centred over a wide product stage */
.kit .hero--center .slide__in{grid-template-columns:1fr;text-align:center;justify-items:center;min-height:620px;align-content:start}
.kit .hero--center.is-contained .slide__in{min-height:560px}
.kit .hero--center .slide__copy{padding:46px 0 0;max-width:720px;display:grid;justify-items:center}
.kit .hero--center .pills{justify-content:center}
.kit .hero--center .k{letter-spacing:.5em}
.kit .hero--center .pills{display:none}
.kit .hero--center .stage{width:min(760px,100%);height:330px;margin-top:10px}
.kit .hero--center .note{display:none}
/* boxed variant: rounded slider + two mini promos */
.kit .boxed{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;margin-top:22px}
.kit .minis{display:grid;gap:20px}
.kit .mini{position:relative;overflow:hidden;border-radius:var(--r);padding:24px;text-decoration:none;display:flex;min-height:190px}
.kit .offers .minis{grid-template-columns:1fr 1fr}
.kit .offers .mini{min-height:170px}
.kit .offers .mini img{width:34%;right:2%}
.kit .mini--a{background:var(--tint)}
.kit .mini--b{background:var(--soft)}
.kit .mini span{position:relative;z-index:1;display:grid;align-content:start;gap:6px;max-width:62%}
.kit .mini small{color:var(--acc);font-weight:600;font-size:12px;letter-spacing:.06em;text-transform:uppercase}
.kit .mini b{font:600 19px/1.2 var(--fh)}
.kit .mini em{font-style:normal;font-size:13px;font-weight:600;display:inline-flex;gap:6px;align-items:center;margin-top:6px}
.kit .mini img{position:absolute;right:-8%;bottom:-10%;width:52%;filter:drop-shadow(0 14px 16px rgba(0,0,0,.2))}

/* layout */
.kit .main{min-width:0}
.kit .sec{margin-top:56px}
.kit .head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:24px}
.kit .head h2{font-size:24px;font-weight:var(--hw);text-transform:var(--htt);letter-spacing:var(--hls);margin-right:auto}
.kit .head>a{color:var(--acc);font-size:14px;font-weight:600;text-decoration:none;display:inline-flex;gap:6px;align-items:center;white-space:nowrap}
.kit .chip{display:inline-flex;gap:6px;align-items:center;background:#FFECEC;color:var(--deal);font-size:12px;font-weight:600;padding:5px 10px;border-radius:999px}

/* trust bar (design 05) */
.kit .strip{background:var(--soft)}
.kit .strip__in{max-width:var(--wrap);margin:0 auto;padding:28px max(20px,env(safe-area-inset-left,0px));display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.kit .strip__in div{display:flex;gap:12px;align-items:center;font-size:14px}
.kit .strip .ic{color:var(--acc)}
.kit .strip b{display:block}
.kit .strip span{color:var(--mute);font-size:13px}
.kit .main>.strip{margin-top:22px;border-radius:var(--r)}
.kit .main>.strip .strip__in{padding:22px 24px}
.kit.is-side .main>.strip:first-child{margin-top:0}

/* category cards (design 02) */
.kit .ccs{display:grid;grid-template-columns:repeat(var(--m,5),minmax(0,1fr));gap:14px;margin-top:28px}
.kit .cc{display:flex;gap:10px;align-items:center;background:var(--soft);border-radius:18px;padding:14px;text-decoration:none;position:relative;min-height:104px;transition:transform .2s}
.kit .cc:hover{transform:translateY(-2px)}
.kit .cc img{width:62px;height:62px;object-fit:contain}
.kit .cc b{display:block;font:600 15px var(--fh)}
.kit .cc span{color:var(--mute);font-size:12px;line-height:1.35;padding-right:24px;display:block}
.kit .cc i{position:absolute;right:12px;bottom:12px;width:28px;height:28px;border-radius:50%;background:var(--acc);color:var(--on-acc);display:grid;place-items:center}

/* trending tabs + product cards (design 05) */
.kit .head--tabs{flex-wrap:wrap}
.kit .tabs{display:flex;gap:26px}
.kit .tabs button{border:0;background:none;color:var(--mute);font-size:14px;font-weight:500;padding:4px 0;position:relative}
.kit .tabs button[aria-selected="true"]{color:var(--acc)}
.kit .tabs button[aria-selected="true"]::after{content:"";position:absolute;left:0;right:0;bottom:-19px;height:2px;background:var(--acc)}
.kit .head--tabs>a{margin-left:12px}
.kit .grid{display:grid;grid-template-columns:repeat(var(--n,6),minmax(0,1fr));gap:18px}
.kit .grid[hidden]{display:none}
.kit .pc{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:4px;align-content:start;text-decoration:none;min-width:0}
.kit .pc__img{background:var(--soft);border-radius:var(--rs);aspect-ratio:1;display:grid;place-items:center;margin-bottom:8px;overflow:hidden}
.kit .pc__img img{width:66%;transition:transform .3s}
.kit .pc:hover .pc__img img{transform:scale(1.05)}
.kit .off{position:absolute;left:8px;top:8px;z-index:1;background:var(--deal);color:#fff;font-size:11px;font-weight:600;padding:2px 6px;border-radius:3px}
.kit .pc__fav{position:absolute;right:8px;top:8px;z-index:1;width:30px;height:30px;border-radius:50%;border:0;background:var(--card);color:var(--mute);display:grid;place-items:center;opacity:.9}
.kit .pc__b{font-size:12px;color:var(--mute)}
.kit .pc h3{font-size:15px;font-weight:500;font-family:var(--fb)}
.kit .pc__pr{display:flex;justify-content:space-between;align-items:center;gap:6px}
.kit .pc__pr span{min-width:0}
.kit .pc__pr b{font-weight:700}
.kit .pc__pr s{color:var(--mute);font-size:13px;margin-left:6px}
.kit .pc__add{width:32px;height:32px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--acc);display:grid;place-items:center;flex:none}
.kit .pc__add:hover{background:var(--acc);color:var(--on-acc);border-color:var(--acc)}
.kit .pc--all .pc__img{background:var(--tint);color:var(--acc)}
.kit .pc--all h3{color:var(--acc);font-weight:600}

/* brands (design 01) */
.kit .brands{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:16px}
.kit .brand{background:var(--card);border:1px solid var(--line);border-radius:16px;height:96px;display:grid;place-items:center;padding:18px;transition:border-color .2s}
.kit .brand:hover{border-color:var(--acc)}
.kit .brand img{max-height:40px;width:auto;max-width:100%;object-fit:contain}

/* flash + new arrivals (design 03) */
.kit .banners{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.kit .flash,.kit .newarr{border-radius:var(--r);padding:30px;position:relative;overflow:hidden;min-height:200px}
.kit .flash{color:#fff;background:var(--flash)}
.kit .flash h3{font-size:30px;font-style:italic;font-weight:800;display:flex;gap:10px;align-items:center;letter-spacing:.02em}
.kit .flash h3 .ic{color:#B57BFF}
.kit .flash p{opacity:.85;margin:6px 0 18px;max-width:22ch}
.kit .flash img{position:absolute;right:4%;bottom:-6%;width:40%;filter:drop-shadow(0 20px 30px rgba(0,0,0,.6))}
.kit .flash .ends{display:inline-grid;margin-left:12px;background:rgba(255,255,255,.12);border-radius:8px;padding:6px 10px;font-size:12px;text-align:center;vertical-align:middle}
.kit .flash .ends b{font:700 18px var(--fh)}
.kit .pill{display:inline-flex;gap:8px;align-items:center;background:#fff;color:#0D1324;font-weight:600;font-size:14px;padding:11px 18px;border-radius:999px;text-decoration:none}
.kit .pill--dark{background:var(--ink);color:#fff}
.kit .newarr{background:var(--newarr)}
.kit .newarr h3{font-size:30px;font-weight:700}
.kit .newarr p{color:var(--mute);margin:6px 0 18px;max-width:24ch}
.kit .newarr img{position:absolute;right:-2%;bottom:-12%;width:42%;transform:rotate(-14deg);filter:drop-shadow(0 20px 20px rgba(0,0,0,.25))}
.kit .newarr .tag{position:absolute;right:38%;top:22px;background:linear-gradient(135deg,var(--acc-2),var(--acc));color:#fff;font-weight:800;font-size:13px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;transform:rotate(-12deg)}

/* ideas (design 02) */
.kit .ideas{display:grid;grid-template-columns:repeat(var(--m,5),minmax(0,1fr));gap:14px}
.kit .idea{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:4/5;color:#fff;text-decoration:none;background:radial-gradient(120% 90% at 50% 20%,#3A3D48,#16171C 70%)}
.kit .idea:nth-child(2){background:radial-gradient(120% 90% at 50% 20%,#4A2A6A,#17121F 70%)}
.kit .idea:nth-child(4){background:radial-gradient(120% 90% at 50% 20%,#1C3E66,#0E1520 70%)}
.kit .idea__art{position:absolute;inset:8% 6% 30%;display:flex;justify-content:center;align-items:center}
.kit .idea__art img{width:62%;filter:drop-shadow(0 16px 18px rgba(0,0,0,.6));transition:transform .3s}
.kit .idea__art img+img{width:44%;margin-left:-22%;transform:translateY(18%)}
.kit .idea:hover .idea__art img:first-child{transform:translateY(-4px)}
.kit .idea__txt{position:absolute;left:14px;bottom:14px;right:50px}
.kit .idea__txt b{display:block;font:600 15px var(--fh)}
.kit .idea__txt span{font-size:12px;opacity:.75}
.kit .idea i{position:absolute;right:14px;bottom:16px;width:30px;height:30px;border-radius:50%;background:#fff;color:#111;display:grid;place-items:center}

/* swap promo (design 01) */
.kit .promo{border-radius:var(--r);overflow:hidden;position:relative;color:#fff;min-height:230px;display:grid;grid-template-columns:1.25fr 1fr .5fr;align-items:center;background:var(--promo)}
.kit .promo__copy{padding:40px 44px}
.kit .promo__copy small{font-size:14px;opacity:.85}
.kit .promo__copy h2{font-size:clamp(28px,3.4vw,42px);font-weight:700;margin:6px 0}
.kit .promo__copy p{opacity:.85}
.kit .btn--white{background:#fff;color:#0D1324}
.kit .promo__fan{position:relative;height:230px}
.kit .promo__fan img{position:absolute;bottom:-20px;width:34%;filter:drop-shadow(0 24px 24px rgba(0,0,0,.45))}
.kit .promo__fan img:nth-child(1){left:6%;transform:rotate(-18deg)}
.kit .promo__fan img:nth-child(2){left:24%;transform:rotate(-6deg);z-index:2}
.kit .promo__fan img:nth-child(3){left:42%;transform:rotate(6deg);z-index:3}
.kit .promo__fan img:nth-child(4){left:60%;transform:rotate(18deg)}
.kit .promo .scr{font-size:clamp(30px,3vw,40px);line-height:1.05;transform:rotate(-6deg);padding-right:24px;opacity:.95}

/* deal-of-the-day spotlight (design 02 hero) */
.kit .spot{background:var(--soft);border-radius:28px;overflow:hidden;display:grid;grid-template-columns:1fr 1.05fr;min-height:420px;position:relative}
.kit .spot__copy{padding:48px;align-self:center;position:relative;z-index:2}
.kit .kick{color:var(--acc);font-weight:700;font-size:14px;display:inline-flex;gap:8px;align-items:center}
.kit .spot h2{font-size:clamp(34px,4.2vw,56px);line-height:1;letter-spacing:-.03em;font-weight:800;margin:14px 0 16px;text-transform:var(--htt)}
.kit .spot h2 span{color:var(--acc)}
.kit .spot p{color:var(--mute);font-size:16px;line-height:1.55;max-width:38ch}
.kit .spot__pr{margin-top:16px;display:flex;gap:10px;align-items:baseline}
.kit .spot__pr b{font:800 28px var(--fh)}
.kit .spot__pr s{color:var(--mute)}
.kit .ctas{display:flex;gap:12px;flex-wrap:wrap}
.kit .spot .btn{border-radius:10px;margin-top:20px}
.kit .btn--line{background:var(--card);color:var(--ink);border:1.5px solid var(--line)}
.kit .flags{display:flex;gap:18px;flex-wrap:wrap;margin-top:26px;font-size:13px;font-weight:600}
.kit .flags span{display:inline-flex;gap:6px;align-items:center}
.kit .flags .ic{color:var(--acc)}
.kit .spot__art{position:relative;min-height:320px}
.kit .spot__art::before{content:"";position:absolute;inset:0 0 0 18%;background:var(--spot-block);clip-path:polygon(28% 0,100% 0,100% 100%,0 100%)}
.kit .spot__art img{position:absolute;filter:drop-shadow(0 30px 30px rgba(0,0,0,.35))}
.kit .spot__art .h{width:46%;left:2%;top:16%;transform:rotate(-12deg)}
.kit .spot__art .p{width:46%;left:38%;top:8%}
.kit .spot__art .e{width:26%;left:30%;bottom:6%}
.kit .sticker{position:absolute;right:26px;top:26px;width:104px;height:104px;border-radius:50%;background:#fff;color:#111;display:grid;place-content:center;text-align:center;font-weight:800;line-height:1.15;box-shadow:0 10px 30px rgba(0,0,0,.2);z-index:3}
.kit .sticker::after{content:"";width:24px;height:3px;background:var(--acc);margin:6px auto 0;border-radius:2px}

/* exclusive deals + newsletter (design 02) */
.kit .pair{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.kit .ex{background:var(--ex);color:#fff;border-radius:22px;padding:30px;display:flex;gap:22px;align-items:center}
.kit .ex .g{width:84px;height:84px;flex:none;border-radius:50%;background:#fff;color:var(--acc);display:grid;place-items:center}
.kit .ex h3{font-size:26px;font-weight:800;line-height:1.1}
.kit .ex p{opacity:.85;font-size:14px;margin:6px 0 14px}
.kit .ex a{display:inline-flex;gap:8px;align-items:center;background:#fff;color:#111;font-weight:700;font-size:14px;padding:10px 16px;border-radius:10px;text-decoration:none}
.kit .nl{background:var(--soft);border-radius:22px;padding:30px}
.kit .nl h3{font-size:22px;font-weight:800}
.kit .nl p{color:var(--mute);font-size:14px;margin:6px 0 16px}
.kit .nl form{display:flex;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;max-width:440px}
.kit .nl input{flex:1;border:0;padding:0 14px;font:inherit;min-width:0;background:none;color:var(--ink)}
.kit .nl button{border:0;background:var(--acc);color:var(--on-acc);font-weight:700;padding:13px 20px}

/* footer (design 03) */
.kit .ftr{margin-top:56px;border-top:1px solid var(--line);background:var(--card)}
.kit .ftr .cols{display:grid;grid-template-columns:1.5fr repeat(3,1fr);gap:24px;padding-block:40px}
.kit .ftr h4{font-size:15px;margin-bottom:12px}
.kit .ftr a,.kit .ftr p{display:block;color:var(--mute);font-size:14px;text-decoration:none;margin-bottom:8px}
.kit .ftr img{height:32px;margin-bottom:12px}
.kit .socials{display:flex;gap:10px;margin-top:10px}
.kit .socials a{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center;color:var(--ink);margin:0}
.kit .legal{border-top:1px solid var(--line);padding-block:18px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;color:var(--mute);font-size:13px}
.kit .legal div{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.kit .ftr--dark,.kit[data-foot="dark"] .ftr{background:var(--night);color:#fff;border-top:0;--line:rgba(255,255,255,.12);--mute:#9AA3BD;--ink:#fff}
${payCss(".kit")}

/* sidebar layout (TechBazaar / design 04) */
.kit .shell{display:grid;grid-template-columns:230px minmax(0,1fr);gap:24px;align-items:start;padding-top:22px}
.kit.has-cart .shell{grid-template-columns:230px minmax(0,1fr) 300px}
.kit.is-side .main .sec{margin-top:44px}
.kit.is-side .main{--n:5;--m:5}
.kit.has-cart .main{--n:4;--m:4}
.kit.is-side .brands{grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}
.kit.is-side .brand{height:82px;padding:12px}
.kit.has-cart .main>.strip .strip__in{grid-template-columns:1fr 1fr}
.kit.is-side .promo__copy h2{font-size:clamp(26px,2.6vw,36px)}
.kit.is-side .spot h2{font-size:clamp(30px,3vw,46px)}
.kit.has-cart .spot__art .h{width:52%}.kit.has-cart .spot__art .p{width:54%;left:36%}.kit.has-cart .spot__art .e{width:30%}
.kit.is-side .promo{grid-template-columns:1.2fr 1fr}
.kit.is-side .promo .scr{display:none}
.kit.has-cart .spot{grid-template-columns:1fr .9fr}
.kit.has-cart .spot__copy{padding:36px}
.kit.has-cart .banners .flash h3,.kit.has-cart .newarr h3{font-size:24px}
.kit .side{position:sticky;top:16px;background:var(--side);color:var(--side-ink);border:1px solid var(--side-line);border-radius:var(--r);padding:14px;display:grid;gap:6px}
.kit .side__nav{display:grid;gap:2px}
.kit .side__nav a{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:10px;text-decoration:none;font-size:14px;font-weight:500;color:var(--side-ink)}
.kit .side__nav a .ic{color:var(--side-mute)}
.kit .side__nav a:hover{background:var(--side-on)}
.kit .side__nav a.on{background:var(--acc);color:var(--on-acc)}
.kit .side__nav a.on .ic{color:inherit}
.kit .side__lbl{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--side-mute);padding:14px 12px 4px;border-top:1px solid var(--side-line);margin-top:6px}
.kit .side__help{display:flex;gap:12px;align-items:center;border:1px solid var(--side-line);border-radius:12px;padding:12px;margin-top:10px;text-decoration:none;font-size:12px;color:var(--side-mute)}
.kit .side__help .ic{color:var(--acc)}
.kit .side__help b{display:block;color:var(--side-ink);font-size:13px}
.kit .side__promo{position:relative;overflow:hidden;background:var(--hero);color:#fff;border-radius:14px;padding:18px;min-height:170px;text-decoration:none;margin-top:6px}
.kit .side__promo b{display:block;font:700 18px/1.2 var(--fh);max-width:9.5em;position:relative;z-index:1}
.kit .side__promo span{display:block;font-size:11px;opacity:.75;margin-top:8px;position:relative;z-index:1}
.kit .side__promo img{position:absolute;right:-18%;bottom:-24%;width:62%;transform:rotate(-12deg)}
.kit .cartcol{position:sticky;top:16px;display:grid;gap:16px}
.kit .box{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px}
.kit .box h3{font-size:15px;font-weight:600;margin-bottom:12px}
.kit .box__h{display:flex;justify-content:space-between;align-items:center}
.kit .box__h button{border:0;background:none;color:var(--mute)}
.kit .ci{display:grid;grid-template-columns:52px 1fr auto;gap:10px;padding-block:10px;border-bottom:1px solid var(--line);align-items:start}
.kit .ci img{width:52px;height:52px;object-fit:contain;background:var(--soft);border-radius:8px;padding:4px}
.kit .ci b{display:block;font-size:13px;font-weight:600}
.kit .ci span{font-size:11px;color:var(--mute)}
.kit .ci__q{display:flex;gap:8px;align-items:center;font-size:12px;margin-top:6px}
.kit .ci__q button{width:22px;height:22px;border-radius:6px;border:1px solid var(--line);background:none;display:grid;place-items:center}
.kit .ci__q strong{margin-left:auto;font-size:13px}
.kit .ci__rm{border:0;background:none;color:var(--mute)}
.kit .tot{margin:12px 0 0;display:grid;gap:6px;font-size:13px}
.kit .tot div{display:flex;justify-content:space-between}
.kit .tot dt{color:var(--mute)}
.kit .tot dd{margin:0;font-weight:600}
.kit .tot .t{font-size:16px;border-top:1px solid var(--line);padding-top:8px;margin-top:4px}
.kit .tot .t dt{color:var(--ink);font-weight:700}
.kit .btn--block{display:flex;width:100%;margin-top:14px;border-radius:10px;padding:12px}
.kit .ml{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;padding-block:7px;font-size:12px;color:var(--mute)}
.kit .ml img{width:44px;height:44px;object-fit:contain;background:var(--soft);border-radius:8px;padding:4px}
.kit .ml b{display:block;color:var(--ink);font-size:13px;font-weight:600}
.kit .ml button{width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:none;color:var(--acc);display:grid;place-items:center}
.kit .why{display:flex;gap:10px;align-items:center;padding-block:7px;font-size:12px;color:var(--mute)}
.kit .why i{width:34px;height:34px;border-radius:10px;background:var(--tint);color:var(--acc);display:grid;place-items:center;flex:none}
.kit .why b{display:block;color:var(--ink);font-size:13px}

/* responsive */
@media (max-width:1240px){.kit.has-cart .shell{grid-template-columns:220px minmax(0,1fr)}.kit.has-cart .cartcol{display:none}.kit.has-cart .main{--n:5;--m:5}}
@media (max-width:1100px){
  .kit .hdr .wrap{grid-template-columns:auto 1fr;gap:20px}.kit .acts{display:none}
  .kit .slide__in,.kit .is-contained .slide__in{grid-template-columns:1fr;padding-right:0}.kit .is-contained .slide__in{padding-inline:28px}
  .kit .hero--thumbs .slide__in{padding-right:0}.kit .hero--thumbs.is-contained .slide__in{padding-right:28px}.kit .thumbs,.kit .rail{display:none}.kit .hero--rail>.hctl>.dots,.kit .hero--thumbs>.hctl>.dots{display:flex;position:absolute;left:50%;translate:-50% 0;bottom:18px}
  .kit .hero--rail .slide__copy{padding-bottom:64px}
  .kit .stage,.kit .is-contained .stage,.kit .hero--rail .stage{height:300px}.kit .note{display:none}.kit .slide__copy{padding-block:36px 0}
  .kit .hero--center .slide__in{min-height:0}.kit .hero--center .stage{height:260px}
  .kit .arr{top:auto;bottom:10px;translate:none;width:38px;height:38px}
  .kit .ctl--pill{bottom:12px}
  .kit .boxed{grid-template-columns:1fr}.kit .minis{grid-template-columns:1fr 1fr}
  .kit .shell,.kit.has-cart .shell{grid-template-columns:minmax(0,1fr)}.kit .side,.kit.has-cart .cartcol{display:none}
  .kit .main,.kit.is-side .main,.kit.has-cart .main{--n:3;--m:3}
  .kit .strip__in{grid-template-columns:1fr 1fr}
  .kit .banners,.kit .pair,.kit .spot,.kit .promo,.kit.is-side .promo,.kit.has-cart .spot{grid-template-columns:1fr}.kit .promo .scr{display:none}.kit .promo__fan{height:190px}
  .kit .spot__copy{padding:32px 26px}
  .kit .brands{grid-template-columns:repeat(4,minmax(0,1fr))}
  .kit .flash img,.kit .newarr img{opacity:.35}
  .kit .ftr .cols{grid-template-columns:1fr 1fr}
}
@media (max-width:640px){
  .kit .util .wrap>div+div{display:none}
  .kit .hdr .wrap{grid-template-columns:1fr;height:auto;padding-block:12px;gap:10px}.kit .search{justify-self:stretch}
  .kit .main,.kit.is-side .main,.kit.has-cart .main{--n:2;--m:2}
  .kit .ideas,.kit .ccs{--m:2}
  .kit .head--tabs .tabs{order:3;width:100%;gap:18px;overflow-x:auto}.kit .tabs button[aria-selected="true"]::after{bottom:-6px}
  .kit .strip__in,.kit.has-cart .main>.strip .strip__in{grid-template-columns:1fr}
  .kit .cc{flex-direction:column;align-items:flex-start;padding-bottom:46px}.kit .cc span{padding-right:0}
  .kit .head{flex-wrap:wrap}
  .kit .pc__pr s{display:block;margin-left:0}
  .kit .pair{grid-template-columns:minmax(0,1fr)}.kit .ex{flex-direction:column;align-items:flex-start;padding:24px}.kit .ex .g{width:64px;height:64px}.kit .nl{padding:24px}
  .kit .minis,.kit .offers .minis{grid-template-columns:1fr}
  .kit .offers .mini img{width:46%}
  .kit .brands{grid-template-columns:repeat(3,minmax(0,1fr))}.kit .brand{height:76px}
  .kit .spot__art{min-height:260px}.kit .sticker{width:80px;height:80px;font-size:13px}
  .kit .pills{gap:10px}
  .kit .ftr .cols{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){.kit .slide,.kit .stage img,.kit .dots button{transition:none}.kit .rail button[aria-current="true"]::after{animation:none;width:calc(100% - 40px)}}
`;
