import { P, STORE, img } from "../data.mjs";
import { ic, pct } from "../ui.mjs";

const prod = (p, opts = {}) => `
<article class="pc">
  ${opts.off ? `<span class="off">${pct(p)}% OFF</span>` : `<button class="fav" aria-label="Save">${ic("heart", 17)}</button>`}
  <div class="pc__img"><img src="${img(p.img)}" alt="${p.name}"></div>
  <h3>${p.name}</h3><p>${p.spec}</p>
  <div class="pc__foot"><span>${opts.from ? "From " : ""}<b class="${opts.off ? "sale" : ""}">GH₵${p.price}</b>${opts.off && p.was ? `<s>GH₵${p.was}</s>` : ""}</span><a href="#" aria-label="Add to cart">${ic("cart", 17)}</a></div>
</article>`;

const side = [
  ["home", "Home", true], ["grid", "Categories"], ["tag", "Deals"], ["zap", "New Arrivals"], ["star", "Best Sellers"], ["swap", "Swap &amp; Sell"], ["truck", "Track Order"],
];
const cats = [["phone", "iPhone"], ["phone", "Samsung"], ["laptop", "Laptops"], ["tablet", "iPads"], ["headphones", "Audio"], ["plug", "Chargers &amp; Cables"], ["shield", "UK used"]];
const circ = [["Laptops", P.mba, "#E3F1FF"], ["Phones", P.ip17, "#FFE8EC"], ["Audio", P.apmax, "#F1E8FF"], ["iPads", P.ipad, "#FFF4D6"], ["Samsung", P.s25u, "#E8EEFF"], ["Chargers", P.mag, "#E6F7EE"], ["UK used", P.ip15p, "#FDEBDC"]];
const cart = [[P.ip15p, 1], [P.app3, 1], [P.mag, 1]];

export default {
  id: "sidebar",
  name: "Sidebar Store",
  refs: ["Reference 4 (TechBazaar): left category sidebar with help card, centre feed (hero, category circles, promo pair, flash sale, trending, recommended), right column with mini-cart, “you might also like” and “why shop with us”"],
  why: "Feels like an app on a laptop screen: categories always visible on the left, the cart always visible on the right, so people keep shopping without losing their basket. Great for customers who buy several items at once.",
  css: `
.d4{--bg:#F4F7FC;--card:#FFFFFF;--ink:#0F172A;--mute:#64748B;--line:#E5EAF2;--blue:#1E63E9;--blue2:#E8F0FE;--red:#E11D48;--navy:#0B1B4D;background:var(--bg);color:var(--ink);font-family:"DM Sans",system-ui,sans-serif}
.d4 .ic{flex:none}
.d4 .shell{max-width:1320px;margin:0 auto;padding:16px max(16px,env(safe-area-inset-left,0px));display:grid;grid-template-columns:220px minmax(0,1fr) 290px;gap:18px;align-items:start}
.d4 .top{grid-column:1/-1;display:grid;grid-template-columns:220px minmax(0,1fr) 290px;gap:18px;align-items:center}
.d4 .top img{height:32px}
.d4 .search{display:flex;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:5px 5px 5px 16px;color:var(--mute);font-size:14px}
.d4 .search span{flex:1}
.d4 .search i{background:var(--blue);color:#fff;width:40px;height:40px;border-radius:9px;display:grid;place-items:center}
.d4 .me{display:flex;align-items:center;justify-content:flex-end;gap:14px}
.d4 .me .av{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#640368,#179DDA);color:#fff;display:grid;place-items:center;font-weight:700}
.d4 .me b{display:block;font-size:14px}
.d4 .me small{color:var(--mute);font-size:12px}
.d4 aside.nav{position:sticky;top:12px;display:grid;gap:4px}
.d4 aside.nav a{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:10px;color:var(--ink);text-decoration:none;font-size:14px;font-weight:500}
.d4 aside.nav a.on{background:var(--blue);color:#fff}
.d4 aside.nav a:not(.on):hover{background:var(--card)}
.d4 aside.nav h5{font-size:11px;letter-spacing:.1em;color:var(--mute);margin:16px 12px 4px}
.d4 .help{margin-top:14px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;gap:10px;align-items:center;font-size:13px}
.d4 .help .ic{color:var(--blue)}
.d4 .help b{display:block;font-size:14px}
.d4 .side-promo{margin-top:12px;border-radius:14px;padding:18px;color:#fff;font-weight:700;font-size:22px;line-height:1.15;background:radial-gradient(120% 120% at 80% 100%,#179DDA,#0B1B4D 60%)}
.d4 .side-promo small{display:block;font-size:12px;font-weight:500;opacity:.8;margin-top:10px}
.d4 main{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;min-width:0}
.d4 .hero{border-radius:18px;overflow:hidden;position:relative;color:#fff;min-height:250px;display:grid;grid-template-columns:1fr 1fr;align-items:center;background:radial-gradient(80% 120% at 80% 50%,#2B6CF0,#0E2C8C 55%,#081A54)}
.d4 .hero__copy{padding:30px}
.d4 .hero small{opacity:.85;font-size:13px}
.d4 .hero h1{font-size:clamp(26px,2.8vw,36px);line-height:1.1;margin:8px 0;font-weight:700}
.d4 .hero p{opacity:.85;font-size:14px;margin-bottom:16px}
.d4 .wbtn{display:inline-flex;gap:8px;align-items:center;background:#fff;color:var(--ink);font-weight:700;font-size:14px;padding:10px 16px;border-radius:10px;text-decoration:none}
.d4 .hero img{width:96%;filter:drop-shadow(0 24px 30px rgba(0,0,0,.45))}
.d4 .badge40{position:absolute;right:18px;top:18px;width:88px;height:88px;border-radius:50%;background:#2F7BFF;border:3px solid rgba(255,255,255,.35);display:grid;place-content:center;text-align:center;font-size:11px;line-height:1.1}
.d4 .badge40 b{font-size:18px}
.d4 .circ{display:grid;grid-template-columns:repeat(7,1fr);gap:10px;text-align:center}
.d4 .circ a{color:var(--ink);text-decoration:none;font-size:13px;display:grid;justify-items:center;gap:6px}
.d4 .circ span{width:70px;height:70px;border-radius:50%;display:grid;place-items:center}
.d4 .circ img{width:64%}
.d4 .duo{display:grid;grid-template-columns:1.5fr 1fr;gap:14px}
.d4 .duo>div{border-radius:16px;padding:22px;position:relative;overflow:hidden;min-height:150px}
.d4 .duo .a{background:linear-gradient(120deg,#E9DEFF,#C9B8FF)}
.d4 .duo .b{background:linear-gradient(120deg,#E4F1FF,#C7E2FF)}
.d4 .duo h3{font-size:22px;line-height:1.15;max-width:12ch}
.d4 .duo p{font-size:12px;color:#3B3F5C;margin:6px 0 12px}
.d4 .duo a{display:inline-flex;gap:6px;align-items:center;background:var(--ink);color:#fff;font-size:13px;font-weight:700;padding:8px 12px;border-radius:8px;text-decoration:none}
.d4 .duo .b a{background:none;color:var(--ink);padding:0}
.d4 .duo img{position:absolute;right:-4%;bottom:-8%;width:46%;filter:drop-shadow(0 16px 20px rgba(0,0,0,.25))}
.d4 .panel{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}
.d4 .ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:10px}
.d4 .ph h2{font-size:20px;display:flex;gap:8px;align-items:center}
.d4 .ph h2 .ic{color:#F59E0B}
.d4 .ph p{color:var(--mute);font-size:13px}
.d4 .ph a{color:var(--blue);font-weight:700;font-size:14px;text-decoration:none}
.d4 .chip{background:#FFF1F2;color:var(--red);font-weight:700;font-size:13px;padding:6px 10px;border-radius:8px}
.d4 .grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.d4 .pc{border:1px solid var(--line);border-radius:12px;padding:10px;position:relative;display:grid;gap:3px}
.d4 .off{position:absolute;left:8px;top:8px;background:var(--red);color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:6px;z-index:1}
.d4 .fav{position:absolute;right:8px;top:8px;border:0;background:none;color:var(--mute);z-index:1}
.d4 .pc__img{height:120px;display:grid;place-items:center;margin-bottom:6px}
.d4 .pc__img img{max-height:100%;width:auto;max-width:80%}
.d4 .pc h3{font-size:14px}
.d4 .pc p{font-size:12px;color:var(--mute)}
.d4 .pc__foot{display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:12px}
.d4 .pc__foot b{font-size:16px}
.d4 .pc__foot b.sale{color:var(--red)}
.d4 .pc__foot s{color:var(--mute);display:block;font-size:12px}
.d4 .pc__foot span{min-width:0}
.d4 .pc__foot a{width:32px;height:32px;border-radius:8px;background:var(--blue2);color:var(--blue);display:grid;place-items:center}
.d4 aside.right{display:grid;gap:18px;position:sticky;top:12px}
.d4 .cart h2,.d4 .might h2,.d4 .why h2{font-size:18px;margin-bottom:12px;display:flex;justify-content:space-between}
.d4 .ci{display:grid;grid-template-columns:56px 1fr auto;gap:10px;align-items:center;padding-block:10px;border-bottom:1px solid var(--line)}
.d4 .ci img{width:56px;height:56px;object-fit:contain;background:var(--bg);border-radius:10px;padding:6px}
.d4 .ci b{font-size:13px;display:block}
.d4 .ci small{color:var(--mute);font-size:12px}
.d4 .ci .q{display:flex;gap:8px;align-items:center;margin-top:6px;font-size:13px}
.d4 .ci .q i{width:22px;height:22px;border:1px solid var(--line);border-radius:6px;display:grid;place-items:center}
.d4 .ci .t{color:var(--mute)}
.d4 .sum{display:grid;gap:6px;margin-top:12px;font-size:14px}
.d4 .sum div{display:flex;justify-content:space-between}
.d4 .sum .tot{font-size:18px;font-weight:700;border-top:1px solid var(--line);padding-top:10px;margin-top:4px}
.d4 .co{display:flex;justify-content:center;gap:8px;align-items:center;background:var(--blue);color:#fff;font-weight:700;padding:12px;border-radius:10px;text-decoration:none;margin-top:12px}
.d4 .mi{display:grid;grid-template-columns:50px 1fr auto;gap:10px;align-items:center;padding-block:8px}
.d4 .mi img{width:50px;height:50px;object-fit:contain;background:var(--bg);border-radius:10px;padding:5px}
.d4 .mi b{font-size:13px;display:block}
.d4 .mi small{font-size:12px;color:var(--mute)}
.d4 .mi a{width:30px;height:30px;border-radius:8px;background:var(--blue2);color:var(--blue);display:grid;place-items:center}
.d4 .why div{display:flex;gap:12px;align-items:center;padding-block:8px}
.d4 .why i{width:40px;height:40px;border-radius:50%;background:var(--blue2);color:var(--blue);display:grid;place-items:center;flex:none}
.d4 .why b{font-size:13px;display:block}
.d4 .why small{font-size:12px;color:var(--mute)}
.d4 .band{grid-column:1/-1;background:var(--navy);color:#fff;border-radius:18px;padding:26px 30px;display:grid;grid-template-columns:auto 1.2fr 1fr;gap:28px;align-items:center}
.d4 .band .logo{font-size:22px;font-weight:700;display:flex;gap:10px;align-items:center;border-right:1px solid rgba(255,255,255,.15);padding-right:28px}
.d4 .band .logo .ic{color:#07BFF5}
.d4 .band h3{font-size:20px}
.d4 .band p{opacity:.75;font-size:14px;margin:6px 0 12px}
.d4 .band ul{list-style:none;display:grid;gap:8px;font-size:14px}
.d4 .band li{display:flex;gap:8px;align-items:center}
.d4 .band li .ic{color:#07BFF5}
.d4 .foot{grid-column:1/-1;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;color:var(--mute);font-size:13px;padding-block:6px 4px}
@media (max-width:1150px){.d4 .shell,.d4 .top{grid-template-columns:minmax(0,1fr)}.d4 aside.nav,.d4 .me{display:none}.d4 aside.right{position:static}.d4 .band{grid-template-columns:1fr}.d4 .band .logo{border:0;padding:0}}
@media (max-width:760px){.d4 .hero,.d4 .duo{grid-template-columns:1fr}.d4 .hero img{width:70%;justify-self:center;margin-bottom:16px}.d4 .circ{grid-template-columns:repeat(4,1fr)}.d4 .grid4{grid-template-columns:1fr 1fr}}
`,
  html: `
<div class="shell">
  <div class="top">
    <img src="${img("logo-dark-ink.png")}" alt="techassure">
    <div class="search"><span>Search for laptops, phones, accessories…</span><i>${ic("search", 18)}</i></div>
    <div class="me">${ic("bell", 22)}<span class="av">AO</span><div><b>Hello, Ama</b><small>My account</small></div></div>
  </div>
  <aside class="nav">
    ${side.map(([i, n, on]) => `<a class="${on ? "on" : ""}" href="#">${ic(i, 19)} ${n}</a>`).join("")}
    <h5>SHOP BY CATEGORY</h5>
    ${cats.map(([i, n]) => `<a href="#">${ic(i, 19)} ${n}</a>`).join("")}
    <div class="help">${ic("headset", 30, 1.6)}<div><b>Need help?</b>WhatsApp ${STORE.phone}</div></div>
    <div class="side-promo">Upgrade your phone, swap the old one<small>Instant estimate · free check</small></div>
  </aside>
  <main>
    <section class="hero">
      <div class="hero__copy"><small>New semester, new machine</small><h1>Power up your coursework</h1><p>MacBook Air 13" M4 with 16GB memory. Silent, light, 18-hour battery.</p><a class="wbtn" href="#">Shop Laptops ${ic("arrow", 16)}</a></div>
      <img src="${img(P.mba.img)}" alt="MacBook Air M4">
      <span class="badge40">Save<b>GH₵1,400</b>this week</span>
    </section>
    <section class="circ">${circ.map(([n, p, c]) => `<a href="#"><span style="background:${c}"><img src="${img(p.img)}" alt=""></span>${n}</a>`).join("")}</section>
    <section class="duo">
      <div class="a"><h3>Step into a bigger screen</h3><p>iPad Pro 13" with M4 and tandem OLED</p><a href="#">Explore Now ${ic("arrow", 14)}</a><img src="${img(P.ipadpro.img)}" alt=""></div>
      <div class="b"><h3>Sound that moves with you</h3><p>AirPods Max, USB-C</p><a href="#">Shop Now ${ic("arrow", 14)}</a><img src="${img(P.apmax.img)}" alt=""></div>
    </section>
    <section class="panel">
      <div class="ph"><div><h2>Flash Sale ${ic("zap", 20)}</h2><p>Real price drops on tested devices</p></div><span class="chip">This week only</span><a href="#">View All</a></div>
      <div class="grid4">${[P.app3, P.ip16pm, P.s24u, P.a56].map((p) => prod(p, { off: true })).join("")}</div>
    </section>
    <section class="panel">
      <div class="ph"><div><h2>Trending Now</h2><p>Most popular at UPSA &amp; KNUST</p></div><a href="#">View All</a></div>
      <div class="grid4">${[P.ip17, P.xps, P.ip15p, P.ipadmini].map((p) => prod(p, { from: true })).join("")}</div>
    </section>
    <section class="panel">
      <div class="ph"><div><h2>Recommended for You</h2><p>Based on your cart</p></div><a href="#">View All</a></div>
      <div class="grid4">${[P.adapter, P.pencil, P.ap4, P.s25fe].map((p) => prod(p)).join("")}</div>
    </section>
  </main>
  <aside class="right">
    <section class="panel cart"><h2>My Cart (3) <span>${ic("x", 18)}</span></h2>
      ${cart.map(([p, q]) => `<div class="ci"><img src="${img(p.img)}" alt=""><div><b>${p.name}</b><small>${p.spec}</small><div class="q"><i>${ic("minus", 12)}</i>${q}<i>${ic("plus", 12)}</i> &nbsp; <b>GH₵${p.price}</b></div></div><span class="t">${ic("trash", 16)}</span></div>`).join("")}
      <div class="sum"><div><span>Subtotal</span><b>GH₵13,050</b></div><div><span>Pickup at UPSA</span><b>Free</b></div><div class="tot"><span>Total</span><span>GH₵13,050</span></div></div>
      <a class="co" href="#">Checkout Now ${ic("arrow", 16)}</a>
    </section>
    <section class="panel might"><h2>You Might Also Like</h2>
      ${[P.adapter, P.pencil, P.ap4, P.ipad].map((p) => `<div class="mi"><img src="${img(p.img)}" alt=""><div><b>${p.name}</b><small>GH₵${p.price}</small></div><a href="#" aria-label="Add">${ic("cart", 15)}</a></div>`).join("")}
    </section>
    <section class="panel why"><h2>Why Shop with techassure?</h2>
      <div><i>${ic("shield", 19)}</i><p><b>Genuine &amp; tested</b><small>Every device checked</small></p></div>
      <div><i>${ic("truck", 19)}</i><p><b>Delivery across Ghana</b><small>Free in Accra over GH₵5,000</small></p></div>
      <div><i>${ic("swap", 19)}</i><p><b>7-day fault returns</b><small>Plus warranty</small></p></div>
      <div><i>${ic("wallet", 19)}</i><p><b>Pay with MoMo</b><small>or card, or cash on pickup</small></p></div>
    </section>
  </aside>
  <section class="band">
    <div class="logo">${ic("swap", 30)} Swap Desk</div>
    <div><h3>Trade in. Top up. Walk out with new.</h3><p>Instant estimate online, fixed offer after a ten-minute check at UPSA or KNUST.</p><a class="wbtn" href="#">Get my estimate ${ic("arrow", 16)}</a></div>
    <ul><li>${ic("check", 18)} iPhone 13 128GB: GH₵3,050–3,400</li><li>${ic("check", 18)} Same-day swap</li><li>${ic("check", 18)} Pay the difference with MoMo</li><li>${ic("check", 18)} Sell for cash if you prefer</li></ul>
  </section>
  <div class="foot"><span>© 2026 ${STORE.name}</span><span>${STORE.branches.map((b) => b.place).join(" · ")}</span><span>${STORE.handle}</span></div>
</div>
`,
};
