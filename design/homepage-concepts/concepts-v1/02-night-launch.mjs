import { P, STORE, img } from "../data.mjs";

export default {
  id: "night",
  name: "Night Launch",
  refs: ["Your Workers' Day flash-sale flyer", "Nothing (nothing.tech): one hero product, dot-matrix detail, trust bar near the footer"],
  why: "Your campaign look, made into a store: deep night-blue, the logo's ocean-to-cyan as lit type, a glowing arc behind the hero device and dot-matrix numerals for specs and prices. Built for launches and drops.",
  css: `
.d2{--bg:#070B1C;--bg2:#0D1430;--card:#111A3A;--ink:#EAF2FF;--mute:#8E9BC0;--line:#1E2A55;--ocean:#179DDA;--cyan:#07BFF5;--plum:#7A1E86;background:var(--bg);color:var(--ink);font-family:"Space Grotesk",system-ui,sans-serif}
.d2 .wrap{max-width:1200px;margin:0 auto;padding-inline:max(20px,env(safe-area-inset-left,0px))}
.d2 .dot{font-family:"Doto",ui-monospace,monospace;font-weight:800;letter-spacing:.02em}
.d2 .lit{background:linear-gradient(100deg,var(--ocean),var(--cyan));-webkit-background-clip:text;background-clip:text;color:transparent}
.d2 header{display:flex;align-items:center;gap:28px;padding-block:22px;border-bottom:1px solid var(--line)}
.d2 header img{height:28px}
.d2 header nav{display:flex;gap:24px;flex:1;font-size:14px}
.d2 header nav a{color:var(--mute);text-decoration:none}
.d2 .pill{border:1px solid var(--line);border-radius:999px;padding:8px 14px;font-size:13px;color:var(--mute)}
.d2 .hero{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:20px;padding-block:56px 40px;position:relative;overflow:hidden}
.d2 .kicker{letter-spacing:.5em;font-size:12px;text-transform:uppercase;color:var(--mute)}
.d2 h1{font-family:"Unbounded",system-ui,sans-serif;font-weight:800;font-size:clamp(40px,6vw,80px);line-height:.95;letter-spacing:-.02em;margin:16px 0 18px}
.d2 .hero p{color:var(--mute);max-width:42ch;line-height:1.6}
.d2 .specs{display:flex;gap:28px;margin:28px 0;flex-wrap:wrap}
.d2 .specs div{font-size:12px;color:var(--mute);text-transform:uppercase;letter-spacing:.2em}
.d2 .specs b{display:block;font-size:30px;color:var(--ink);letter-spacing:0}
.d2 .btn{display:inline-flex;gap:10px;align-items:center;padding:15px 24px;border-radius:999px;font-weight:600;text-decoration:none;font-size:15px}
.d2 .btn--lit{background:linear-gradient(100deg,var(--ocean),var(--cyan));color:#04101F}
.d2 .btn--ghost{border:1px solid var(--line);color:var(--ink)}
.d2 .stage{position:relative;aspect-ratio:1;display:grid;place-items:center;max-width:100%}
.d2 .stage::before{content:"";position:absolute;inset:8%;border-radius:50%;border:2px solid rgba(7,191,245,.55);box-shadow:0 0 60px rgba(7,191,245,.35),inset 0 0 60px rgba(23,157,218,.25)}
.d2 .stage::after{content:"";position:absolute;left:10%;right:10%;bottom:9%;height:14%;border-radius:50%;background:radial-gradient(closest-side,rgba(23,157,218,.45),transparent)}
.d2 .stage img{width:58%;position:relative;z-index:1;transform:rotate(-8deg);filter:drop-shadow(0 30px 40px rgba(0,0,0,.55))}
.d2 .tag{position:absolute;right:4%;top:14%;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 16px;z-index:2}
.d2 .tag span{display:block;font-size:12px;color:var(--mute)}
.d2 .tag b{font-size:22px}
.d2 .ticker{border-block:1px solid var(--line);overflow:hidden;white-space:nowrap;padding-block:14px;color:var(--mute);font-size:18px}
.d2 .ticker span{margin-right:48px}
.d2 .ticker b{color:var(--cyan)}
.d2 .sec{padding-block:64px}
.d2 h2{font-family:"Unbounded",system-ui,sans-serif;font-weight:700;font-size:clamp(24px,3vw,34px);margin-bottom:28px}
.d2 .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.d2 .tile{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:18px;display:grid;gap:8px}
.d2 .tile .ph{background:radial-gradient(circle at 50% 60%,#1B2A5C,transparent 70%);border-radius:16px;display:grid;place-items:center;aspect-ratio:1}
.d2 .tile img{width:72%}
.d2 .tile h3{font-size:15px;font-weight:600}
.d2 .tile p{font-size:12px;color:var(--mute)}
.d2 .tile .amt{font-size:22px}
.d2 .tile .chip{justify-self:start;font-size:11px;padding:3px 9px;border-radius:999px;border:1px solid var(--line);color:var(--cyan)}
.d2 .swap{display:grid;grid-template-columns:1.1fr 1fr;gap:32px;align-items:center;background:linear-gradient(135deg,#140E3A,#0B1F4D 60%,#05324F);border:1px solid var(--line);border-radius:28px;padding:44px}
.d2 .swap p{color:var(--mute);line-height:1.6;margin-top:10px}
.d2 .est{background:rgba(4,10,28,.6);border:1px solid var(--line);border-radius:20px;padding:22px}
.d2 .est small{color:var(--mute)}
.d2 .est b{display:block;font-size:36px;margin:6px 0 16px}
.d2 .trust{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.d2 .trust div{padding:26px 12px;border-right:1px solid var(--line);font-size:14px;color:var(--mute)}
.d2 .trust div:last-child{border-right:0}
.d2 .trust b{display:block;color:var(--ink);margin-bottom:4px}
.d2 footer{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-block:28px;border-top:1px solid var(--line);color:var(--mute);font-size:13px}
@media (max-width:760px){.d2 header nav{display:none}.d2 .hero,.d2 .swap{grid-template-columns:1fr}.d2 .grid,.d2 .trust{grid-template-columns:1fr 1fr}.d2 .swap{padding:26px}}
`,
  html: `
<div class="wrap">
  <header><img src="${img("logo-white-ink.png")}" alt="techassure"><nav><a href="#">New arrivals</a><a href="#">iPhone</a><a href="#">Samsung</a><a href="#">Mac &amp; iPad</a><a href="#">Swap</a></nav><span class="pill">Accra · Kumasi</span></header>
  <section class="hero">
    <div>
      <div class="kicker">Now in stock</div>
      <h1>iPhone 17<br><span class="lit">Pro Max</span></h1>
      <p>Cosmic Orange, Deep Blue and Silver. eSIM unlocked, sealed in box, with a 12-month warranty.</p>
      <div class="specs">
        <div><b class="dot">256GB</b>GHS <span class="dot">24,500</span></div>
        <div><b class="dot">512GB</b>GHS <span class="dot">26,500</span></div>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn--lit" href="#">Reserve yours</a><a class="btn btn--ghost" href="#">Swap your old iPhone</a></div>
    </div>
    <div class="stage"><img src="${img(P.ip17pm.img)}" alt="iPhone 17 Pro Max"><div class="tag"><span>Swap from</span><b class="dot">GHS 21,100</b></div></div>
  </section>
</div>
<div class="ticker dot"><span>A19 PRO</span><span>48MP <b>×3</b></span><span>ESIM <b>UNLOCKED</b></span><span>BATTERY <b>85%+</b> ON UK USED</span><span>MOMO <b>ACCEPTED</b></span><span>KNUST <b>·</b> UPSA</span></div>
<section class="wrap sec">
  <h2>The line-up</h2>
  <div class="grid">
    ${[P.s25u, P.air, P.ip16pm, P.app3].map((p) => `<article class="tile"><div class="ph"><img src="${img(p.img)}" alt="${p.name}"></div><span class="chip">${p.cond}${p.grade ? " · " + p.grade : ""}</span><h3>${p.name}</h3><p>${p.spec}</p><b class="amt dot">GHS ${p.price}</b></article>`).join("")}
  </div>
</section>
<section class="wrap"><div class="swap">
  <div><div class="kicker">Swap &amp; upgrade</div><h2 style="margin:14px 0 0">Your old phone is<br>worth more than you think</h2><p>Quote online in thirty seconds, confirm it in store, top up the rest with MoMo.</p></div>
  <div class="est"><small>iPhone 13 · 128GB · Good</small><b class="dot lit">GHS 3,050–3,400</b><a class="btn btn--lit" href="#">Get my quote</a></div>
</div></section>
<section class="wrap sec">
  <div class="trust">
    <div><b>Tested before sale</b>Battery, Face ID, iCloud</div>
    <div><b>Warranty included</b>12 months on new</div>
    <div><b>Pay with MoMo</b>MTN · Telecel · AT</div>
    <div><b>${STORE.instagramFollowers} on Instagram</b>${STORE.handle}</div>
  </div>
</section>
<div class="wrap"><footer><span>${STORE.name}</span><span>${STORE.branches.map((b) => b.place).join(" · ")}</span><span>${STORE.phone}</span></footer></div>
`,
};
