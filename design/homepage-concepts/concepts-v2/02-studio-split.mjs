import { P, STORE, img } from "../data.mjs";
import { ic } from "../ui.mjs";

const catCard = (title, sub, p) => `
<a class="cc" href="#"><img src="${img(p.img)}" alt=""><div><b>${title}</b><span>${sub}</span></div><i>${ic("right", 16, 2.4)}</i></a>`;

const trend = (p) => `
<article class="tp">
  <div class="tp__img"><img src="${img(p.img)}" alt="${p.name}"></div>
  <div class="tp__row"><h3>${p.name}</h3><span aria-hidden="true">···</span></div>
  <div class="tp__row"><b>GH₵${p.price}</b><em>${p.cond === "UK used" ? "UK used" : "New"}</em></div>
</article>`;

const idea = (title, n, ps) => `
<a class="idea" href="#"><div class="idea__art">${ps.map((p) => `<img src="${img(p.img)}" alt="">`).join("")}</div><div class="idea__txt"><b>${title}</b><span>${n} products</span></div><i>${ic("right", 16, 2.4)}</i></a>`;

export default {
  id: "studio",
  name: "Studio Split",
  refs: ["Reference 2 (TechVerse): centred search, icon category bar, light hero with a diagonal colour block, category cards with arrows, trending row, idea tiles, deals + newsletter pair"],
  why: "Bright and premium with one bold colour move. Your plum fills the diagonal block behind the hero products, the way TechVerse uses red. Feels like a big brand shop while still showing UPSA and KNUST.",
  css: `
.d2{--bg:#FFFFFF;--soft:#F4F4F6;--ink:#111216;--mute:#62646E;--line:#EAEAEE;--plum:#640368;--plum2:#7E1A8C;--plumsoft:#F7EEF9;background:var(--bg);color:var(--ink);font-family:"Plus Jakarta Sans",system-ui,sans-serif}
.d2 .wrap{max-width:1240px;margin:0 auto;padding-inline:max(20px,env(safe-area-inset-left,0px))}
.d2 .ic{flex:none}
.d2 header .wrap{display:grid;grid-template-columns:auto 1fr auto;gap:40px;align-items:center;height:76px}
.d2 header img{height:32px}
.d2 .search{display:flex;align-items:center;background:var(--soft);border-radius:999px;padding:6px 6px 6px 22px;max-width:520px;width:100%;justify-self:center;color:var(--mute);font-size:14px}
.d2 .search span{flex:1}
.d2 .search i{width:38px;height:38px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center}
.d2 .top{display:flex;gap:26px;align-items:center;font-size:14px;font-weight:600}
.d2 .top a{color:var(--ink);text-decoration:none;padding-block:4px}
.d2 .top a.on{color:var(--plum);box-shadow:inset 0 -2px 0 var(--plum)}
.d2 .cats{border-block:1px solid var(--line)}
.d2 .cats .wrap{display:flex;gap:6px;align-items:center;height:56px}
.d2 .cats a{display:inline-flex;gap:8px;align-items:center;color:var(--ink);text-decoration:none;font-size:14px;font-weight:600;padding:8px 12px;border-radius:10px}
.d2 .cats a.on{color:var(--plum);box-shadow:inset 0 -3px 0 var(--plum);border-radius:0}
.d2 .cats a.deal{color:var(--plum)}
.d2 .cats .sp{flex:1}
.d2 .cats .br{font-size:13px;color:var(--mute);display:flex;gap:8px;align-items:center}
.d2 .cats .br b{color:var(--ink)}
.d2 .hero{margin-top:20px;background:var(--soft);border-radius:28px;overflow:hidden;display:grid;grid-template-columns:1fr 1.05fr;min-height:430px;position:relative}
.d2 .hero__copy{padding:52px 48px;align-self:center;position:relative;z-index:2}
.d2 .kick{color:var(--plum);font-weight:700;font-size:15px}
.d2 .hero h1{font-size:clamp(40px,5vw,66px);line-height:1;letter-spacing:-.03em;font-weight:800;margin:14px 0 16px}
.d2 .hero h1 span{color:var(--plum)}
.d2 .hero p{color:var(--mute);font-size:17px;line-height:1.55;max-width:36ch}
.d2 .ctas{display:flex;gap:12px;margin-top:26px;flex-wrap:wrap}
.d2 .btn{display:inline-flex;align-items:center;gap:10px;background:var(--plum);color:#fff;font-weight:700;padding:14px 22px;border-radius:10px;text-decoration:none;font-size:15px}
.d2 .btn--line{background:#fff;color:var(--ink);border:1.5px solid var(--line)}
.d2 .flags{display:flex;gap:18px;flex-wrap:wrap;margin-top:30px;font-size:13px;font-weight:600}
.d2 .flags span{display:inline-flex;gap:6px;align-items:center}
.d2 .flags .ic{color:var(--plum)}
.d2 .hero__art{position:relative}
.d2 .hero__art::before{content:"";position:absolute;inset:0 0 0 18%;background:linear-gradient(160deg,#7E1A8C,#640368 55%,#3E0247);clip-path:polygon(28% 0,100% 0,100% 100%,0 100%)}
.d2 .hero__art img{position:absolute;filter:drop-shadow(0 30px 30px rgba(0,0,0,.35))}
.d2 .hero__art .h{width:52%;left:-2%;top:12%;transform:rotate(-12deg)}
.d2 .hero__art .p{width:44%;left:38%;top:6%}
.d2 .hero__art .e{width:30%;left:28%;bottom:4%}
.d2 .sticker{position:absolute;right:26px;top:26px;width:104px;height:104px;border-radius:50%;background:#fff;display:grid;place-content:center;text-align:center;font-weight:800;line-height:1.15;box-shadow:0 10px 30px rgba(0,0,0,.2);z-index:3}
.d2 .sticker::after{content:"";width:24px;height:3px;background:var(--plum);margin:6px auto 0;border-radius:2px}
.d2 .ccs{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-top:20px}
.d2 .cc{display:flex;gap:10px;align-items:center;background:var(--soft);border-radius:18px;padding:14px;color:var(--ink);text-decoration:none;position:relative;min-height:104px}
.d2 .cc img{width:62px;height:62px;object-fit:contain}
.d2 .cc b{display:block;font-size:15px}
.d2 .cc span{color:var(--mute);font-size:12px;line-height:1.35}
.d2 .cc i{position:absolute;right:12px;bottom:12px;width:28px;height:28px;border-radius:50%;background:var(--plum);color:#fff;display:grid;place-items:center}
.d2 .sec{margin-top:48px}
.d2 .head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.d2 .head h2{font-size:22px;font-weight:800;letter-spacing:-.01em}
.d2 .head a{color:var(--plum);font-weight:700;font-size:14px;text-decoration:none}
.d2 .tps{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}
.d2 .tp{border:1px solid var(--line);border-radius:16px;padding:10px;display:grid;gap:6px}
.d2 .tp__img{background:var(--soft);border-radius:12px;aspect-ratio:1;display:grid;place-items:center}
.d2 .tp__img img{width:70%}
.d2 .tp__row{display:flex;justify-content:space-between;gap:6px;align-items:center;font-size:13px}
.d2 .tp h3{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.d2 .tp b{font-size:15px}
.d2 .tp em{font-style:normal;font-size:11px;font-weight:700;color:var(--plum);background:var(--plumsoft);padding:2px 8px;border-radius:999px}
.d2 .trust{margin-top:40px;background:var(--soft);border-radius:20px;display:grid;grid-template-columns:repeat(4,1fr)}
.d2 .trust div{display:flex;gap:14px;align-items:center;padding:22px 24px}
.d2 .trust div+div{border-left:1px solid #E2E2E7}
.d2 .trust .ic{color:var(--plum)}
.d2 .trust b{display:block;font-size:14px}
.d2 .trust span{color:var(--mute);font-size:12px}
.d2 .ideas{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}
.d2 .idea{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:4/5;color:#fff;text-decoration:none;background:radial-gradient(120% 90% at 50% 20%,#3A3D48,#16171C 70%)}
.d2 .idea:nth-child(2){background:radial-gradient(120% 90% at 50% 20%,#4A2A6A,#17121F 70%)}
.d2 .idea:nth-child(4){background:radial-gradient(120% 90% at 50% 20%,#1C3E66,#0E1520 70%)}
.d2 .idea__art{position:absolute;inset:8% 6% 30%;display:flex;justify-content:center;align-items:center}
.d2 .idea__art img{width:62%;filter:drop-shadow(0 16px 18px rgba(0,0,0,.6))}
.d2 .idea__art img+img{width:44%;margin-left:-22%;transform:translateY(18%)}
.d2 .idea__txt{position:absolute;left:14px;bottom:14px}
.d2 .idea__txt b{display:block;font-size:15px}
.d2 .idea__txt span{font-size:12px;opacity:.75}
.d2 .idea i{position:absolute;right:14px;bottom:16px;width:30px;height:30px;border-radius:50%;background:#fff;color:var(--ink);display:grid;place-items:center}
.d2 .pair{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:40px}
.d2 .ex{background:linear-gradient(120deg,#640368,#8A1E9A);color:#fff;border-radius:22px;padding:30px;display:flex;gap:22px;align-items:center}
.d2 .ex .g{width:84px;height:84px;flex:none;border-radius:50%;background:#fff;color:var(--plum);display:grid;place-items:center}
.d2 .ex h3{font-size:26px;font-weight:800;line-height:1.1}
.d2 .ex p{opacity:.85;font-size:14px;margin:6px 0 14px}
.d2 .ex a{display:inline-flex;gap:8px;align-items:center;background:#fff;color:var(--plum);font-weight:700;font-size:14px;padding:10px 16px;border-radius:10px;text-decoration:none}
.d2 .nl{background:var(--soft);border-radius:22px;padding:30px}
.d2 .nl h3{font-size:22px;font-weight:800}
.d2 .nl p{color:var(--mute);font-size:14px;margin:6px 0 16px}
.d2 .nl form{display:flex;background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden;max-width:420px}
.d2 .nl input{flex:1;border:0;padding:0 14px;font:inherit;min-width:0}
.d2 .nl button{border:0;background:var(--plum);color:#fff;font:inherit;font-weight:700;padding:13px 20px}
.d2 footer{margin-top:40px;border-top:1px solid var(--line)}
.d2 footer .wrap{display:grid;grid-template-columns:repeat(4,1fr) auto;gap:16px;align-items:center;padding-block:22px}
.d2 footer div{display:flex;gap:10px;align-items:center;font-size:13px}
.d2 footer div .ic{color:var(--plum)}
.d2 footer b{display:block}
.d2 footer span{color:var(--mute);font-size:12px}
.d2 .soc{display:flex;gap:8px}
.d2 .soc a{width:34px;height:34px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center}
@media (max-width:1000px){.d2 header .wrap{grid-template-columns:auto 1fr}.d2 .top,.d2 .cats .br{display:none}.d2 .cats .wrap{overflow-x:auto}.d2 .hero,.d2 .pair{grid-template-columns:1fr}.d2 .hero__copy{padding:32px 24px}.d2 .hero__art{min-height:300px}.d2 .ccs{grid-template-columns:1fr 1fr}.d2 .tps{grid-template-columns:repeat(3,1fr)}.d2 .trust{grid-template-columns:1fr 1fr}.d2 .trust div+div{border-left:0}.d2 .ideas{grid-template-columns:1fr 1fr}.d2 footer .wrap{grid-template-columns:1fr 1fr}}
`,
  html: `
<header><div class="wrap">
  <img src="${img("logo-dark-ink.png")}" alt="techassure">
  <div class="search"><span>Search iPhone 16, MacBook Air, AirPods…</span><i>${ic("search", 18)}</i></div>
  <nav class="top"><a class="on" href="#">Home</a><a href="#">Deals</a><a href="#">Swap</a><a href="#">Track order</a><a href="#" aria-label="Account">${ic("user", 22)}</a></nav>
</div></header>
<div class="cats"><div class="wrap">
  <a class="on" href="#">${ic("home", 18)} All</a><a href="#">${ic("phone", 18)} iPhone</a><a href="#">${ic("phone", 18)} Samsung</a><a href="#">${ic("laptop", 18)} Laptops</a><a href="#">${ic("tablet", 18)} iPads</a><a href="#">${ic("headphones", 18)} Audio</a><a href="#">${ic("plug", 18)} Accessories</a><a class="deal" href="#">${ic("tag", 18)} Deals</a>
  <span class="sp"></span><span class="br">${ic("pin", 16)} <b>Accra</b> | Kumasi</span>
</div></div>
<main class="wrap">
  <section class="hero">
    <div class="hero__copy">
      <span class="kick">Swap. Buy. Upgrade.</span>
      <h1>Latest Phones<br><span>&amp; Laptops</span></h1>
      <p>Brand new and tested UK used devices with warranty. Pay with MoMo and pick up on campus.</p>
      <div class="ctas"><a class="btn" href="#">Shop Now ${ic("arrow", 18)}</a><a class="btn btn--line" href="#">Get my swap value</a></div>
      <div class="flags"><span>${ic("pin", 16)} UPSA, Accra</span><span>${ic("pin", 16)} KNUST, Kumasi</span><span>${ic("truck", 16)} Delivery across Ghana</span></div>
    </div>
    <div class="hero__art">
      <img class="h" src="${img(P.apmax.img)}" alt=""><img class="p" src="${img(P.ip17p.img)}" alt="iPhone 17 Pro"><img class="e" src="${img(P.app3.img)}" alt="">
      <span class="sticker">New<br>Arrivals</span>
    </div>
  </section>
  <section class="ccs">
    ${catCard("iPhone", "New &amp; UK used, eSIM ready", P.ip17)}
    ${catCard("Samsung", "Galaxy S &amp; A series", P.s25u)}
    ${catCard("Laptops", "MacBook &amp; Dell", P.mba)}
    ${catCard("Audio", "AirPods &amp; headphones", P.app3)}
    ${catCard("Deals", "Price drops this week", P.ip15p)}
  </section>
  <section class="sec">
    <div class="head"><h2>Trending Products</h2><a href="#">View all</a></div>
    <div class="tps">${[P.ip17pm, P.s25u, P.ip16pm, P.mba, P.ipad, P.app3].map(trend).join("")}</div>
  </section>
  <section class="trust">
    <div>${ic("truck", 30, 1.6)}<p><b>Delivery across Ghana</b><span>Free in Accra over GH₵5,000</span></p></div>
    <div>${ic("shield", 30, 1.6)}<p><b>Secure payments</b><span>MoMo, card or cash on pickup</span></p></div>
    <div>${ic("swap", 30, 1.6)}<p><b>7-day fault returns</b><span>Plus warranty on every device</span></p></div>
    <div>${ic("chat", 30, 1.6)}<p><b>WhatsApp support</b><span>${STORE.phone}</span></p></div>
  </section>
  <section class="sec">
    <div class="head"><h2>Ideas for Your Next Upgrade</h2><a href="#">See more ideas</a></div>
    <div class="ideas">
      ${idea("Campus Setup", 12, [P.mba, P.ap4])}
      ${idea("Creator Kit", 8, [P.ip17pm, P.mag])}
      ${idea("Study on iPad", 6, [P.ipad, P.pencil])}
      ${idea("Audio Corner", 5, [P.apmax, P.app3])}
      ${idea("Under GH₵5,000", 9, [P.ip13, P.a36])}
    </div>
  </section>
  <section class="pair">
    <div class="ex"><span class="g">${ic("gift", 40, 1.6)}</span><div><h3>Exclusive Deals for You!</h3><p>Weekly drops on tested phones, posted first on ${STORE.handle}.</p><a href="#">Shop Deals ${ic("arrow", 16)}</a></div></div>
    <div class="nl"><h3>Get the Latest Tech &amp; Deals</h3><p>New stock and swap prices in your inbox. No spam.</p><form onsubmit="return false"><input aria-label="Email" placeholder="Enter your email"><button>Subscribe</button></form></div>
  </section>
</main>
<footer><div class="wrap">
  <div>${ic("shield", 26, 1.6)}<p><b>100% Authentic</b><span>Genuine devices only</span></p></div>
  <div>${ic("store", 26, 1.6)}<p><b>Two branches</b><span>UPSA · KNUST</span></p></div>
  <div>${ic("wallet", 26, 1.6)}<p><b>Pay your way</b><span>MoMo, card, cash</span></p></div>
  <div>${ic("swap", 26, 1.6)}<p><b>Swap &amp; sell</b><span>Instant estimates</span></p></div>
  <div class="soc"><a href="#" aria-label="Instagram">${ic("instagram", 16)}</a><a href="#" aria-label="Facebook">${ic("facebook", 16)}</a><a href="#" aria-label="X">${ic("x", 16)}</a></div>
</div></footer>
`,
};
