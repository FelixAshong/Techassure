import { P, STORE, img } from "../data.mjs";

const off = (p) => (p.was ? Math.round((1 - parseFloat(p.price.replace(",", "")) / parseFloat(p.was.replace(",", ""))) * 100) : 0);
const deal = (p, stock) => `
<article class="deal">
  ${off(p) ? `<span class="pct">-${off(p)}%</span>` : ""}
  <img src="${img(p.img)}" alt="${p.name}">
  <h3>${p.name} ${p.spec.split(" · ")[0]}</h3>
  <b>GH₵ ${p.price}</b>${p.was ? `<s>GH₵ ${p.was}</s>` : ""}
  <div class="left"><i style="width:${Math.min(100, stock * 12)}%"></i></div>
  <small>${stock} items left</small>
</article>`;

export default {
  id: "market",
  name: "Market Day",
  refs: ["Jumia Ghana (category menu beside a promo tile wall, deal rows with % off and stock left, services strip)", "Your own flyers used as the promo tiles"],
  why: "Feels like the marketplaces Ghanaian shoppers already know: busy, deal-led, everything one tap away. Uses your real flyers as banners, real stock counts and real discounts, with no fake countdowns.",
  css: `
.d5{--bg:#F1F2F4;--card:#FFFFFF;--ink:#1D1F24;--mute:#6A6F7A;--line:#E3E5E9;--brand:#0F6FB4;--brand2:#179DDA;--plum:#640368;--hot:#C2185B;background:var(--bg);color:var(--ink);font-family:"Nunito Sans",system-ui,sans-serif}
.d5 .wrap{max-width:1240px;margin:0 auto;padding-inline:max(14px,env(safe-area-inset-left,0px))}
.d5 .notice{background:var(--plum);color:#fff;text-align:center;font-size:13px;font-weight:700;padding:8px}
.d5 header{background:var(--card);border-bottom:1px solid var(--line)}
.d5 header .wrap{display:flex;align-items:center;gap:18px;padding-block:12px}
.d5 header img{height:28px}
.d5 .q{flex:1;display:flex;border:1px solid var(--line);border-radius:6px;overflow:hidden}
.d5 .q span{flex:1;padding:11px 14px;color:var(--mute)}
.d5 .q b{background:var(--brand);color:#fff;padding:11px 20px;font-size:14px}
.d5 header a{color:var(--ink);font-weight:700;text-decoration:none;font-size:14px}
.d5 .top{display:grid;grid-template-columns:220px 1fr 240px;gap:14px;padding-block:14px}
.d5 .menu{background:var(--card);border-radius:6px;padding:8px 0}
.d5 .menu a{display:block;padding:9px 16px;color:var(--ink);text-decoration:none;font-size:14px}
.d5 .menu a:hover{color:var(--brand)}
.d5 .banner{border-radius:6px;overflow:hidden;background:#0B1730;display:grid;grid-template-columns:1fr 1fr}
.d5 .banner img{width:100%;height:100%;object-fit:cover;aspect-ratio:1}
.d5 .side{display:grid;gap:14px}
.d5 .side div{background:var(--card);border-radius:6px;padding:14px;font-size:14px}
.d5 .side b{display:block;font-size:15px;margin-bottom:4px}
.d5 .block{background:var(--card);border-radius:6px;margin-bottom:14px;overflow:hidden}
.d5 .block>h2{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;font-size:18px}
.d5 .block>h2.hot{background:var(--hot);color:#fff}
.d5 .block>h2 a{font-size:13px;color:inherit}
.d5 .row{display:grid;grid-template-columns:repeat(6,1fr);gap:2px;padding:8px}
.d5 .deal{padding:10px;position:relative;display:grid;gap:4px;border-radius:6px}
.d5 .deal:hover{box-shadow:0 2px 12px rgba(0,0,0,.08)}
.d5 .deal img{height:120px;width:100%;object-fit:contain}
.d5 .deal h3{font-size:13px;font-weight:600;line-height:1.3;min-height:34px}
.d5 .deal b{font-size:16px}
.d5 .deal s{font-size:12px;color:var(--mute)}
.d5 .pct{position:absolute;right:8px;top:8px;background:#FDE7EF;color:var(--hot);font-weight:800;font-size:12px;padding:2px 6px;border-radius:4px}
.d5 .left{height:6px;background:var(--line);border-radius:4px;overflow:hidden}
.d5 .left i{display:block;height:100%;background:var(--hot)}
.d5 .deal small{color:var(--mute);font-size:11px}
.d5 .cats{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;padding:12px}
.d5 .cats a{text-align:center;color:var(--ink);text-decoration:none;font-size:13px;font-weight:700}
.d5 .cats img{width:100%;aspect-ratio:1;object-fit:contain;background:#EEF6FC;border-radius:8px;padding:10px;margin-bottom:6px}
.d5 .svc{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:14px}
.d5 .svc div{background:var(--card);border-radius:6px;padding:14px;display:flex;gap:10px;align-items:center;font-size:13px}
.d5 .svc i{font-style:normal;width:36px;height:36px;border-radius:50%;background:#EEF6FC;color:var(--brand);display:grid;place-items:center;font-weight:800}
.d5 .svc b{display:block;font-size:14px}
.d5 footer{background:#14161B;color:#C9CDD6;font-size:13px}
.d5 footer .wrap{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-block:22px}
@media (max-width:980px){.d5 .top{grid-template-columns:1fr}.d5 .menu,.d5 .side{display:none}.d5 .row,.d5 .cats{grid-template-columns:repeat(3,1fr)}.d5 .svc{grid-template-columns:1fr 1fr}.d5 header a{display:none}}
`,
  html: `
<div class="notice">Free delivery within Accra on orders above GH₵5,000 · Pay with MoMo on pickup</div>
<header><div class="wrap"><img src="${img("logo-dark-ink.png")}" alt="techassure"><div class="q"><span>Search products, brands and categories</span><b>SEARCH</b></div><a href="#">Account</a><a href="#">Help</a><a href="#">Cart</a></div></header>
<div class="wrap">
  <div class="top">
    <nav class="menu">${["Phones & tablets", "iPhone", "Samsung", "Laptops", "iPads", "Audio", "Chargers & cables", "UK used deals", "Swap your phone", "Sell to us"].map((m) => `<a href="#">${m}</a>`).join("")}</nav>
    <div class="banner"><img src="${img("flyer-iphone-17-pro-max.jpg")}" alt="iPhone 17 Pro Max from GHS 24,500"><img src="${img("flyer-workers-day-flash-sale.jpg")}" alt="Flash sale flyer"></div>
    <div class="side">
      <div><b>Call to order</b>${STORE.phone}</div>
      <div><b>Swap &amp; save</b>Trade in your old phone and pay the difference.</div>
      <div><b>Two branches</b>UPSA, Accra · Ayeduase Gate, KNUST</div>
    </div>
  </div>
  <section class="block"><h2 class="hot">Deals this week <a href="#">See all →</a></h2>
    <div class="row">${[[P.ip16pm, 3], [P.s24u, 3], [P.ip15p, 2], [P.mba, 4], [P.app3, 10], [P.a56, 6]].map(([p, s]) => deal(p, s)).join("")}</div>
  </section>
  <section class="block"><h2>Shop by category <a href="#">See all →</a></h2>
    <div class="cats">${[["iPhone", P.ip17.img], ["Samsung", P.s25u.img], ["Laptops", P.mba.img], ["iPads", P.ipad.img], ["Audio", P.apmax.img], ["Accessories", P.mag.img]].map(([n, i]) => `<a href="#"><img src="${img(i)}" alt="">${n}</a>`).join("")}</div>
  </section>
  <section class="block"><h2>New arrivals <a href="#">See all →</a></h2>
    <div class="row">${[[P.ip17pm, 6], [P.ip17p, 5], [P.air, 3], [P.s25u, 4], [P.ipad, 6], [P.dell, 4]].map(([p, s]) => deal(p, s)).join("")}</div>
  </section>
  <div class="svc">
    <div><i>₵</i><p><b>MoMo &amp; cards</b>MTN, Telecel, AT, Visa</p></div>
    <div><i>✓</i><p><b>Tested devices</b>Every UK used phone checked</p></div>
    <div><i>⇄</i><p><b>Swap service</b>Instant estimate online</p></div>
    <div><i>◷</i><p><b>Open ${STORE.hours.split(" · ")[0]}</b>${STORE.hours.split(" · ")[1]}</p></div>
  </div>
</div>
<footer><div class="wrap"><span>${STORE.name} · ${STORE.handle}</span><span>${STORE.email}</span><span>${STORE.phone}</span></div></footer>
`,
};
