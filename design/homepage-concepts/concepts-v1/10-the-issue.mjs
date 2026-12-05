import { P, STORE, img } from "../data.mjs";

export default {
  id: "issue",
  name: "The Issue",
  refs: ["Back Market's editorial tiles and guides", "The magazine-style posters on your Instagram", "Framework's large-type product storytelling"],
  why: "A store that reads like a monthly magazine: a cover story on the newest phone, short buying guides that answer real questions (UK used or new? which laptop for school?), and a price index for the month. Builds trust through explanation.",
  css: `
.d10{--bg:#FFFFFF;--ink:#16121C;--mute:#625B6E;--line:#ECE8F0;--plum:#640368;--plum2:#F6EDF8;--ocean:#179DDA;--sea:#E6F5FC;background:var(--bg);color:var(--ink);font-family:"Inter Tight",system-ui,sans-serif}
.d10 .serif{font-family:"Instrument Serif",Georgia,serif;font-weight:400}
.d10 .wrap{max-width:1220px;margin:0 auto;padding-inline:max(18px,env(safe-area-inset-left,0px))}
.d10 header{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding-block:18px;gap:16px}
.d10 header nav{display:flex;gap:18px;font-size:14px}
.d10 header nav a{color:var(--ink);text-decoration:none}
.d10 header img{height:30px;justify-self:center}
.d10 header .r{justify-self:end;font-size:14px;color:var(--mute)}
.d10 .mast{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);padding-block:10px;border-block:2px solid var(--ink)}
.d10 .cover{display:grid;grid-template-columns:1.15fr .85fr;gap:0;margin-top:28px;border-radius:28px;overflow:hidden;background:var(--plum2)}
.d10 .cover .txt{padding:48px}
.d10 .cover .kick{color:var(--plum);font-weight:700;font-size:14px}
.d10 .cover h1{font-size:clamp(54px,8vw,118px);line-height:.88;letter-spacing:-.02em;margin:12px 0 20px;color:var(--plum)}
.d10 .cover p{font-size:19px;line-height:1.5;color:var(--ink);max-width:40ch}
.d10 .cover .by{margin-top:24px;display:flex;gap:12px;flex-wrap:wrap}
.d10 .btn{display:inline-block;background:var(--ink);color:#fff;border-radius:999px;padding:14px 22px;font-weight:600;text-decoration:none}
.d10 .btn--line{background:transparent;color:var(--ink);border:1.5px solid var(--ink)}
.d10 .cover .art{background:linear-gradient(160deg,#5C0A6A 0%,#2A2C8E 55%,#118BCB 100%);display:grid;place-items:center;position:relative;min-height:420px}
.d10 .cover .art img{width:62%;filter:drop-shadow(0 30px 40px rgba(0,0,0,.45))}
.d10 .cover .art span{position:absolute;bottom:22px;left:22px;color:#fff;font-size:14px}
.d10 .cover .art b{display:block;font-size:30px}
.d10 .sec{padding-block:56px}
.d10 .h{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:22px;border-bottom:2px solid var(--ink);padding-bottom:10px}
.d10 .h h2{font-size:clamp(30px,3.6vw,46px)}
.d10 .h a{color:var(--mute);font-size:14px}
.d10 .stories{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:22px}
.d10 .story{display:grid;gap:10px;align-content:start}
.d10 .story .ph{border-radius:20px;display:grid;place-items:center;aspect-ratio:4/3}
.d10 .story .ph img{height:78%;width:auto}
.d10 .story h3{font-size:28px;line-height:1.05}
.d10 .story:first-child h3{font-size:36px}
.d10 .story p{color:var(--mute);line-height:1.55}
.d10 .story small{color:var(--plum);font-weight:700;font-size:13px}
.d10 .index{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:start}
.d10 table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.d10 th{text-align:left;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--mute);font-weight:600;padding:8px 0}
.d10 td{padding:12px 0;border-top:1px solid var(--line);font-size:16px}
.d10 td:last-child,.d10 th:last-child{text-align:right}
.d10 td s{color:var(--mute);font-size:13px;margin-right:6px}
.d10 .swapbox{background:var(--sea);border-radius:24px;padding:30px}
.d10 .swapbox h3{font-size:36px;line-height:1}
.d10 .swapbox p{color:var(--mute);margin:10px 0 16px;line-height:1.55}
.d10 .swapbox b{display:block;font-size:30px;color:#0B5F8A;margin-bottom:16px}
.d10 footer{border-top:2px solid var(--ink);padding-block:24px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--mute)}
@media (max-width:900px){.d10 header{grid-template-columns:1fr auto}.d10 header nav{display:none}.d10 .cover,.d10 .stories,.d10 .index{grid-template-columns:1fr}.d10 .cover .txt{padding:28px}.d10 .cover .art{min-height:300px}}
`,
  html: `
<div class="wrap">
  <header><nav><a href="#">Phones</a><a href="#">Laptops</a><a href="#">Guides</a></nav><img src="${img("logo-dark-ink.png")}" alt="techassure"><span class="r">Swap · Cart (2)</span></header>
  <div class="mast"><span>December 2026</span><span>Accra · Kumasi</span><span>${STORE.handle}</span></div>
  <section class="cover">
    <div class="txt">
      <span class="kick">Cover story · In stock now</span>
      <h1 class="serif">The orange one is here.</h1>
      <p>iPhone 17 Pro Max in Cosmic Orange, Deep Blue and Silver. eSIM only, unlocked for MTN, Telecel and AT, from GH₵24,500.</p>
      <div class="by"><a class="btn" href="#">Shop iPhone 17 Pro Max</a><a class="btn btn--line" href="#">Swap your old iPhone</a></div>
    </div>
    <div class="art"><img src="${img(P.ip17pm.img)}" alt="iPhone 17 Pro Max"><span>256GB · 512GB<b class="serif">from GH₵24,500</b></span></div>
  </section>
  <section class="sec">
    <div class="h"><h2 class="serif">Buying guides</h2><a href="#">All guides →</a></div>
    <div class="stories">
      <article class="story"><div class="ph" style="background:var(--plum2)"><img src="${img(P.ip15p.img)}" alt=""></div><small>UK used · 4 min read</small><h3 class="serif">UK used or brand new? What you actually get for the difference</h3><p>Battery health, warranty and the checks we run, explained with real prices from our counter.</p></article>
      <article class="story"><div class="ph" style="background:var(--sea)"><img src="${img(P.mba.img)}" alt=""></div><small>Students · 3 min read</small><h3 class="serif">MacBook Air M4 or Dell 14 for your degree?</h3><p>What each one is good at, for GH₵17,500 and GH₵10,500.</p></article>
      <article class="story"><div class="ph" style="background:#F3F3F5"><img src="${img(P.ip13.img)}" alt=""></div><small>Swap · 2 min read</small><h3 class="serif">What's your iPhone 13 worth this month?</h3><p>About GH₵3,050–3,400 in good condition. Here's how we work it out.</p></article>
    </div>
  </section>
  <section class="sec" style="padding-top:0">
    <div class="index">
      <div><div class="h"><h2 class="serif">Price index</h2><a href="#">December</a></div>
        <table><thead><tr><th>Device</th><th>Condition</th><th>GH₵</th></tr></thead><tbody>
          ${[P.ip17pm, P.ip16pm, P.ip15p, P.ip13, P.s25u, P.s24u].map((p) => `<tr><td>${p.name} ${p.spec.split(" · ")[0]}</td><td>${p.cond}${p.grade ? ", " + p.grade : ""}</td><td>${p.was ? `<s>${p.was}</s>` : ""}${p.price}</td></tr>`).join("")}
        </tbody></table></div>
      <div class="swapbox"><h3 class="serif">Swap desk</h3><p>Tell us what you have. We'll give you an estimate now and a fixed offer after a ten-minute check at UPSA or KNUST.</p><b class="serif">iPhone 13 · GH₵3,050–3,400</b><a class="btn" href="#">Get my estimate</a></div>
    </div>
  </section>
  <footer><span>${STORE.name}</span><span>${STORE.branches.map((b) => b.place).join(" · ")}</span><span>${STORE.phone}</span></footer>
</div>
`,
};
