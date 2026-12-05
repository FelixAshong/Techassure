import { P, STORE, img } from "../data.mjs";

// Captions mirror the shop's own price-first Threads/Instagram voice.
const posts = [
  [P.ip15p, "Neatly used iPhone 15 Pro 128GB, battery 88% – Ghs8,800"],
  [P.s25u, "Brand new Galaxy S25 Ultra 256GB, sealed – Ghs16,500"],
  [P.ipad, "iPad A16 Wi-Fi 128GB, all colours in stock – Ghs5,700"],
  [P.ip13, "UK used iPhone 13 128GB, battery 86% – Ghs4,000"],
  [P.mba, "MacBook Air M4 16/256, sealed – Ghs17,500"],
  [P.app3, "AirPods Pro 3, brand new – Ghs3,600"],
];

export default {
  id: "chat",
  name: "Chat & Shop",
  refs: ["WhatsApp ordering (how most Accra phone shops sell)", "Your Threads and Instagram posts (price-first, plain-spoken captions)", "iStoreGH's prefilled WhatsApp buttons"],
  why: "Designed around how your customers already buy: they message you. The hero is a real-looking chat, swap, buy and sell are three big doors, and every product has an “Ask on WhatsApp” button. The product feed reads like your Instagram posts.",
  css: `
.d7{--bg:#F7F8FA;--card:#FFFFFF;--ink:#13171F;--mute:#5F6878;--line:#E4E7EC;--wa:#1FAF5A;--wa2:#E3F6EA;--brand:#179DDA;--plum:#640368;background:var(--bg);color:var(--ink);font-family:"Plus Jakarta Sans",system-ui,sans-serif}
.d7 .wrap{max-width:1180px;margin:0 auto;padding-inline:max(18px,env(safe-area-inset-left,0px))}
.d7 header{display:flex;align-items:center;gap:20px;padding-block:18px}
.d7 header img{height:30px}
.d7 header nav{display:flex;gap:20px;flex:1;font-weight:600;font-size:14px}
.d7 header nav a{color:var(--ink);text-decoration:none}
.d7 .wa{display:inline-flex;align-items:center;gap:8px;background:var(--wa);color:#fff;font-weight:700;padding:12px 18px;border-radius:999px;text-decoration:none;font-size:14px}
.d7 .wa::before{content:"";width:9px;height:9px;border-radius:50%;background:#B8F5CF;box-shadow:0 0 0 3px rgba(184,245,207,.35)}
.d7 .hero{display:grid;grid-template-columns:1fr 1fr;gap:36px;align-items:center;padding-block:36px 48px}
.d7 h1{font-size:clamp(34px,4.6vw,58px);font-weight:800;letter-spacing:-.03em;line-height:1.03}
.d7 .hero>div>p{color:var(--mute);font-size:18px;margin:16px 0 24px;max-width:44ch}
.d7 .hours{margin-top:18px;color:var(--mute);font-size:14px}
.d7 .chat{background:#ECE5DD;border-radius:28px;padding:18px;display:grid;gap:10px;box-shadow:0 24px 50px -24px rgba(19,23,31,.35)}
.d7 .chat .who{display:flex;gap:10px;align-items:center;background:#075E54;color:#fff;margin:-18px -18px 6px;padding:14px 18px;border-radius:28px 28px 0 0;font-weight:700;font-size:15px}
.d7 .chat .who img{width:34px;height:34px;border-radius:50%;background:#fff;padding:4px}
.d7 .chat .who small{display:block;font-weight:500;opacity:.8;font-size:12px}
.d7 .msg{max-width:78%;padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.45;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.08)}
.d7 .msg time{display:block;text-align:right;font-size:10px;color:#8B9097;margin-top:2px}
.d7 .me{justify-self:end;background:#DCF8C6}
.d7 .prod{display:flex;gap:10px;align-items:center;background:#F5F6F7;border-radius:10px;padding:8px;margin-bottom:6px}
.d7 .prod img{width:56px;height:56px;object-fit:contain;background:#fff;border-radius:8px}
.d7 .prod b{display:block}
.d7 .doors{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.d7 .door{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:22px;display:grid;gap:8px;text-decoration:none;color:var(--ink)}
.d7 .door b{font-size:22px}
.d7 .door span{color:var(--mute)}
.d7 .door em{font-style:normal;color:var(--brand);font-weight:700}
.d7 .door--swap{background:var(--plum);color:#fff;border-color:var(--plum)}
.d7 .door--swap span{color:#E7C9EC}
.d7 .door--swap em{color:#fff}
.d7 .sec{padding-block:52px}
.d7 .head{display:flex;justify-content:space-between;align-items:end;gap:12px;margin-bottom:20px}
.d7 h2{font-size:clamp(24px,3vw,34px);font-weight:800;letter-spacing:-.02em}
.d7 .head a{color:var(--mute);font-weight:600}
.d7 .feed{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.d7 .post{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:grid}
.d7 .post .ph{aspect-ratio:1;background:#F0F2F5;display:grid;place-items:center}
.d7 .post .ph img{width:66%}
.d7 .post p{padding:14px 14px 0;font-size:14px;line-height:1.45}
.d7 .post .act{display:flex;gap:8px;padding:12px 14px 14px}
.d7 .post .act a{flex:1;text-align:center;font-weight:700;font-size:13px;padding:10px;border-radius:12px;text-decoration:none}
.d7 .post .act a:first-child{background:var(--wa2);color:#0E7A3D}
.d7 .post .act a:last-child{border:1px solid var(--line);color:var(--ink)}
.d7 .visit{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}
.d7 .visit div{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:20px}
.d7 .visit h3{font-size:20px}
.d7 .visit p{color:var(--mute);margin-top:4px}
.d7 footer{padding-block:26px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;color:var(--mute);font-size:13px}
@media (max-width:860px){.d7 header nav{display:none}.d7 .hero,.d7 .doors,.d7 .visit{grid-template-columns:1fr}.d7 .feed{grid-template-columns:1fr 1fr}}
`,
  html: `
<div class="wrap">
  <header><img src="${img("logo-dark-ink.png")}" alt="techassure"><nav><a href="#">Phones</a><a href="#">Laptops</a><a href="#">Just in</a><a href="#">Track order</a></nav><a class="wa" href="#">Chat on WhatsApp</a></header>
  <section class="hero">
    <div>
      <h1>Ask us anything.<br>We'll have it ready.</h1>
      <p>Message us the phone you want or the one you're swapping. We reply with real photos, the price in cedis and when you can pick it up.</p>
      <a class="wa" href="#">Message ${STORE.phone}</a>
      <p class="hours">${STORE.hours} · UPSA, Accra and KNUST, Kumasi</p>
    </div>
    <div class="chat" aria-label="Example WhatsApp conversation">
      <div class="who"><img src="${img("mark.png")}" alt=""><div>Techassure Limited<small>Business account</small></div></div>
      <div class="msg me">Hi, do you have iPhone 15 Pro 128GB? I want to swap my iPhone 13<time>10:41</time></div>
      <div class="msg"><div class="prod"><img src="${img(P.ip15p.img)}" alt=""><div><b>iPhone 15 Pro · 128GB</b>UK used · Good · Battery 88%</div></div>Yes, we have it for GH₵8,800. Your iPhone 13 128GB in good condition is about GH₵3,050–3,400, so you'd top up around GH₵5,400.<time>10:43</time></div>
      <div class="msg me">Can I come test it today at UPSA?<time>10:44</time></div>
      <div class="msg">Sure, we're open till 7pm. Ask for the swap desk 👍<time>10:44</time></div>
    </div>
  </section>
  <div class="doors">
    <a class="door door--swap" href="#"><b>Swap</b><span>Trade your phone towards a new one</span><em>Get my value →</em></a>
    <a class="door" href="#"><b>Buy</b><span>New &amp; tested UK used, with warranty</span><em>Shop phones →</em></a>
    <a class="door" href="#"><b>Sell</b><span>Cash or MoMo for your old device</span><em>Get a price →</em></a>
  </div>
  <section class="sec">
    <div class="head"><h2>Just in</h2><a href="#">Follow ${STORE.handle}</a></div>
    <div class="feed">${posts.map(([p, cap]) => `<article class="post"><div class="ph"><img src="${img(p.img)}" alt="${p.name}"></div><p>${cap}</p><div class="act"><a href="#">Ask on WhatsApp</a><a href="#">Add to cart</a></div></article>`).join("")}</div>
  </section>
  <section class="sec" style="padding-top:0">
    <div class="head"><h2>Come and see it first</h2></div>
    <div class="visit">${STORE.branches.map((b) => `<div><h3>${b.city}</h3><p>${b.place}</p><p>${STORE.hours}</p></div>`).join("")}</div>
  </section>
  <footer><span>${STORE.name}</span><span>${STORE.email}</span><span>${STORE.phone}</span></footer>
</div>
`,
};
