import { CATS, P, STORE, img } from "../data.mjs";

const card = (p) => `
<article class="card">
  <div class="ph"><img src="${img(p.img)}" alt="${p.name}">${p.grade ? `<span class="grade">${p.grade}</span>` : `<span class="grade grade--new">Brand new</span>`}</div>
  <h3>${p.name}</h3>
  <p class="spec">${p.spec}</p>
  ${p.cond === "UK used" ? `<div class="checks"><span>✓ Tested</span><span>✓ iCloud-free</span><span>✓ 3-mo warranty</span></div>` : `<div class="checks"><span>✓ Sealed</span><span>✓ 12-mo warranty</span></div>`}
  <div class="amt"><b>GH₵${p.price}</b>${p.was ? `<s>GH₵${p.was}</s>` : ""}</div>
</article>`;

export default {
  id: "trust",
  name: "Trust Ladder",
  refs: ["Back Market (trust block, trade-in tiles, named grades)", "Refurbed (text hero with big category tiles, trust bar straight under it, step-by-step buyback)"],
  why: "Built to answer “can I trust a used phone?” before anything else. Plain-language grades, a checklist on every card, a trust bar under the hero and trade-in as its own band. Bright, calm and orderly.",
  css: `
.d3{--bg:#FFFFFF;--soft:#F2F5F9;--ink:#0E1A2B;--mute:#566377;--line:#E1E7EF;--acc:#1374C9;--acc2:#E9F4FC;--good:#0F7B53;--good2:#E5F5EE;--plum:#640368;background:var(--bg);color:var(--ink);font-family:"Manrope",system-ui,sans-serif}
.d3 .wrap{max-width:1200px;margin:0 auto;padding-inline:max(20px,env(safe-area-inset-left,0px))}
.d3 header{display:flex;align-items:center;gap:20px;padding-block:18px}
.d3 header img{height:30px}
.d3 .search{flex:1;background:var(--soft);border-radius:12px;padding:13px 16px;color:var(--mute);font-size:15px}
.d3 header a{color:var(--ink);font-weight:600;text-decoration:none;font-size:14px}
.d3 .hero{padding-block:44px 28px}
.d3 h1{font-size:clamp(32px,4.4vw,54px);font-weight:800;letter-spacing:-.03em;line-height:1.05;max-width:18ch}
.d3 h1 em{font-style:normal;color:var(--acc)}
.d3 .hero>p{color:var(--mute);font-size:18px;margin:14px 0 28px;max-width:52ch}
.d3 .cats{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}
.d3 .cat{background:var(--soft);border-radius:18px;padding:16px;display:grid;justify-items:center;gap:6px;text-decoration:none;color:var(--ink)}
.d3 .cat img{height:96px;width:auto;object-fit:contain}
.d3 .cat b{font-size:15px}
.d3 .cat small{color:var(--mute)}
.d3 .bar{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:28px}
.d3 .bar div{display:flex;gap:12px;align-items:center;padding:14px 16px;border:1px solid var(--line);border-radius:14px;font-size:14px}
.d3 .bar i{width:34px;height:34px;flex:none;border-radius:10px;background:var(--good2);color:var(--good);display:grid;place-items:center;font-style:normal;font-weight:800}
.d3 .bar b{display:block}
.d3 .bar span{color:var(--mute);font-size:13px}
.d3 .sec{padding-block:56px}
.d3 .head{display:flex;justify-content:space-between;align-items:end;gap:16px;margin-bottom:24px}
.d3 h2{font-size:clamp(24px,2.8vw,32px);font-weight:800;letter-spacing:-.02em}
.d3 .head a{color:var(--acc);font-weight:700;text-decoration:none}
.d3 .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.d3 .card{border:1px solid var(--line);border-radius:18px;padding:14px;display:grid;gap:8px}
.d3 .ph{background:var(--soft);border-radius:12px;aspect-ratio:1;display:grid;place-items:center;position:relative}
.d3 .ph img{width:70%}
.d3 .grade{position:absolute;left:10px;top:10px;background:var(--good2);color:var(--good);font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px}
.d3 .grade--new{background:var(--acc2);color:var(--acc)}
.d3 .card h3{font-size:16px}
.d3 .spec{color:var(--mute);font-size:13px}
.d3 .checks{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12px;color:var(--good)}
.d3 .amt b{font-size:20px}
.d3 .amt s{color:var(--mute);margin-left:8px;font-size:14px}
.d3 .ladder{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.d3 .rung{border-radius:18px;padding:22px;border:1px solid var(--line)}
.d3 .rung b{font-size:18px}
.d3 .rung .pip{display:flex;gap:4px;margin:12px 0}
.d3 .rung .pip i{flex:1;height:6px;border-radius:4px;background:var(--line)}
.d3 .rung .pip i.on{background:var(--good)}
.d3 .rung p{color:var(--mute);font-size:14px;line-height:1.55}
.d3 .buy{background:var(--ink);color:#fff;border-radius:24px;padding:40px;display:grid;grid-template-columns:1fr 1.2fr;gap:28px;align-items:center}
.d3 .buy p{color:#B8C2D2;margin-top:8px}
.d3 .steps{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.d3 .steps div{background:#18273D;border-radius:16px;padding:16px;font-size:14px}
.d3 .steps span{display:block;color:#7FB6E6;font-weight:800;margin-bottom:6px}
.d3 .btn{display:inline-block;margin-top:18px;background:#fff;color:var(--ink);font-weight:700;padding:13px 20px;border-radius:12px;text-decoration:none}
.d3 footer{border-top:1px solid var(--line);padding-block:26px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;color:var(--mute);font-size:13px}
@media (max-width:900px){.d3 .cats{grid-template-columns:repeat(3,1fr)}.d3 .bar,.d3 .grid{grid-template-columns:1fr 1fr}.d3 .ladder,.d3 .buy,.d3 .steps{grid-template-columns:1fr}.d3 header a{display:none}}
`,
  html: `
<div class="wrap">
  <header><img src="${img("logo-dark-ink.png")}" alt="techassure"><div class="search">Search iPhone 15, Galaxy S24, MacBook…</div><a href="#">Sell / Swap</a><a href="#">Cart (2)</a></header>
  <section class="hero">
    <h1>Phones you can <em>check before you pay</em>.</h1>
    <p>Brand new and graded UK used iPhones, Samsung and MacBooks. Every used device is tested, graded in plain words and covered by warranty.</p>
    <div class="cats">${CATS.map((c) => `<a class="cat" href="#"><img src="${img(c.img)}" alt=""><b>${c.name}</b><small>${c.count} models</small></a>`).join("")}</div>
    <div class="bar">
      <div><i>✓</i><p><b>Tested &amp; graded</b><span>Battery, Face ID, network</span></p></div>
      <div><i>12</i><p><b>12-month warranty</b><span>3 months on UK used</span></p></div>
      <div><i>₵</i><p><b>Pay after you check</b><span>MoMo, card or cash</span></p></div>
      <div><i>2</i><p><b>Two branches</b><span>UPSA Accra · KNUST Kumasi</span></p></div>
    </div>
  </section>
  <section class="sec">
    <div class="head"><h2>Graded UK used, ready today</h2><a href="#">All UK used →</a></div>
    <div class="grid">${[P.ip16pm, P.ip15p, P.s24u, P.ip13].map(card).join("")}</div>
  </section>
  <section class="sec" style="padding-top:0">
    <div class="head"><h2>Our grades, in plain words</h2></div>
    <div class="ladder">
      <div class="rung"><b>Like new</b><div class="pip"><i class="on"></i><i class="on"></i><i class="on"></i></div><p>No visible marks. Battery 85% or more. Looks and works like new.</p></div>
      <div class="rung"><b>Good</b><div class="pip"><i class="on"></i><i class="on"></i><i></i></div><p>Light signs of use you'll only see up close. Fully working.</p></div>
      <div class="rung"><b>Fair</b><div class="pip"><i class="on"></i><i></i><i></i></div><p>Visible scratches, fully working. The lowest price for a tested phone.</p></div>
    </div>
  </section>
  <section class="sec" style="padding-top:0"><div class="buy">
    <div><h2>Sell or swap your old phone</h2><p>iPhone 13 · 128GB · Good is worth GH₵3,050 – 3,400 today.</p><a class="btn" href="#">Get my estimate</a></div>
    <div class="steps"><div><span>Step 1</span>Get an instant estimate online</div><div><span>Step 2</span>Free 10-minute check in store</div><div><span>Step 3</span>Get paid or swap the same day</div></div>
  </div></section>
  <section class="sec" style="padding-top:0">
    <div class="head"><h2>Brand new, sealed</h2><a href="#">All new →</a></div>
    <div class="grid">${[P.ip17pm, P.s25u, P.mba, P.app3].map(card).join("")}</div>
  </section>
  <footer><span>${STORE.name} · ${STORE.handle}</span><span>${STORE.branches.map((b) => `${b.city}: ${b.place}`).join(" · ")}</span><span>${STORE.phone}</span></footer>
</div>
`,
};
