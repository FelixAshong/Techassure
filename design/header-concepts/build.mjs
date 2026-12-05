// Builds index.html: 10 top bar + header directions for techassure, each shown at
// desktop width and inside a phone frame (container queries do the phone layout).
// Run: node design/header-concepts/build.mjs
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic as base } from "../homepage-concepts/ui.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const extra = {
  call: '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
};
const ic = (n, s = 20, w = 2) =>
  extra[n]
    ? `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${extra[n]}</svg>`
    : base(n, s, w);

const LOGO = '<img class="logo" src="img/logo-dark.png" alt="techassure">';
const LOGO_W = '<img class="logo" src="img/logo-white.png" alt="techassure">';
const NAV = ["iPhone", "Samsung", "Laptops", "iPads", "Audio", "Watches", "Gaming", "Accessories", "UK used", "Swap &amp; Sell"];
const links = (list = NAV, cls = "") => list.map((l, i) => `<a href="#" class="${cls}${i === 0 && cls ? " on" : ""}">${l}</a>`).join("");
const search = (ph = "Search for phones, laptops, accessories…") => `<span class="q">${ic("search", 18)}<span>${ph}</span></span>`;
const badge = (n = 2) => `<b class="n">${n}</b>`;
const PHONE = "057 227 3425";
/** Below every header: the top of the real light-blue hero, so the header is judged in context. */
const hint = `<div class="hint"><span>New arrival</span><strong>iPhone 18 Pro Max.</strong><em>Pro, in every way.</em><img src="img/iphone-18-pro-max.png" alt=""></div>`;

const DESIGNS = [
  {
    id: "refined",
    name: "Refined Ocean",
    refs: "Your current header, tightened: Best Buy / Currys three-row retail pattern",
    why: "Keeps what already works (dark utility bar, big search, category menu) but cleans the spacing, groups the account actions and gives Deals its own red tab. The safest choice; customers who know the site won't notice a jump.",
    html: `
<div class="util"><div class="w"><p><span>${ic("truck", 14)} Free Accra delivery over GH₵5,000</span><span>7-day fault returns</span><span>We swap, buy &amp; sell</span></p><p><span>${ic("call", 13)} ${PHONE}</span><span>${ic("pin", 14)} Track order</span></p></div></div>
<div class="main"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button>${LOGO}${search()}<div class="acts"><a href="#">${ic("user", 24, 1.6)}<span>Sign in<small>My account</small></span></a><a href="#">${ic("heart", 24, 1.6)}<span>Wishlist</span></a><a href="#" class="cart">${ic("cart", 24, 1.6)}${badge()}<span>Cart<small>GH₵13,050</small></span></a></div></div></div>
<nav class="nav"><div class="w"><a href="#" class="all">${ic("menu", 18)} All Categories ${ic("down", 14)}</a><div class="links">${links()}</div><a href="#" class="deal">${ic("zap", 15)} Deals</a></div></nav>`,
    css: `
.h1 .util{background:#04192c;color:#c9d2ea;font-size:12px}
.h1 .util .w{display:flex;justify-content:space-between;align-items:center;min-height:36px;gap:12px}
.h1 .util p{display:flex;margin:0}.h1 .util span{display:inline-flex;gap:6px;align-items:center}
.h1 .util span+span::before{content:"";width:1px;height:12px;background:#ffffff33;margin:0 12px}
.h1 .main .w{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:32px;align-items:center;height:80px}
.h1 .burger{display:none}
.h1 .q{display:flex;align-items:center;gap:10px;height:48px;border:1.5px solid #e2e7ef;border-radius:12px;padding:0 6px 0 16px;color:#6b7387;font-size:14px;max-width:620px;width:100%;justify-self:center}
.h1 .q span{flex:1}.h1 .q::after{content:"";width:40px;height:36px;border-radius:9px;background:#0e7fc0 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' fill='none' stroke='white' stroke-width='2.2' viewBox='0 0 24 24'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.3-4.3'/%3E%3C/svg%3E") center no-repeat}
.h1 .q .ic{display:none}
.h1 .acts{display:flex;gap:22px}.h1 .acts a{display:flex;gap:9px;align-items:center;font-size:14px;font-weight:600;position:relative}
.h1 .acts small{display:block;font-weight:400;font-size:11px;color:#6b7387}
.h1 .n{position:absolute;left:15px;top:-7px}
.h1 .nav{border-block:1px solid #e7eaf1}.h1 .nav .w{display:flex;align-items:center;gap:26px;height:52px;font-size:14px;font-weight:500}
.h1 .all{display:inline-flex;gap:8px;align-items:center;background:#0e7fc0;color:#fff;padding:8px 14px;border-radius:8px;font-weight:600;white-space:nowrap}
.h1 .links{display:flex;gap:24px;flex:1;overflow:hidden}.h1 .links a{white-space:nowrap}.h1 .links a:hover{color:#0e7fc0}
.h1 .deal{display:inline-flex;gap:6px;align-items:center;color:#fff;background:#e5484d;padding:7px 12px;border-radius:8px;font-weight:700}
@container (max-width:700px){.h1 .util p+p,.h1 .util span+span{display:none}.h1 .util .w{justify-content:center}
.h1 .main .w{grid-template-columns:auto 1fr auto;height:auto;padding-block:12px;gap:12px 14px}.h1 .burger{display:grid}
.h1 .q{grid-column:1/-1;grid-row:2;max-width:none;height:44px}.h1 .acts{gap:14px}.h1 .acts span,.h1 .acts a:nth-child(2){display:none}
.h1 .nav .w{height:46px;gap:16px}.h1 .all{font-size:13px;padding:7px 10px}.h1 .deal{display:none}.h1 .links{overflow-x:auto;scrollbar-width:none}}`,
  },
  {
    id: "boutique",
    name: "Centred Boutique",
    refs: "Zentro (your reference 3): announcement bar, centred wordmark, centred menu with an underline",
    why: "Puts the logo in the middle like a premium boutique: calm, symmetrical and very 'Apple reseller'. Search and account sit quietly at the sides, so products and the logo do the talking.",
    html: `
<div class="ann"><span>${ic("truck", 15)} <b>Free delivery</b> in Accra over GH₵5,000</span><span>${ic("shield", 15)} <b>Authentic</b> products</span><span>${ic("swap", 15)} <b>7-day</b> returns</span></div>
<div class="main"><div class="w"><div class="l"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button><a href="#" class="sbtn">${ic("search", 20)}<span>Search</span></a></div><div class="c">${LOGO}<i class="rule"></i></div><div class="r"><a href="#" class="hide-s">${ic("user", 22, 1.6)}</a><a href="#" class="hide-s">${ic("heart", 22, 1.6)}</a><a href="#" class="cart">${ic("bag", 22, 1.6)}${badge()}</a></div></div>
<nav class="nav">${["Home", "iPhone", "Samsung", "Laptops", "iPads", "Audio", "Watches", "Gaming", "UK used", "Deals"].map((l, i) => `<a href="#"${i === 0 ? ' class="on"' : ""}>${l}${l === "Deals" ? "<sup>Hot</sup>" : ""}</a>`).join("")}</nav></div>`,
    css: `
.h2 .ann{background:#0d1324;color:#fff;font-size:12.5px;display:flex;justify-content:center;gap:0;min-height:38px;align-items:center;flex-wrap:wrap}
.h2 .ann span{display:inline-flex;gap:7px;align-items:center;padding:0 18px}.h2 .ann span+span{border-left:1px solid #ffffff33}.h2 .ann .ic{color:#07bff5}
.h2 .main{border-bottom:1px solid #e7eaf1}
.h2 .main>.w{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding-top:22px}
.h2 .l{display:flex;gap:10px;align-items:center}.h2 .burger{display:none}.h2 .sbtn{display:inline-flex;gap:8px;align-items:center;font-size:14px;color:#5f6880}
.h2 .c{display:grid;justify-items:center;gap:8px}.h2 .c .logo{height:38px}.h2 .rule{width:44px;height:3px;border-radius:2px;background:#0e7fc0}
.h2 .r{display:flex;gap:18px;justify-content:flex-end;align-items:center}.h2 .r a{position:relative}.h2 .n{position:absolute;right:-8px;top:-7px}
.h2 .nav{grid-column:1/-1;display:flex;justify-content:center;gap:34px;font-size:15px;padding:18px 0 0}
.h2 .nav a{padding-bottom:14px;border-bottom:2px solid transparent;white-space:nowrap}.h2 .nav a.on{color:#0e7fc0;border-color:#0e7fc0;font-weight:600}
.h2 .nav sup{font-size:9px;font-weight:700;color:#fff;background:#e5484d;border-radius:4px;padding:1px 4px;margin-left:4px;vertical-align:4px}
@container (max-width:700px){.h2 .ann span+span{display:none}.h2 .main>.w{padding-block:14px}.h2 .burger{display:grid}.h2 .sbtn span,.h2 .hide-s{display:none}
.h2 .c .logo{height:28px}.h2 .rule{display:none}.h2 .nav{justify-content:flex-start;overflow-x:auto;gap:22px;padding:14px 0 0;scrollbar-width:none;font-size:14px}}`,
  },
  {
    id: "pro-retail",
    name: "Pro Retail",
    refs: "MobileX (your reference 4): info bar with address, delivery and phone; menu centred in capitals; icon actions",
    why: "Reads like an established phone shop: both branch addresses and the phone number are visible before anyone scrolls, which builds trust for first-time buyers coming from Instagram.",
    html: `
<div class="util"><div class="w"><span>${ic("pin", 14)} UPSA, Accra · KNUST, Kumasi</span><span class="mid">${ic("truck", 15)} Free delivery in Accra on orders over GH₵5,000</span><span class="soc">${ic("call", 13)} ${PHONE}<i></i>${ic("instagram", 14)}${ic("facebook", 14)}${ic("x", 14)}</span></div></div>
<div class="main"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button><a href="#" class="brand">${LOGO}<small>Swap · Buy · Sell</small></a><nav class="nav">${["Home", "Shop", "Brands", "UK used", "Deals", "Swap &amp; Sell", "Contact"].map((l, i) => `<a href="#"${i === 0 ? ' class="on"' : ""}>${l}</a>`).join("")}</nav><div class="acts"><a href="#">${ic("search", 21, 1.8)}</a><a href="#" class="hide-s">${ic("user", 21, 1.8)}</a><a href="#" class="cart">${ic("cart", 21, 1.8)}${badge()}</a></div></div></div>`,
    css: `
.h3 .util{background:#0d1324;color:#d4d9e6;font-size:12.5px}
.h3 .util .w{display:flex;justify-content:space-between;align-items:center;min-height:40px;gap:12px}
.h3 .util span{display:inline-flex;gap:7px;align-items:center}.h3 .mid .ic{color:#07bff5}.h3 .soc{gap:12px!important}.h3 .soc i{width:1px;height:14px;background:#ffffff33}
.h3 .main{box-shadow:0 1px 0 #e7eaf1,0 8px 24px -20px #04192c55}
.h3 .main .w{display:grid;grid-template-columns:auto 1fr auto;align-items:center;height:84px;gap:28px}
.h3 .burger{display:none}.h3 .brand{display:grid;gap:2px}.h3 .brand small{font-size:10.5px;letter-spacing:.12em;color:#5f6880;padding-left:44px}
.h3 .nav{display:flex;justify-content:center;gap:30px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.h3 .nav a{position:relative;padding:8px 0}.h3 .nav a.on{color:#0e7fc0}.h3 .nav a.on::after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:2px;background:#0e7fc0}
.h3 .acts{display:flex;gap:18px}.h3 .acts a{position:relative}.h3 .n{position:absolute;right:-9px;top:-8px}
@container (max-width:900px){.h3 .nav{display:none}.h3 .main .w{grid-template-columns:auto 1fr auto}.h3 .burger{display:grid}}
@container (max-width:700px){.h3 .util .w{justify-content:center}.h3 .util span:not(.mid){display:none}.h3 .main .w{height:66px;gap:12px}.h3 .brand small,.h3 .hide-s{display:none}}`,
  },
  {
    id: "glass",
    name: "Glass Minimal",
    refs: "Apple Store / apple.com: one slim translucent bar, small centred menu, a quiet promo line underneath",
    why: "The lightest option. Most of your catalogue is Apple, and this borrows Apple's own restraint, so the big product photos in the hero take over the page. The promo line advertises the trade-in, your strongest differentiator.",
    html: `
<div class="bar"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 20)}</button>${LOGO}<nav class="nav">${["iPhone", "Samsung", "Mac &amp; Laptops", "iPad", "Watch", "Audio", "Gaming", "Accessories", "UK used", "Deals"].map((l) => `<a href="#">${l}</a>`).join("")}</nav><div class="acts"><a href="#">${ic("search", 17, 1.8)}</a><a href="#" class="hide-s">${ic("user", 17, 1.8)}</a><a href="#" class="cart">${ic("bag", 17, 1.8)}${badge()}</a></div></div></div>
<div class="ribbon">Get up to GH₵3,400 off a new phone when you trade in your iPhone 13. <a href="#">Get your estimate ›</a></div>`,
    css: `
.h4 .bar{background:#f5f5f7ee;backdrop-filter:saturate(1.8) blur(18px);border-bottom:1px solid #00000014}
.h4 .bar .w{display:flex;align-items:center;gap:28px;height:52px}
.h4 .logo{height:24px}.h4 .burger{display:none}
.h4 .nav{display:flex;flex:1;justify-content:center;gap:26px;font-size:12.5px;color:#1d1d1f;opacity:.86}.h4 .nav a{white-space:nowrap}.h4 .nav a:hover{opacity:1;color:#0e7fc0}
.h4 .acts{display:flex;gap:18px;color:#1d1d1f}.h4 .acts a{position:relative}.h4 .n{position:absolute;right:-8px;top:-6px;transform:scale(.85)}
.h4 .ribbon{background:#f5f5f7;text-align:center;font-size:13.5px;color:#1d1d1f;padding:12px 16px;line-height:1.4}.h4 .ribbon a{color:#0e7fc0}
@container (max-width:900px){.h4 .nav{display:none}.h4 .burger{display:grid}.h4 .bar .w{justify-content:space-between}}
@container (max-width:700px){.h4 .hide-s{display:none}.h4 .ribbon{font-size:12.5px}}`,
  },
  {
    id: "night",
    name: "Night Store",
    refs: "TechNova dark (your earlier reference 3) and gaming retailers: an all-dark header with a category picker inside the search",
    why: "Dramatic and techy: it matches your dark Black Friday flyers and the PS5 and MacBook Pro shots. The category dropdown in the search box helps people with 70+ products find things fast.",
    html: `
<div class="util"><div class="w"><span>${ic("truck", 14)} Free Accra delivery over GH₵5,000 · 7-day fault returns</span><span>${ic("call", 13)} ${PHONE} &nbsp; ${ic("pin", 14)} Track order</span></div></div>
<div class="main"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button>${LOGO_W}<div class="qs"><span class="sel">All categories ${ic("down", 14)}</span>${search("What are you looking for?")}<span class="go">${ic("search", 19)}</span></div><div class="acts"><a href="#">${ic("user", 24, 1.6)}<span>Account<small>Sign in</small></span></a><a href="#" class="cart">${ic("cart", 24, 1.6)}${badge()}<span>Cart<small>GH₵13,050</small></span></a></div></div></div>
<nav class="nav"><div class="w"><a href="#" class="all">${ic("grid", 17)} Browse categories</a><div class="links">${links()}</div><a href="#" class="deal">Black Friday deals</a></div></nav>`,
    css: `
.h5{background:#0a1226;color:#e8ecf6}
.h5 .util{border-bottom:1px solid #ffffff14;font-size:12px;color:#97a1bd}.h5 .util .w{display:flex;justify-content:space-between;min-height:34px;align-items:center}
.h5 .util span{display:inline-flex;gap:6px;align-items:center}
.h5 .main .w{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:32px;align-items:center;height:84px}.h5 .burger{display:none;color:#fff}
.h5 .qs{display:flex;height:48px;border-radius:12px;background:#141d36;border:1px solid #26324f;overflow:hidden;max-width:680px;width:100%;justify-self:center}
.h5 .sel{display:inline-flex;gap:6px;align-items:center;padding:0 14px;font-size:13px;border-right:1px solid #26324f;white-space:nowrap;color:#c9d2ea}
.h5 .q{flex:1;display:flex;align-items:center;gap:10px;padding:0 14px;color:#7f8aa8;font-size:14px}.h5 .q .ic{display:none}
.h5 .go{width:56px;display:grid;place-items:center;background:#07bff5;color:#04192c}
.h5 .acts{display:flex;gap:24px}.h5 .acts a{display:flex;gap:9px;align-items:center;font-size:14px;font-weight:600;position:relative}
.h5 .acts small{display:block;font-weight:400;font-size:11px;color:#97a1bd}.h5 .n{position:absolute;left:15px;top:-7px;background:#07bff5;color:#04192c}
.h5 .nav{background:#0f1a35}.h5 .nav .w{display:flex;align-items:center;gap:24px;height:50px;font-size:14px}
.h5 .all{display:inline-flex;gap:8px;align-items:center;background:#07bff5;color:#04192c;font-weight:700;padding:8px 14px;border-radius:8px;white-space:nowrap}
.h5 .links{display:flex;gap:22px;flex:1;overflow:hidden;color:#c9d2ea}.h5 .links a{white-space:nowrap}.h5 .links a:hover{color:#fff}
.h5 .deal{font-weight:700;color:#0a1226;background:linear-gradient(90deg,#ffd34d,#ffb020);padding:6px 12px;border-radius:999px;white-space:nowrap}
@container (max-width:760px){.h5 .util{display:none}.h5 .main .w{grid-template-columns:auto 1fr auto;height:auto;padding-block:12px;gap:12px}.h5 .burger{display:grid}
.h5 .qs{grid-column:1/-1;grid-row:2;max-width:none;height:44px}.h5 .sel{display:none}.h5 .acts span{display:none}.h5 .acts{gap:16px}
.h5 .nav .w{gap:14px;height:46px}.h5 .all{font-size:13px;padding:7px 10px}.h5 .deal{display:none}.h5 .links{overflow-x:auto;scrollbar-width:none}}`,
  },
  {
    id: "marketplace",
    name: "Marketplace",
    refs: "Jumia and Amazon: branch picker, search with a department select, 'Hello, sign in' and a cart that shows the total",
    why: "Familiar to Ghanaian online shoppers from Jumia. Choosing a branch up front (Accra or Kumasi) sets pickup and delivery expectations, and the cart total in the header reassures people paying with MoMo.",
    html: `
<div class="util"><div class="w"><span>Shop from: <b>Accra · UPSA ${ic("down", 13)}</b> <a href="#">Kumasi · KNUST</a></span><span class="r"><a href="#">Sell or swap your phone</a><a href="#">Track order</a><a href="#">Help</a></span></div></div>
<div class="main"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button>${LOGO}<a href="#" class="loc">${ic("pin", 18)}<span><small>Deliver to</small>Accra ${ic("down", 12)}</span></a><div class="qs"><span class="sel">All ${ic("down", 12)}</span>${search("Search iPhone, Galaxy, MacBook…")}<span class="go">${ic("search", 20)}</span></div><a href="#" class="acc"><small>Hello, sign in</small>Account &amp; orders ${ic("down", 12)}</a><a href="#" class="cart">${ic("cart", 28, 1.6)}${badge(3)}<span><small>Cart</small>GH₵13,050</span></a></div></div>
<nav class="nav"><div class="w"><a href="#" class="all">${ic("menu", 18)} All</a>${["Today's deals", "New arrivals", "UK used", "iPhone 18 Pro Max", "Galaxy Z Fold7", "MacBook", "PS5", "Accessories"].map((l) => `<a href="#">${l}</a>`).join("")}<span class="pay">${ic("wallet", 16)} Pay with MoMo</span></div></nav>`,
    css: `
.h6 .util{background:#f2f4f7;font-size:12.5px;color:#4b5468}.h6 .util .w{display:flex;justify-content:space-between;align-items:center;min-height:34px;gap:10px}
.h6 .util b{color:#0d1324;display:inline-flex;align-items:center;gap:3px}.h6 .util span>a{margin-left:12px;color:#0e7fc0}.h6 .util .r{display:flex;gap:18px}
.h6 .main .w{display:flex;align-items:center;gap:20px;height:78px}.h6 .burger{display:none}
.h6 .loc{display:flex;gap:6px;align-items:center;font-size:14px;font-weight:700;white-space:nowrap}.h6 .loc small,.h6 .acc small,.h6 .cart small{display:block;font-size:11px;font-weight:400;color:#5f6880}
.h6 .qs{flex:1;display:flex;height:46px;border:2px solid #0e7fc0;border-radius:10px;overflow:hidden}
.h6 .sel{display:inline-flex;gap:4px;align-items:center;padding:0 12px;background:#eef3f8;font-size:13px;border-right:1px solid #d8e0ea}
.h6 .q{flex:1;display:flex;align-items:center;padding:0 12px;color:#6b7387;font-size:14px}.h6 .q .ic{display:none}
.h6 .go{width:54px;display:grid;place-items:center;background:#0e7fc0;color:#fff}
.h6 .acc{font-size:14px;font-weight:700;white-space:nowrap;display:block}.h6 .acc .ic{vertical-align:-2px}
.h6 .cart{display:flex;gap:8px;align-items:center;font-weight:800;font-size:14px;position:relative;white-space:nowrap}.h6 .n{position:absolute;left:17px;top:-6px}
.h6 .nav{background:#0e7fc0;color:#fff}.h6 .nav .w{display:flex;align-items:center;gap:22px;height:44px;font-size:13.5px;overflow:hidden}
.h6 .nav a{white-space:nowrap}.h6 .all{display:inline-flex;gap:6px;align-items:center;font-weight:700}
.h6 .pay{margin-left:auto;display:inline-flex;gap:6px;align-items:center;background:#ffcc00;color:#13233f;font-weight:700;font-size:12.5px;padding:4px 10px;border-radius:6px;white-space:nowrap}
@container (max-width:900px){.h6 .loc,.h6 .acc{display:none}}
@container (max-width:700px){.h6 .util .r{display:none}.h6 .main .w{flex-wrap:wrap;height:auto;padding-block:12px;gap:12px}.h6 .burger{display:grid}
.h6 .qs{order:5;flex-basis:100%;height:44px}.h6 .sel{display:none}.h6 .cart{margin-left:auto}.h6 .cart span{display:none}
.h6 .nav .w{overflow-x:auto;scrollbar-width:none;gap:18px}.h6 .pay{display:none}}`,
  },
  {
    id: "ticker",
    name: "Deal Ticker",
    refs: "Your Instagram price flyers + sneaker/phone drop sites: a moving price ticker above the header and a WhatsApp order button",
    why: "Turns the header into a live price board, the way your flyers sell. Most of your sales start on Instagram and WhatsApp, so 'Chat to order' sits right next to the cart.",
    html: `
<div class="tick" aria-label="Today's prices"><div class="track">${[["iPhone 18 Pro Max", "GH₵17,999", "GH₵19,500"], ["Galaxy Z Fold7", "GH₵13,999", "GH₵16,500"], ["MacBook Pro M6", "GH₵25,499", ""], ["PS5 Slim", "GH₵8,000", ""], ["Apple Watch Ultra 4", "GH₵9,000", "GH₵9,800"], ["Dell XPS 13", "GH₵10,500", "GH₵12,500"]].map(([n, p, w]) => `<span>${n} <b>${p}</b>${w ? ` <s>${w}</s>` : ""}</span>`).join("").repeat(2)}</div></div>
<div class="main"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button>${LOGO}${search()}<a href="#" class="wa">${ic("chat", 18)}<span>Chat to order<small>${PHONE}</small></span></a><div class="acts"><a href="#" class="hide-s">${ic("user", 23, 1.6)}</a><a href="#" class="hide-s">${ic("heart", 23, 1.6)}</a><a href="#" class="cart">${ic("cart", 23, 1.6)}${badge()}</a></div></div></div>
<nav class="nav"><div class="w">${links(NAV, "t")}<a href="#" class="deal">${ic("tag", 15)} All deals</a></div></nav>`,
    css: `
.h7 .tick{background:linear-gradient(90deg,#640368,#4a2a88 55%,#0e7fc0);color:#fff;overflow:hidden;font-size:13px;height:38px;display:flex;align-items:center}
.h7 .track{display:flex;gap:42px;white-space:nowrap;padding-left:24px;animation:tick 40s linear infinite}
.h7 .track span{flex:none;display:inline-flex;gap:8px;align-items:center}.h7 .track span::before{content:"";width:6px;height:6px;border-radius:50%;background:#07bff5}
.h7 .track b{font-weight:800}.h7 .track s{opacity:.6;font-size:12px}
@keyframes tick{to{transform:translateX(-50%)}}@media (prefers-reduced-motion:reduce){.h7 .track{animation:none}}
.h7 .main .w{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:24px;align-items:center;height:80px}.h7 .burger{display:none}
.h7 .q{display:flex;align-items:center;gap:10px;height:46px;border-radius:999px;background:#f2f4f7;padding:0 18px;color:#6b7387;font-size:14px;max-width:560px;width:100%;justify-self:center}
.h7 .wa{display:flex;gap:10px;align-items:center;background:#25d366;color:#05301a;font-weight:700;font-size:13.5px;padding:8px 16px 8px 12px;border-radius:999px;white-space:nowrap}
.h7 .wa small{display:block;font-weight:500;font-size:11px}
.h7 .acts{display:flex;gap:18px}.h7 .acts a{position:relative}.h7 .n{position:absolute;right:-8px;top:-7px}
.h7 .nav{border-block:1px solid #e7eaf1}.h7 .nav .w{display:flex;gap:26px;align-items:center;height:50px;font-size:14px;font-weight:500;overflow:hidden}
.h7 .nav a{white-space:nowrap}.h7 .nav a.on{color:#640368;font-weight:700}.h7 .deal{margin-left:auto;display:inline-flex;gap:6px;align-items:center;color:#640368;font-weight:700}
@container (max-width:760px){.h7 .main .w{grid-template-columns:auto 1fr auto auto;height:auto;padding-block:12px;gap:12px}.h7 .burger{display:grid}
.h7 .q{grid-column:1/-1;grid-row:2;max-width:none;height:42px}.h7 .wa span,.h7 .hide-s{display:none}.h7 .wa{padding:9px;border-radius:50%}
.h7 .nav .w{overflow-x:auto;scrollbar-width:none;gap:18px}.h7 .deal{display:none}}`,
  },
  {
    id: "flyer",
    name: "Flyer Sky",
    refs: "Your own Instagram flyers: sky-blue ground, black logo, heavy capitals, a 'Mega Sales' sticker",
    why: "The most 'you' option: anyone who has seen your Instagram recognises the site instantly. The sky blue also flows straight into the light-blue hero you just approved.",
    html: `
<div class="strip"><b>MEGA SALES</b><span>Real price drops on phones, laptops &amp; audio · 1-year warranty on new devices</span><a href="#">Shop deals ›</a></div>
<div class="main"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button>${LOGO}${search("Search the shop")}<div class="acts"><a href="#" class="hide-s">${ic("user", 23, 1.8)}</a><a href="#" class="hide-s">${ic("heart", 23, 1.8)}</a><a href="#" class="cart">${ic("cart", 23, 1.8)}${badge()}</a></div><span class="sticker">Mega<br>Sales</span></div>
<nav class="nav"><div class="w">${["IPHONE", "SAMSUNG", "MACBOOK", "LAPTOPS", "IPAD", "WATCH", "AUDIO", "GAMING", "UK USED", "SWAP &amp; SELL"].map((l, i) => `<a href="#"${i === 0 ? ' class="on"' : ""}>${l}</a>`).join("")}</div></nav></div>`,
    css: `
.h8 .strip{background:#0d1324;color:#fff;font-size:12.5px;display:flex;justify-content:center;align-items:center;gap:14px;min-height:36px;padding:0 16px;flex-wrap:wrap}
.h8 .strip b{background:#fff;color:#0d1324;font-weight:900;letter-spacing:.04em;padding:2px 8px;border-radius:4px}.h8 .strip a{color:#7fd8ff;font-weight:700}
.h8 .main{background:linear-gradient(180deg,#c6e5f8,#b4dcf5);position:relative;z-index:2}
.h8 .main>.w{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:30px;align-items:center;padding-top:20px}
.h8 .logo{height:38px}.h8 .burger{display:none}
.h8 .q{display:flex;align-items:center;gap:10px;height:46px;border-radius:999px;background:#fff;padding:0 18px;color:#5f6880;font-size:14px;max-width:560px;width:100%;justify-self:center;box-shadow:0 8px 20px -14px #04192c88}
.h8 .acts{display:flex;gap:18px;color:#0d1324}.h8 .acts a{position:relative}.h8 .n{position:absolute;right:-8px;top:-7px;background:#0d1324}
.h8 .sticker{position:absolute;z-index:5;right:max(24px,calc(50% - 600px));bottom:-58px;width:74px;height:74px;border-radius:50%;background:#e5484d;color:#fff;display:grid;place-content:center;text-align:center;font-weight:900;font-size:13px;line-height:1.05;letter-spacing:.02em;rotate:-12deg;box-shadow:0 10px 20px -10px #000a}
.h8 .nav{padding:20px 0 16px;font-size:14px;font-weight:900;letter-spacing:.05em;color:#0d1324}
.h8 .nav .w{display:flex;gap:30px;overflow:hidden}.h8 .nav a{white-space:nowrap;opacity:.78}.h8 .nav a.on,.h8 .nav a:hover{opacity:1;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:8px}
@container (max-width:760px){.h8 .strip span{display:none}.h8 .main>.w{grid-template-columns:auto 1fr auto;padding-top:12px;gap:12px}.h8 .burger{display:grid}
.h8 .logo{height:28px}.h8 .q{grid-column:1/-1;grid-row:2;max-width:none;height:42px}.h8 .hide-s{display:none}.h8 .sticker{display:none}
.h8 .nav{font-size:13px;padding:14px 0 12px}.h8 .nav .w{overflow-x:auto;scrollbar-width:none;gap:20px}}`,
  },
  {
    id: "rail",
    name: "Category Rail",
    refs: "TechVerse (your reference 2) and Back Market: a row of product-photo category chips right under the search",
    why: "Shoppers recognise products faster than words. A row of real product photos (iPhone, Galaxy, MacBook, PS5…) is one tap from anywhere, and it scrolls neatly on a phone.",
    html: `
<div class="util">${ic("shield", 14)} Every device tested · 12-month warranty on new · <a href="#">How we test ›</a></div>
<div class="main"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button>${LOGO}${search("Search 70+ phones, laptops &amp; accessories")}<div class="acts"><a href="#" class="hide-s">${ic("pin", 20)}<span>Track</span></a><a href="#" class="hide-s">${ic("user", 20)}<span>Account</span></a><a href="#" class="cart">${ic("cart", 20)}${badge()}<span>Cart</span></a></div></div></div>
<div class="rail"><div class="w">${[["iPhone", "iphone-18-pro-max"], ["Samsung", "galaxy-s26-ultra-black"], ["MacBook", "macbook-pro-m5-m6"], ["Laptops", "dell-xps-13"], ["iPad", "ipad-air-13-blue"], ["Watch", "apple-watch-ultra-4"], ["Audio", "airpods-pro-3"], ["Gaming", "ps5-slim-disc"], ["Chargers", "apple-20w-adapter"], ["UK used", "iphone-15-pro-natural"]].map(([l, f], i) => `<a href="#"${i === 0 ? ' class="on"' : ""}><img src="img/${f}.png" alt="">${l}</a>`).join("")}</div></div>`,
    css: `
.h9 .util{background:#e7f5fc;color:#0b5f91;font-size:12.5px;text-align:center;padding:8px 16px}.h9 .util .ic{vertical-align:-2px}.h9 .util a{font-weight:700}
.h9 .main .w{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:30px;align-items:center;height:78px}.h9 .burger{display:none}
.h9 .q{display:flex;align-items:center;gap:10px;height:48px;border-radius:14px;background:#f2f4f7;padding:0 18px;color:#6b7387;font-size:14px;max-width:640px;width:100%;justify-self:center}
.h9 .acts{display:flex;gap:22px}.h9 .acts a{display:grid;justify-items:center;gap:2px;font-size:11px;color:#5f6880;position:relative}.h9 .acts .ic{color:#0d1324}
.h9 .n{position:absolute;right:-4px;top:-6px}
.h9 .rail{border-bottom:1px solid #e7eaf1}.h9 .rail .w{display:flex;gap:10px;padding-block:4px 14px;overflow-x:auto;scrollbar-width:none}
.h9 .rail a{flex:none;display:flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border-radius:999px;border:1px solid #e2e7ef;font-size:13.5px;font-weight:600;white-space:nowrap;background:#fff}
.h9 .rail img{width:34px;height:34px;border-radius:50%;background:linear-gradient(180deg,#eef7fe,#d6ebf9);object-fit:contain;padding:3px}
.h9 .rail a.on{border-color:#0e7fc0;background:#0e7fc0;color:#fff}.h9 .rail a:hover{border-color:#0e7fc0}
@container (max-width:760px){.h9 .main .w{grid-template-columns:auto 1fr auto;height:auto;padding-block:12px;gap:12px}.h9 .burger{display:grid}
.h9 .q{grid-column:1/-1;grid-row:2;height:44px;max-width:none}.h9 .hide-s{display:none}.h9 .acts span{display:none}}`,
  },
  {
    id: "branch",
    name: "Branch Desk",
    refs: "Local electronics shops with walk-in stores (iStore Ghana, Telefonika): branches and opening hours first, plus a strong trade-in button",
    why: "Your two shops are a real advantage over online-only sellers. This header says 'come and see us' at UPSA and KNUST, shows your hours and Instagram following, and makes 'Swap your phone' the main action.",
    html: `
<div class="util"><div class="w"><div class="br"><span class="pill"><i></i>Accra · Opposite Sel Filling Station, UPSA</span><span class="pill"><i></i>Kumasi · Ayeduase Gate, KNUST</span></div><span class="hrs">${ic("clock", 14)} Mon – Sat · 9am – 7pm &nbsp; ${ic("instagram", 14)} 19.6K on Instagram</span></div></div>
<div class="main"><div class="w"><button class="burger" aria-label="Menu">${ic("menu", 22)}</button>${LOGO}${search("Search phones, laptops, accessories…")}<a href="#" class="swap">${ic("swap", 17)}<span>Swap your phone</span></a><div class="acts"><a href="#" class="hide-s">${ic("chat", 22, 1.7)}</a><a href="#" class="hide-s">${ic("user", 22, 1.7)}</a><a href="#" class="cart">${ic("cart", 22, 1.7)}${badge()}</a></div></div></div>
<nav class="nav"><div class="w">${[["phone", "iPhone"], ["phone", "Samsung"], ["laptop", "Laptops"], ["tablet", "iPads"], ["watch", "Watches"], ["headphones", "Audio"], ["gamepad", "Gaming"], ["plug", "Accessories"], ["battery", "UK used"]].map(([i, l]) => `<a href="#">${ic(i, 17)} ${l}</a>`).join("")}<a href="#" class="deal">${ic("tag", 16)} Deals</a></div></nav>`,
    css: `
.h10 .util{background:#04192c;color:#c9d2ea;font-size:12px}.h10 .util .w{display:flex;justify-content:space-between;align-items:center;min-height:40px;gap:12px}
.h10 .br{display:flex;gap:8px}.h10 .pill{display:inline-flex;gap:7px;align-items:center;background:#ffffff12;border-radius:999px;padding:4px 10px;white-space:nowrap}
.h10 .pill i{width:7px;height:7px;border-radius:50%;background:#3ddc84;box-shadow:0 0 0 3px #3ddc8433}
.h10 .hrs{display:inline-flex;gap:6px;align-items:center;white-space:nowrap}
.h10 .main .w{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:22px;align-items:center;height:80px}.h10 .burger{display:none}
.h10 .q{display:flex;align-items:center;gap:10px;height:46px;border-radius:999px;border:1.5px solid #e2e7ef;padding:0 18px;color:#6b7387;font-size:14px;max-width:560px;width:100%;justify-self:center}
.h10 .swap{display:inline-flex;gap:8px;align-items:center;border:1.5px solid #0e7fc0;color:#0e7fc0;font-weight:700;font-size:14px;padding:10px 16px;border-radius:999px;white-space:nowrap}
.h10 .swap:hover{background:#0e7fc0;color:#fff}
.h10 .acts{display:flex;gap:18px}.h10 .acts a{position:relative}.h10 .n{position:absolute;right:-8px;top:-7px}
.h10 .nav{background:#f6f8fb;border-block:1px solid #e7eaf1}.h10 .nav .w{display:flex;gap:24px;align-items:center;height:48px;font-size:13.5px;font-weight:600;overflow:hidden}
.h10 .nav a{display:inline-flex;gap:6px;align-items:center;white-space:nowrap}.h10 .nav .ic{color:#0e7fc0}.h10 .deal{margin-left:auto;color:#e5484d}.h10 .deal .ic{color:#e5484d}
@container (max-width:900px){.h10 .pill:last-child,.h10 .hrs{display:none}}
@container (max-width:760px){.h10 .util .w{justify-content:center}.h10 .main .w{grid-template-columns:auto 1fr auto auto;height:auto;padding-block:12px;gap:10px}.h10 .burger{display:grid}
.h10 .q{grid-column:1/-1;grid-row:2;max-width:none;height:42px}.h10 .swap span,.h10 .hide-s{display:none}.h10 .swap{padding:9px}
.h10 .nav .w{overflow-x:auto;scrollbar-width:none;gap:18px}.h10 .deal{margin-left:0}}`,
  },
];

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure header designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* VOICE: a design review board, plain and practical; the headers are the work.
   IDEA: a store-fixture catalogue: each option mounted at shop width and in a phone, like samples on a board.
   PICTURE: the live header itself, real logo, links and products, with the top of the real hero under it.
   COLOUR and TYPE: neutral board in DM Sans (the site's font); the designs carry techassure ocean, plum and flyer sky.
   LAYOUT: sticky picker, one-line brief, desktop sample, then phone sample beside the notes. */
:root{color-scheme:light dark;--bg:light-dark(#eef1f5,#0f1218);--card:light-dark(#fff,#181c24);--fg:light-dark(#12141c,#eceef4);--mute:light-dark(#5d6475,#9aa2b6);--line:light-dark(#dfe2ea,#2a2f3b);--acc:light-dark(#0e7fc0,#4fc3f0)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 "DM Sans",system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.pick{position:sticky;top:0;z-index:20;background:var(--card);border-bottom:1px solid var(--line)}
.pick .in{display:flex;gap:14px;align-items:center;padding:10px max(16px,3vw);overflow-x:auto;scrollbar-width:thin}
.pick strong{flex:none;white-space:nowrap;font-size:14px}.pick strong span{color:var(--mute);font-weight:500}
.pick a{flex:none;display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:13px;color:var(--fg);text-decoration:none;white-space:nowrap}
.pick a b{color:var(--mute);font-variant-numeric:tabular-nums}.pick a[aria-current=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}.pick a[aria-current=true] b{color:inherit;opacity:.7}
.pick a:focus-visible,.nb:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.brief{max-width:1320px;margin:0 auto;padding:22px max(16px,3vw) 14px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:start}
.brief .no{font-size:42px;line-height:1;font-weight:800;color:var(--acc)}
.brief h1{font-size:28px;line-height:1.1;margin:0}.brief p{margin:6px 0 0;color:var(--mute);max-width:78ch}.brief .refs{color:var(--fg);font-size:14px}.brief .refs span{color:var(--mute)}
.navb{display:flex;gap:6px}.nb{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:9px 12px;font-size:13px;min-height:40px}
.label{max-width:1320px;margin:0 auto;padding:6px max(16px,3vw);font-size:13px;color:var(--mute);font-weight:600}
.stagebox{max-width:1320px;margin:0 auto 10px;padding:0 max(16px,3vw)}
.frame{container-type:inline-size;background:#fff;color:#0d1324;border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -30px #0008}
.row2{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:400px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:390px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{border-radius:0;box-shadow:none;height:640px;overflow:hidden}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}
.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes li b{color:var(--fg)}
.design[hidden]{display:none}
/* shared header primitives (inside each frame) */
.frame a{color:inherit;text-decoration:none;flex-shrink:0}.frame .w{max-width:1240px;margin:0 auto;padding:0 24px}
.frame .logo{height:34px;width:auto;display:block}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .burger{place-items:center;width:40px;height:40px;border-radius:10px;color:inherit}
.frame .n{display:grid;place-items:center;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#0e7fc0;color:#fff;font-size:10px;font-weight:700;font-style:normal}
.frame .hint{color:#0d1324;position:relative;height:190px;overflow:hidden;background:radial-gradient(60% 90% at 78% 45%,#fffd,#fff0 60%),linear-gradient(115deg,#f1f8fe,#e0effb 45%,#cbe4f7);padding:32px max(24px,calc(50% - 596px));display:grid;align-content:start;gap:4px}
.frame .hint span{color:#0e7fc0;font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.frame .hint strong{font-size:clamp(26px,5cqi,48px);line-height:1.04;font-weight:800}.frame .hint em{font-style:normal;font-size:clamp(26px,5cqi,48px);line-height:1.04;font-weight:800;color:#0e7fc0}
.frame .hint img{position:absolute;right:max(24px,calc(50% - 560px));top:18px;width:min(34cqi,260px)}
@container (max-width:700px){.frame .w{padding:0 14px}.frame .logo{height:28px}.frame .hint{height:300px;padding:24px 16px}.frame .hint img{position:static;width:180px;justify-self:center;margin-top:8px}}
${DESIGNS.map((d) => d.css).join("\n")}
@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick" aria-label="Choose a header design"><div class="in"><strong>techassure <span>· top bar &amp; header</span></strong>${DESIGNS.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${DESIGNS.map(
  (d, i) => `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop</p>
  <div class="stagebox"><div class="frame h${i + 1}">${d.html}${hint}</div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone</p><div class="phone"><div class="frame h${i + 1}">${d.html}${hint}</div></div></div>
  <div class="notes"><h2>Kept in every design</h2><ul><li><b>Search</b> goes to the shop with results</li><li><b>Account, wishlist and cart</b> keep their pop-ups</li><li><b>All categories</b> menu or a phone menu (☰)</li><li><b>Deals</b> opens the new On sale filter</li><li>Phone: logo, cart and a full-width search come first</li></ul></div></div>
</section>`,
).join("\n")}
<script>
{
  const ids = ${JSON.stringify(DESIGNS.map((d) => d.id))};
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick a").forEach((a) => {
      const on = a.dataset.id === id;
      a.setAttribute("aria-current", String(on));
      if (on) a.scrollIntoView({ block: "nearest", inline: "center" });
    });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => {
    const cur = Math.max(0, ids.indexOf(location.hash.slice(1)));
    location.hash = ids[(cur + d + ids.length) % ids.length];
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (b) step(Number(b.dataset.step));
    if (e.target.closest(".frame a, .frame button")) e.preventDefault();
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea")) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  show(location.hash.slice(1), false);
}
</script>
</body>
</html>
`;

writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${DESIGNS.length} designs, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
