import { P, STORE, img } from "../data.mjs";

// "We buy for" = top of the site's trade-in estimate for a Good-condition unit.
const rows = [
  [P.ip16pm, "B", "11,650", 3],
  [P.ip15p, "B", "7,400", 2],
  [P.s24u, "A", "7,850", 3],
  [P.ip13, "B", "3,400", 6],
  [P.ip17pm, "New", "15,650", 6],
  [P.s25u, "New", "10,300", 4],
  [P.mba, "New", "—", 4],
  [P.app3, "New", "—", 10],
];

const box = ([p, g, buy, stock]) => `
<article class="box">
  <div class="top"><span class="g ${g === "New" ? "g--new" : ""}">${g === "New" ? "NEW" : "GRADE " + g}</span><span class="stock">${stock} in stock</span></div>
  <img src="${img(p.img)}" alt="${p.name}">
  <h3>${p.name}</h3>
  <p>${p.spec}</p>
  <dl><div><dt>We sell</dt><dd>₵${p.price}</dd></div><div><dt>We buy</dt><dd>${buy === "—" ? "—" : "₵" + buy}</dd></div></dl>
  <a href="#">Add to basket</a>
</article>`;

export default {
  id: "counter",
  name: "Counter",
  refs: ["CeX / webuy (price-first boxes, “we buy / we sell” pairs, grade letters, stock counts, search as the hero)"],
  why: "A no-nonsense shop counter. Price is the biggest thing on every box, with both what you pay and what we pay you for the same model. Hard edges, dense grid, nothing decorative. Speaks to bargain hunters and swappers.",
  css: `
.d4{--bg:#FFFFFF;--ink:#0B0B0F;--mute:#55565E;--line:#0B0B0F;--soft:#F3F3F1;--hot:#640368;--cool:#0A7CC0;background:var(--bg);color:var(--ink);font-family:"Archivo",system-ui,sans-serif}
.d4 .wrap{max-width:1240px;margin:0 auto;padding-inline:max(16px,env(safe-area-inset-left,0px))}
.d4 .topbar{background:var(--hot);color:#fff;font-size:13px;font-weight:600}
.d4 .topbar .wrap{display:flex;justify-content:space-between;gap:12px;padding-block:8px;flex-wrap:wrap}
.d4 header{display:flex;align-items:center;gap:16px;padding-block:14px;border-bottom:2px solid var(--line)}
.d4 header img{height:28px}
.d4 header nav{display:flex;gap:0;margin-left:auto}
.d4 header nav a{border:2px solid var(--line);margin-left:-2px;padding:10px 14px;font-family:"Archivo Narrow",sans-serif;font-weight:700;text-transform:uppercase;color:var(--ink);text-decoration:none;font-size:14px}
.d4 .find{padding-block:28px;display:grid;gap:14px}
.d4 .tabs{display:flex}
.d4 .tabs b{border:2px solid var(--line);border-bottom:0;padding:10px 22px;font-family:"Archivo Narrow",sans-serif;font-size:18px;text-transform:uppercase}
.d4 .tabs b:first-child{background:var(--ink);color:#fff}
.d4 .field{display:flex;border:2px solid var(--line)}
.d4 .field span{flex:1;padding:18px;font-size:20px;color:var(--mute)}
.d4 .field b{background:var(--cool);color:#fff;padding:18px 28px;font-family:"Archivo Narrow",sans-serif;text-transform:uppercase;font-size:18px}
.d4 .quick{display:flex;flex-wrap:wrap;gap:8px;font-size:14px}
.d4 .quick a{color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.d4 .cols{display:grid;grid-template-columns:220px 1fr;gap:24px;padding-bottom:40px}
.d4 aside{border:2px solid var(--line);align-self:start}
.d4 aside h4{background:var(--ink);color:#fff;padding:10px 12px;font-family:"Archivo Narrow",sans-serif;text-transform:uppercase}
.d4 aside a{display:flex;justify-content:space-between;padding:10px 12px;border-top:1px solid #D7D7D2;color:var(--ink);text-decoration:none;font-size:14px}
.d4 aside a span{color:var(--mute)}
.d4 .grid{display:grid;grid-template-columns:repeat(4,1fr);border-top:2px solid var(--line);border-left:2px solid var(--line)}
.d4 .box{border-right:2px solid var(--line);border-bottom:2px solid var(--line);padding:12px;display:grid;gap:6px;align-content:start}
.d4 .box .top{display:flex;justify-content:space-between;font-size:11px;font-weight:700}
.d4 .g{background:var(--ink);color:#fff;padding:2px 6px}
.d4 .g--new{background:var(--cool)}
.d4 .stock{color:var(--mute)}
.d4 .box img{height:130px;width:100%;object-fit:contain;margin-block:6px}
.d4 .box h3{font-size:15px;line-height:1.2}
.d4 .box p{font-size:12px;color:var(--mute)}
.d4 dl{display:grid;grid-template-columns:1fr 1fr;border:2px solid var(--line);margin-top:4px}
.d4 dl div{padding:6px 8px}
.d4 dl div+div{border-left:2px solid var(--line);background:var(--soft)}
.d4 dt{font-size:10px;text-transform:uppercase;font-weight:700;color:var(--mute)}
.d4 dd{font-family:"Archivo Narrow",sans-serif;font-size:24px;font-weight:700;margin:0}
.d4 .box a{display:block;text-align:center;background:var(--ink);color:#fff;padding:9px;font-weight:700;font-size:13px;text-decoration:none;text-transform:uppercase}
.d4 .sell{border:2px solid var(--line);display:grid;grid-template-columns:1fr auto;gap:16px;align-items:center;padding:20px;margin-top:24px;background:var(--soft)}
.d4 .sell h2{font-family:"Archivo Narrow",sans-serif;text-transform:uppercase;font-size:28px}
.d4 .sell p{color:var(--mute)}
.d4 .sell a{background:var(--hot);color:#fff;padding:14px 22px;font-weight:700;text-decoration:none;text-transform:uppercase}
.d4 footer{border-top:2px solid var(--line);padding-block:18px;display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;font-size:13px}
@media (max-width:900px){.d4 .cols{grid-template-columns:1fr}.d4 aside{display:none}.d4 .grid{grid-template-columns:1fr 1fr}.d4 header nav{display:none}.d4 .sell{grid-template-columns:1fr}}
`,
  html: `
<div class="topbar"><div class="wrap"><span>We buy, sell &amp; swap phones and laptops</span><span>UPSA Accra · KNUST Kumasi · ${STORE.phone}</span></div></div>
<div class="wrap">
  <header><img src="${img("logo-dark-ink.png")}" alt="techassure"><nav><a href="#">Buy</a><a href="#">Sell to us</a><a href="#">Swap</a><a href="#">Basket (2)</a></nav></header>
  <section class="find">
    <div class="tabs"><b>Buy</b><b>Sell</b></div>
    <div class="field"><span>Model, storage or colour… e.g. iPhone 13 128GB</span><b>Search</b></div>
    <div class="quick"><strong>Popular:</strong><a href="#">iPhone 13</a><a href="#">iPhone 15 Pro</a><a href="#">Galaxy S24 Ultra</a><a href="#">MacBook Air M4</a><a href="#">AirPods Pro</a></div>
  </section>
  <div class="cols">
    <aside><h4>Departments</h4>${[["iPhone", 14], ["Samsung", 6], ["Laptops", 7], ["iPads", 5], ["Audio", 3], ["Accessories", 3], ["UK used only", 9]].map(([n, c]) => `<a href="#">${n}<span>${c}</span></a>`).join("")}</aside>
    <main>
      <div class="grid">${rows.map(box).join("")}</div>
      <div class="sell"><div><h2>Selling? We pay ₵3,400 for an iPhone 13</h2><p>128GB in good condition. Walk in for cash or MoMo, or put it towards any phone on this page.</p></div><a href="#">Get a price</a></div>
    </main>
  </div>
  <footer><span>${STORE.name}</span><span>${STORE.branches.map((b) => b.place).join(" · ")}</span><span>${STORE.hours}</span></footer>
</div>
`,
};
