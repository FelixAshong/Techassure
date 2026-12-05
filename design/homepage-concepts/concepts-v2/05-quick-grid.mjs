import { P, STORE, img } from "../data.mjs";
import { ic, pct, payCss, payMarks } from "../ui.mjs";

const tiles = [
  ["iPhone", P.ip17, 14], ["Samsung", P.s25u, 6], ["MacBook", P.mba, 4], ["Laptops", P.xps, 3], ["iPads", P.ipad, 5],
  ["AirPods", P.app3, 3], ["Headphones", P.apmax, 1], ["Chargers", P.adapter, 2], ["UK used", P.ip15p, 9],
];
const promos = [
  ["Big saving", "Galaxy S25 FE. Love the price.", "From GH₵7,600", P.s25fe, "#F3ECE1", true],
  ["Real price drop", "AirPods Pro 3. Quieter world.", "From GH₵3,600", P.app3, "#F4E3E6", false],
  ["New colours", "iPhone 17. Five bold colours.", "From GH₵15,500", P.ip17lav, "#E3EAF0", true],
  ["Tested UK used", "iPhone 15 Pro. Like new for less.", "From GH₵8,800", P.ip15p, "#ECEEF3", false],
  ["Sound", "AirPods Max. Over-ear, all day.", "From GH₵7,500", P.apmax, "#E6ECF3", true],
  ["Newly added", "MacBook Pro 14. Pro power.", "From GH₵29,000", P.mbp, "#ECE8F4", false],
];
const card = (p) => `
<article class="pc">${p.was ? `<span class="off">-${pct(p)}%</span>` : ""}<div class="pc__img"><img src="${img(p.img)}" alt="${p.name}"></div>
<p class="b">${p.cond === "UK used" ? "UK used · " + p.grade : "Brand new"}</p><h3>${p.name}</h3><div class="pr"><b>GH₵${p.price}</b>${p.was ? `<s>GH₵${p.was}</s>` : ""}</div></article>`;

export default {
  id: "quick",
  name: "Quick Grid",
  refs: ["Reference 5 (QuickStore): dark slim header, soft grey hero, top category tiles with item counts, 3×2 pastel promo tiles, trending products with tabs"],
  why: "Calm, airy and very easy to scan. Every product sits on a soft pastel tile with one line and one price, like the Apple-reseller sites shoppers trust. The quietest of the six designs, and the fastest to load.",
  css: `
.d5{--bg:#FFFFFF;--soft:#F2F3F5;--ink:#1C1D21;--mute:#6B6E78;--line:#E8E9ED;--dark:#1E1F24;--blue:#1767C9;--yel:#FFC83D;background:var(--bg);color:var(--ink);font-family:"Jost",system-ui,sans-serif}
.d5 .wrap{max-width:1180px;margin:0 auto;padding-inline:max(20px,env(safe-area-inset-left,0px))}
.d5 .ic{flex:none}
.d5 .bar{background:#111214;color:#C8CAD0;font-size:12px}
.d5 .bar .wrap{display:flex;justify-content:space-between;gap:12px;height:34px;align-items:center;flex-wrap:wrap}
.d5 .bar span{display:inline-flex;gap:14px}
.d5 header{background:var(--dark);color:#fff}
.d5 header .wrap{display:flex;align-items:center;gap:34px;height:66px}
.d5 header img{height:28px}
.d5 header nav{display:flex;gap:26px;font-size:15px;flex:1}
.d5 header nav a{color:#fff;text-decoration:none;display:inline-flex;gap:4px;align-items:center}
.d5 .search{display:flex;align-items:center;background:#fff;color:var(--mute);border-radius:999px;padding:9px 14px;width:280px;font-size:13px;justify-content:space-between}
.d5 .hero{background:#E9EBEE}
.d5 .hero .wrap{display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:400px;position:relative}
.d5 .hero h1{font-size:clamp(36px,4.6vw,56px);font-weight:600;letter-spacing:-.01em}
.d5 .hero .t{font-size:22px;margin:10px 0 4px}
.d5 .hero .p{font-size:22px;font-weight:600}
.d5 .hero small{display:block;color:var(--mute);margin:14px 0 24px;font-size:13px}
.d5 .cta{display:flex;gap:18px;align-items:center}
.d5 .btn{background:var(--blue);color:#fff;padding:12px 22px;border-radius:8px;font-weight:500;text-decoration:none;font-size:15px}
.d5 .lnk{color:var(--ink);font-weight:500;text-decoration:underline;text-underline-offset:5px;font-size:15px}
.d5 .hero .art{position:relative;height:400px}
.d5 .hero .art img{position:absolute;bottom:0;filter:drop-shadow(0 24px 26px rgba(0,0,0,.18))}
.d5 .hero .art .a{width:46%;left:30%;bottom:6%}
.d5 .hero .art .b{width:30%;left:12%;bottom:10%;opacity:.95}
.d5 .dots{position:absolute;left:50%;bottom:18px;display:flex;gap:6px}
.d5 .dots i{width:8px;height:8px;border-radius:50%;background:#B9BCC4}
.d5 .dots i:first-child{background:var(--blue)}
.d5 .sec{margin-top:56px}
.d5 h2{font-size:22px;font-weight:600;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:24px}
.d5 .tiles{display:grid;grid-template-columns:repeat(9,1fr);gap:14px;text-align:center}
.d5 .tiles a{color:var(--ink);text-decoration:none;font-size:14px}
.d5 .tiles span{display:grid;place-items:center;aspect-ratio:1;background:var(--soft);border-radius:6px;margin-bottom:8px}
.d5 .tiles img{width:62%}
.d5 .tiles small{display:block;color:var(--mute);font-size:12px}
.d5 .promos{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.d5 .pt{position:relative;border-radius:6px;padding:26px;min-height:210px;overflow:hidden;display:grid;align-content:start;gap:6px}
.d5 .pt em{font-style:normal;font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;background:#fff;justify-self:start;padding:3px 8px;border-radius:4px}
.d5 .pt h3{font-size:22px;font-weight:600;line-height:1.15;max-width:11ch}
.d5 .pt p{font-size:13px;color:var(--mute);margin-bottom:10px}
.d5 .pt .btn{justify-self:start;padding:8px 16px;font-size:13px}
.d5 .pt .lnk{justify-self:start;font-size:13px}
.d5 .pt img{position:absolute;right:-2%;bottom:-6%;width:46%;filter:drop-shadow(0 16px 18px rgba(0,0,0,.18))}
.d5 .tabs{display:flex;gap:28px;align-items:center;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:24px}
.d5 .tabs h2{border:0;margin:0;padding:0;margin-right:auto}
.d5 .tabs a{color:var(--mute);text-decoration:none;font-size:14px;font-weight:500}
.d5 .tabs a.on{color:var(--blue);box-shadow:0 15px 0 -13px var(--blue)}
.d5 .tabs .nav{display:flex;gap:8px;margin-left:16px}
.d5 .tabs .nav i{width:32px;height:32px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center}
.d5 .grid{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}
.d5 .pc{position:relative;display:grid;gap:4px}
.d5 .pc__img{background:var(--soft);border-radius:6px;aspect-ratio:1;display:grid;place-items:center;margin-bottom:8px}
.d5 .pc__img img{width:66%}
.d5 .off{position:absolute;left:8px;top:8px;background:#E5484D;color:#fff;font-size:11px;font-weight:600;padding:2px 6px;border-radius:3px}
.d5 .pc .b{font-size:12px;color:var(--mute)}
.d5 .pc h3{font-size:15px;font-weight:500}
.d5 .pc .pr b{font-weight:600}
.d5 .pc .pr s{color:var(--mute);font-size:13px;margin-left:6px}
.d5 .strip{margin-top:56px;background:var(--soft)}
.d5 .strip .wrap{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding-block:28px}
.d5 .strip div{display:flex;gap:12px;align-items:center;font-size:14px}
.d5 .strip .ic{color:var(--blue)}
.d5 .strip b{display:block}
.d5 .strip span{color:var(--mute);font-size:13px}
.d5 footer{background:var(--dark);color:#C8CAD0}
.d5 footer .wrap{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:24px;padding-block:40px}
.d5 footer img{height:28px;margin-bottom:12px}
.d5 footer h4{color:#fff;font-weight:500;margin-bottom:12px}
.d5 footer a,.d5 footer p{display:block;color:#A6A9B2;font-size:14px;text-decoration:none;margin-bottom:8px}
.d5 footer .pms{display:flex;flex-wrap:wrap;gap:6px}
.d5 .legal{border-top:1px solid #33353C;text-align:center;font-size:13px;padding:16px;color:#8D909A}
${payCss(".d5")}
@media (max-width:980px){.d5 header nav,.d5 .search{display:none}.d5 .hero .wrap{grid-template-columns:1fr;padding-block:32px 0}.d5 .hero .art{height:280px}.d5 .tiles{grid-template-columns:repeat(3,1fr)}.d5 .promos{grid-template-columns:1fr}.d5 .grid{grid-template-columns:1fr 1fr}.d5 .tabs{flex-wrap:wrap;gap:14px}.d5 .strip .wrap,.d5 footer .wrap{grid-template-columns:1fr 1fr}}
`,
  html: `
<div class="bar"><div class="wrap"><span><span>English</span><span>GH₵ Cedi</span><span>We swap, buy &amp; sell</span></span><span><span>My Account</span><span>Track Order</span><span>${ic("cart", 14)} Item (2)</span></span></div></div>
<header><div class="wrap">
  <img src="${img("logo-white-ink.png")}" alt="techassure">
  <nav><a href="#">Home</a><a href="#">Phones ${ic("down", 14)}</a><a href="#">Laptops ${ic("down", 14)}</a><a href="#">Audio</a><a href="#">Swap</a></nav>
  <div class="search">Search product here… ${ic("search", 16)}</div>
</div></header>
<section class="hero"><div class="wrap">
  <div><h1>Galaxy S25 Ultra.</h1><p class="t">Galaxy AI and a 200MP camera.</p><p class="p">GH₵16,500</p><small>Brand new · 12GB / 256GB · 12-month warranty · or swap your old phone towards it</small>
    <div class="cta"><a class="btn" href="#">Buy Now</a><a class="lnk" href="#">Learn More</a></div></div>
  <div class="art"><img class="b" src="${img(P.s25.img)}" alt=""><img class="a" src="${img(P.s25u.img)}" alt="Galaxy S25 Ultra"></div>
  <div class="dots"><i></i><i></i></div>
</div></section>
<main class="wrap">
  <section class="sec"><h2>Our Top Categories</h2>
    <div class="tiles">${tiles.map(([n, p, c]) => `<a href="#"><span><img src="${img(p.img)}" alt=""></span>${n}<small>${c} item${c > 1 ? "s" : ""}</small></a>`).join("")}</div>
  </section>
  <section class="sec"><div class="promos">${promos.map(([e, t, f, p, bg, solid]) => `<article class="pt" style="background:${bg}"><em>${e}</em><h3>${t}</h3><p>${f}</p>${solid ? `<a class="btn" href="#">Buy Now</a>` : `<a class="lnk" href="#">Learn More</a>`}<img src="${img(p.img)}" alt=""></article>`).join("")}</div></section>
  <section class="sec">
    <div class="tabs"><h2>Our Trending Products</h2><a class="on" href="#">New Products</a><a href="#">Best Selling</a><a href="#">UK used</a><span class="nav"><i>${ic("left", 16)}</i><i>${ic("right", 16)}</i></span></div>
    <div class="grid">${[P.mba, P.ip17, P.ip16pm, P.app3, P.ipad, P.s24u].map(card).join("")}</div>
  </section>
</main>
<section class="strip"><div class="wrap">
  <div>${ic("truck", 28, 1.5)}<p><b>Delivery across Ghana</b><span>Free in Accra over GH₵5,000</span></p></div>
  <div>${ic("shield", 28, 1.5)}<p><b>Tested &amp; warrantied</b><span>New and UK used</span></p></div>
  <div>${ic("swap", 28, 1.5)}<p><b>Swap &amp; sell</b><span>Instant trade-in estimate</span></p></div>
  <div>${ic("store", 28, 1.5)}<p><b>Two branches</b><span>UPSA · KNUST</span></p></div>
</div></section>
<footer>
  <div class="wrap">
    <div><img src="${img("logo-white-ink.png")}" alt="techassure"><p>${STORE.tagline}</p><p>${STORE.phone} · ${STORE.email}</p></div>
    <div><h4>Shop</h4><a href="#">iPhone</a><a href="#">Samsung</a><a href="#">Laptops</a><a href="#">Audio</a></div>
    <div><h4>Help</h4><a href="#">Track order</a><a href="#">Swap &amp; sell</a><a href="#">Warranty</a><a href="#">Contact</a></div>
    <div><h4>We accept</h4><div class="pms">${payMarks}</div></div>
  </div>
  <div class="legal">© 2026 ${STORE.name} · ${STORE.branches.map((b) => b.place).join(" · ")}</div>
</footer>
`,
};
