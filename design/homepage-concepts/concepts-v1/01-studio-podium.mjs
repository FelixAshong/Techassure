import { P, STORE, img } from "../data.mjs";

const podium = (p, big = false) => `
  <figure class="pod ${big ? "pod--big" : ""}">
    <img src="${img(p.img)}" alt="${p.name}">
    <span class="pod__base" aria-hidden="true"></span>
  </figure>`;

export default {
  id: "studio",
  name: "Studio Podium",
  refs: ["Your own iPhone 17 Pro Max flyer", "Apple Store (product-first restraint)"],
  why: "Turns the flyers you already post into the website: warm grey studio light, products on a podium, price set huge in a wide grotesk, specs in letter-spaced caps. Feels premium and instantly recognisable to your Instagram followers.",
  css: `
.d1{--bg:#EDEAE1;--bg2:#E2DED3;--ink:#121318;--mute:#5E5D58;--line:#CFCABD;--acc:#179DDA;background:var(--bg);color:var(--ink);font-family:"Archivo",system-ui,sans-serif}
.d1 .wrap{max-width:1200px;margin:0 auto;padding-inline:max(20px,env(safe-area-inset-left,0px))}
.d1 .caps{font-size:12px;letter-spacing:.42em;text-transform:uppercase;font-weight:500}
.d1 header{display:flex;align-items:center;gap:32px;padding-block:22px}
.d1 header img{height:30px;width:auto}
.d1 header nav{display:flex;gap:28px;flex:1}
.d1 header nav a{color:var(--ink);text-decoration:none}
.d1 header .call{font-weight:600;font-stretch:112%}
.d1 .hero{display:grid;grid-template-columns:1.05fr 1fr;align-items:center;gap:24px;padding-block:24px 56px;position:relative}
.d1 .hero::before{content:"";position:absolute;inset:-40px -20vw auto;height:520px;background:radial-gradient(60% 70% at 70% 40%,#FBFAF6 0%,transparent 70%);z-index:0}
.d1 .hero>*{position:relative}
.d1 .price{display:grid;grid-template-columns:auto 1px auto;gap:18px;align-items:end;font-stretch:125%;font-weight:800;line-height:.95;letter-spacing:-.02em}
.d1 .price .rule{background:var(--ink);height:100%;width:2px}
.d1 .price small{display:block;font-size:clamp(28px,3.4vw,44px)}
.d1 .price b{display:block;font-size:clamp(34px,4.6vw,62px)}
.d1 .hero .caps{margin:22px 0 28px}
.d1 .ctas{display:flex;gap:12px;flex-wrap:wrap}
.d1 .btn{display:inline-flex;align-items:center;gap:10px;padding:16px 26px;border-radius:2px;font-weight:600;text-decoration:none;font-size:15px}
.d1 .btn--ink{background:var(--ink);color:#F5F2EA}
.d1 .btn--line{border:1.5px solid var(--ink);color:var(--ink)}
.d1 .note{margin-top:22px;color:var(--mute);font-size:14px}
.d1 .pod{margin:0;display:grid;justify-items:center;position:relative}
.d1 .pod img{width:72%;max-width:420px;position:relative;z-index:2;filter:drop-shadow(0 30px 30px rgba(0,0,0,.18))}
.d1 .pod__base{width:86%;height:70px;margin-top:-34px;border-radius:50%;background:linear-gradient(#F7F5EF,#C9C4B6);box-shadow:0 26px 40px -18px rgba(0,0,0,.45),inset 0 -10px 18px rgba(0,0,0,.12)}
.d1 .pod--big .pod__base{height:96px;margin-top:-48px}
.d1 .strip{border-block:1px solid var(--line);display:grid;grid-template-columns:repeat(4,1fr)}
.d1 .strip div{padding:20px 0;border-right:1px solid var(--line);text-align:center;font-size:14px}
.d1 .strip div:last-child{border-right:0}
.d1 .strip b{display:block;font-stretch:118%;font-size:16px}
.d1 h2{font-stretch:125%;font-weight:800;font-size:clamp(26px,3vw,38px);letter-spacing:-.02em}
.d1 .sec{padding-block:72px}
.d1 .sec__head{display:flex;justify-content:space-between;align-items:end;gap:16px;margin-bottom:36px}
.d1 .row{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
.d1 .item{text-align:center}
.d1 .item .pod img{width:62%}
.d1 .item .pod__base{height:44px;margin-top:-22px}
.d1 .item h3{font-size:15px;font-weight:600;margin-top:18px}
.d1 .item p{color:var(--mute);font-size:13px;margin-top:4px}
.d1 .item .amt{font-stretch:125%;font-weight:800;font-size:24px;margin-top:10px}
.d1 .item .amt s{font-size:14px;color:var(--mute);font-weight:500;margin-left:8px}
.d1 .swap{background:var(--ink);color:#EDEAE1;display:grid;grid-template-columns:1.2fr 1fr;gap:40px;align-items:center;padding:56px}
.d1 .swap h2{color:#F5F2EA}
.d1 .swap p{color:#B7B3A8;margin-top:12px;max-width:44ch;line-height:1.6}
.d1 .est{border:1px solid #3A3B40;padding:24px}
.d1 .est .caps{color:#8E8B82;font-size:11px}
.d1 .est b{display:block;font-stretch:125%;font-size:34px;margin:8px 0 18px}
.d1 .est .btn{background:#F5F2EA;color:var(--ink)}
.d1 .branches{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.d1 .branch{border-top:2px solid var(--ink);padding-top:18px}
.d1 .branch h3{font-stretch:125%;font-weight:800;font-size:28px}
.d1 .branch p{color:var(--mute);margin-top:6px}
.d1 footer{border-top:1px solid var(--line);padding-block:28px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-size:13px;color:var(--mute)}
@media (max-width:760px){.d1 header nav{display:none}.d1 .hero,.d1 .swap,.d1 .branches{grid-template-columns:1fr}.d1 .row,.d1 .strip{grid-template-columns:1fr 1fr}.d1 .swap{padding:32px 22px}}
`,
  html: `
<div class="wrap">
  <header>
    <img src="${img("logo-dark-ink.png")}" alt="techassure">
    <nav class="caps"><a href="#">Phones</a><a href="#">Laptops</a><a href="#">iPads</a><a href="#">Swap</a></nav>
    <span class="call">${STORE.phone}</span>
  </header>
  <section class="hero">
    <div>
      <div class="price">
        <div><small>256GB</small><b>GHS 24,500</b></div>
        <span class="rule"></span>
        <div><small>512GB</small><b>GHS 26,500</b></div>
      </div>
      <p class="caps">iPhone 17 Pro Max · eSIM unlocked</p>
      <div class="ctas"><a class="btn btn--ink" href="#">Order now</a><a class="btn btn--line" href="#">Swap my phone</a></div>
      <p class="note">Collect today at UPSA or Ayeduase Gate, KNUST. Pay with MoMo after you've checked it.</p>
    </div>
    ${podium(P.ip17pm, true)}
  </section>
</div>
<div class="wrap"><div class="strip">
  <div><b>Brand new &amp; UK used</b>Every device tested</div>
  <div><b>12-month warranty</b>On new devices</div>
  <div><b>MoMo or card</b>Pay after inspection</div>
  <div><b>Two branches</b>Accra · Kumasi</div>
</div></div>
<section class="wrap sec">
  <div class="sec__head"><h2>On the podium this week</h2><span class="caps">Prices in GHS</span></div>
  <div class="row">
    ${[P.s25u, P.ip16pm, P.mba].map((p) => `<article class="item">${podium(p)}<h3>${p.name}</h3><p>${p.cond} · ${p.spec}</p><div class="amt">GHS ${p.price}${p.was ? `<s>${p.was}</s>` : ""}</div></article>`).join("")}
  </div>
</section>
<section class="wrap"><div class="swap">
  <div><p class="caps" style="color:#8E8B82">We swap</p><h2>Bring your old phone.<br>Leave with this one.</h2><p>Tell us what you have, bring it in for a ten-minute check, and pay only the difference.</p></div>
  <div class="est"><span class="caps">iPhone 13 · 128GB · Good</span><b>GHS 3,050 – 3,400</b><a class="btn" href="#">Get my exact quote</a></div>
</div></section>
<section class="wrap sec">
  <div class="branches">
    ${STORE.branches.map((b) => `<div class="branch"><p class="caps">${b.area}</p><h3>${b.city}</h3><p>${b.place} · ${STORE.hours}</p></div>`).join("")}
  </div>
</section>
<div class="wrap"><footer><span>${STORE.name} · ${STORE.handle} · ${STORE.email}</span><span>Call / WhatsApp ${STORE.phone}</span></footer></div>
`,
};
