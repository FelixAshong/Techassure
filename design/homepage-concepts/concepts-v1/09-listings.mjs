import { P, STORE, img } from "../data.mjs";

const rows = [
  [P.ip16pm, "Desert Titanium", "Like new", "91%", "Accra", 3],
  [P.s24u, "Titanium Black", "Like new", "92%", "Accra", 3],
  [P.ip15p, "Natural Titanium", "Good", "88%", "Kumasi", 2],
  [P.ip13, "Midnight", "Good", "86%", "Accra", 6],
  [P.ip17pm, "Cosmic Orange", "New", "100%", "Accra · Kumasi", 6],
  [P.ip17, "Black", "New", "100%", "Accra", 7],
  [P.s25u, "Titanium Black", "New", "100%", "Accra", 4],
  [P.a56, "Lightgray", "New", "100%", "Kumasi", 6],
];

export default {
  id: "listings",
  name: "Listings",
  refs: ["Swappa (list-first home, condition and price in every row, no hero banners)", "Back Market's filter chips"],
  why: "For people who already know what they want. The homepage is the stock list: model, colour, grade, battery, branch and price side by side, sortable, with a sell form alongside. Fast, transparent and very low-data.",
  css: `
.d9{--bg:#FFFFFF;--ink:#1A1F2B;--mute:#647084;--line:#E5E8EE;--soft:#F5F7FA;--brand:#0F6FB4;--plum:#640368;--good:#0F7B53;--good2:#E7F6EE;background:var(--bg);color:var(--ink);font-family:"Source Sans 3",system-ui,sans-serif}
.d9 .wrap{max-width:1240px;margin:0 auto;padding-inline:max(16px,env(safe-area-inset-left,0px))}
.d9 header{display:flex;align-items:center;gap:18px;padding-block:14px;border-bottom:1px solid var(--line)}
.d9 header img{height:28px}
.d9 header nav{display:flex;gap:18px;flex:1;font-size:15px}
.d9 header nav a{color:var(--ink);text-decoration:none}
.d9 header nav a.on{color:var(--brand);font-weight:700}
.d9 .sellbtn{border:1px solid var(--ink);border-radius:8px;padding:9px 14px;font-weight:700;color:var(--ink);text-decoration:none}
.d9 .intro{display:flex;justify-content:space-between;align-items:end;gap:16px;padding-block:28px 18px;flex-wrap:wrap}
.d9 h1{font-size:clamp(26px,3vw,36px);font-weight:700;letter-spacing:-.01em}
.d9 .intro p{color:var(--mute);margin-top:4px}
.d9 .chips{display:flex;gap:8px;flex-wrap:wrap}
.d9 .chips span{border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:14px}
.d9 .chips span.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.d9 .cols{display:grid;grid-template-columns:1fr 320px;gap:24px;padding-bottom:40px;align-items:start}
.d9 .table{border:1px solid var(--line);border-radius:12px;overflow-x:auto}
.d9 table{width:100%;border-collapse:collapse;min-width:720px}
.d9 th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mute);font-weight:600;padding:12px 14px;background:var(--soft);border-bottom:1px solid var(--line)}
.d9 td{padding:12px 14px;border-bottom:1px solid var(--line);font-size:15px;vertical-align:middle}
.d9 tr:last-child td{border-bottom:0}
.d9 .dev{display:flex;gap:12px;align-items:center}
.d9 .dev img{width:48px;height:48px;object-fit:contain;background:var(--soft);border-radius:8px}
.d9 .dev b{display:block}
.d9 .dev small{color:var(--mute)}
.d9 .g{font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--good2);color:var(--good);white-space:nowrap}
.d9 .g.new{background:#E8F1FA;color:var(--brand)}
.d9 .num{font-variant-numeric:tabular-nums}
.d9 .price b{font-size:18px}
.d9 .price s{display:block;color:var(--mute);font-size:13px}
.d9 .buy{background:var(--brand);color:#fff;border-radius:8px;padding:8px 14px;font-weight:700;text-decoration:none;font-size:14px;white-space:nowrap}
.d9 aside{display:grid;gap:16px}
.d9 .panel{border:1px solid var(--line);border-radius:12px;padding:18px}
.d9 .panel h2{font-size:20px}
.d9 .panel p{color:var(--mute);font-size:14px;margin:4px 0 12px}
.d9 .f{display:grid;gap:4px;margin-bottom:10px;font-size:13px;color:var(--mute)}
.d9 .f div{border:1px solid var(--line);border-radius:8px;padding:10px 12px;color:var(--ink);font-size:15px}
.d9 .result{background:var(--soft);border-radius:8px;padding:12px;margin:12px 0}
.d9 .result b{display:block;font-size:22px;color:var(--plum)}
.d9 .go{display:block;text-align:center;background:var(--plum);color:#fff;border-radius:8px;padding:11px;font-weight:700;text-decoration:none}
.d9 .panel li{list-style:none;display:flex;justify-content:space-between;padding:7px 0;border-top:1px solid var(--line);font-size:14px}
.d9 footer{border-top:1px solid var(--line);padding-block:20px;display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;color:var(--mute);font-size:13px}
@media (max-width:980px){.d9 .cols{grid-template-columns:1fr}.d9 header nav{display:none}}
`,
  html: `
<div class="wrap">
  <header><img src="${img("logo-dark-ink.png")}" alt="techassure"><nav><a class="on" href="#">Phones</a><a href="#">Laptops</a><a href="#">Tablets</a><a href="#">Audio</a></nav><a class="sellbtn" href="#">Sell or swap</a></header>
  <div class="intro">
    <div><h1>Phones in stock today</h1><p>Live stock across Accra and Kumasi · prices in GH₵</p></div>
    <div class="chips"><span class="on">All</span><span>iPhone</span><span>Samsung</span><span>UK used</span><span>Brand new</span><span>Under ₵5,000</span><span>Battery 90%+</span></div>
  </div>
  <div class="cols">
    <div class="table"><table>
      <thead><tr><th>Device</th><th>Condition</th><th>Battery</th><th>Branch</th><th>In stock</th><th>Price</th><th></th></tr></thead>
      <tbody>${rows.map(([p, color, cond, bat, br, n]) => `<tr><td><div class="dev"><img src="${img(p.img)}" alt=""><div><b>${p.name}</b><small>${p.spec.split(" · ")[0]} · ${color}</small></div></div></td><td><span class="g ${cond === "New" ? "new" : ""}">${cond}</span></td><td class="num">${bat}</td><td>${br}</td><td class="num">${n}</td><td class="price num"><b>₵${p.price}</b>${p.was ? `<s>₵${p.was}</s>` : ""}</td><td><a class="buy" href="#">Reserve</a></td></tr>`).join("")}</tbody>
    </table></div>
    <aside>
      <div class="panel"><h2>What's your phone worth?</h2><p>Instant estimate, confirmed after a free in-store check.</p>
        <div class="f">Model<div>iPhone 13</div></div><div class="f">Storage<div>128GB</div></div><div class="f">Condition<div>Good</div></div>
        <div class="result">Estimated value<b>₵3,050 – 3,400</b></div><a class="go" href="#">Swap or sell</a></div>
      <div class="panel"><h2>Branches</h2><ul>${STORE.branches.map((b) => `<li><span>${b.city}</span><span>${b.place}</span></li>`).join("")}<li><span>Hours</span><span>${STORE.hours}</span></li><li><span>Call</span><span>${STORE.phone}</span></li></ul></div>
    </aside>
  </div>
  <footer><span>${STORE.name} · ${STORE.handle}</span><span>Every UK used device tested · 3-month warranty</span></footer>
</div>
`,
};
