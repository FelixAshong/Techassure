// Builds index.html: 8 trust bar designs for the techassure home page.
// Each design sits between real screenshots of the live site (header + hero above,
// category cards below), at 1440px desktop width and on a 390px phone.
// Every claim is a real shop fact (store-info.ts, policies.ts, delivery settings).
// Run: node design/trust-concepts/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic as base, payMarks, payCss } from "../homepage-concepts/ui.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const db = JSON.parse(readFileSync(path.join(here, "../../.data/db.json"), "utf8"));
const free = `GH₵${db.settings.delivery.freeThreshold.toLocaleString("en-GH")}`;

const extra = {
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  hand: '<path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14"/><path d="m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 13 6 6"/>',
  badge: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
};
const ic = (n, s = 20, w = 2) =>
  extra[n]
    ? `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${extra[n]}</svg>`
    : base(n, s, w);

/* The shop's real promises, in the order they matter to a first-time buyer. */
const P = [
  { i: "truck", t: "Same-day delivery in Accra", s: `Free over ${free} · courier to all regions`, short: "Same-day Accra delivery", href: "/policies#delivery" },
  { i: "shield", t: "1-year warranty", s: "On every new device, sealed in box", short: "1-year warranty", href: "/policies#warranty" },
  { i: "battery", t: "UK used, properly tested", s: "Battery 85%+, Face ID, cameras checked", short: "Tested UK used", href: "/shop?condition=uk-used" },
  { i: "refresh", t: "Swap & Sell", s: "Instant trade-in estimate", short: "Swap your old phone", href: "/swap" },
  { i: "hand", t: "Inspect before you pay", s: "Pay on pickup or delivery", short: "Inspect before you pay", href: "/policies#delivery" },
  { i: "store", t: "Two branches", s: "UPSA Accra · KNUST Kumasi", short: "Shops in Accra & Kumasi", href: "/contact" },
];
const four = [P[0], P[1], P[3], P[5]];

const D = [
  {
    id: "row",
    name: "Clean Icon Row",
    refs: "Apple Store online (the small icon row under the hero: delivery, trade in, pay over time) and Samsung Ghana's service strip",
    why: "Closest to what you have now, but tighter. The icons sit in soft blue circles so the eye finds each promise fast, the strip is 30px shorter so the hero gets more room, and on phones the four promises fit in a 2×2 block instead of a tall list.",
    html: `<ul class="w">${four.map((p) => `<li><span class="b">${ic(p.i, 20, 1.8)}</span><p><b>${p.t}</b><small>${p.s}</small></p></li>`).join("")}</ul>`,
    css: `
.d1 .tb{background:#f2f3f5}.d1 ul{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding-block:18px}
.d1 li{display:flex;gap:12px;align-items:center}.d1 .b{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#e1f1fb;color:#0e7fc0}
.d1 b{display:block;font-size:14.5px}.d1 small{display:block;font-size:12.5px;color:#5f6880}
@container (max-width:700px){.d1 ul{grid-template-columns:1fr 1fr;gap:14px 10px;padding-block:14px}.d1 .b{width:34px;height:34px}.d1 .b .ic{width:17px;height:17px}.d1 b{font-size:13px;line-height:1.25}.d1 small{display:none}}`,
  },
  {
    id: "ink",
    name: "Ink Band",
    refs: "Back Market's dark promise band and Currys' black USP bar: one dark stripe with light text and thin dividers",
    why: "The dark band picks up the navy of the hero, so the hero and the promises read as one block. It is the boldest way to say 'you are safe here' without adding colour. On phones the promises become a row you can swipe, so the band stays one line high.",
    html: `<ul class="w">${four.map((p) => `<li>${ic(p.i, 22, 1.7)}<p><b>${p.t}</b><small>${p.s}</small></p></li>`).join("")}</ul>`,
    css: `
.d2 .tb{background:#0d1324;color:#fff;margin-top:0}.d2 ul{display:grid;grid-template-columns:repeat(4,1fr);padding-block:0}
.d2 li{display:flex;gap:12px;align-items:center;padding:20px 22px}.d2 li+li{border-left:1px solid #ffffff1f}.d2 li:first-child{padding-left:0}
.d2 .ic{color:#22c2d0;flex:none}.d2 b{display:block;font-size:14.5px}.d2 small{display:block;font-size:12.5px;color:#ffffffa6}
@container (max-width:700px){.d2 ul{display:flex;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x mandatory;padding-inline:16px}.d2 li{flex:0 0 auto;scroll-snap-align:start;padding:14px 16px}.d2 li:first-child{padding-left:0}.d2 small{display:none}.d2 b{font-size:13px;white-space:nowrap}}`,
  },
  {
    id: "stamps",
    name: "Flyer Stamps",
    refs: "techassure's own Instagram flyers: the round blue '1 YEAR WARRANTY' seal, the sky-blue panel and black MEGA SALES tag",
    why: "Turns each promise into the round seal your customers already see on every flyer, on the same sky blue as your product photos. It feels like your brand rather than a generic shop template, and the seals stay readable even on small phones.",
    html: `<div class="w"><ul>${[
      ["1 YEAR", "Warranty", "On every new device"],
      ["SAME DAY", "Accra delivery", `Free over ${free}`],
      ["85%+", "Battery health", "On every UK used phone"],
      ["SWAP", "& Sell", "Instant trade-in estimate"],
    ].map(([a, b, c], k) => `<li><span class="seal" style="--r:${[-10, 6, -6, 9][k]}deg"><b>${a}</b>${b}</span><small>${c}</small></li>`).join("")}</ul></div>`,
    css: `
.d3 .tb{background:#b4ddf8}.d3 ul{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;padding-block:18px}
.d3 li{display:flex;gap:14px;align-items:center}
.d3 .seal{flex:none;display:grid;place-content:center;text-align:center;width:78px;height:78px;border-radius:50%;background:#0e7fc0;color:#fff;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;line-height:1.15;rotate:var(--r);box-shadow:0 0 0 4px #ffffffaa}
.d3 .seal b{display:block;font-size:13px;letter-spacing:0;white-space:nowrap}.d3 li:nth-child(2) .seal{background:#0d1324}.d3 li:nth-child(4) .seal{background:#0d1324}
.d3 small{font-size:14px;font-weight:700;color:#0d1324;line-height:1.3}
@container (max-width:700px){.d3 ul{grid-template-columns:repeat(4,1fr);gap:6px;padding-block:14px}.d3 li{flex-direction:column;gap:8px;text-align:center}.d3 .seal{width:66px;height:66px;font-size:7.5px;letter-spacing:.04em}.d3 .seal b{font-size:10px;letter-spacing:0}.d3 small{font-size:11px;font-weight:600}}`,
  },
  {
    id: "cards",
    name: "Link Cards",
    refs: "Jumia's and Best Buy's service tiles, and Baymard's homepage research: shoppers click a promise to read the details, so each one should link somewhere",
    why: "Each promise is a small white card that opens the page with the details (delivery prices, warranty terms, the swap form, branch map). People who doubt a claim can check it in one tap, which builds more trust than the claim alone.",
    html: `<ul class="w">${four.map((p) => `<li><a href="#"><span class="b">${ic(p.i, 20, 1.8)}</span><p><b>${p.t}</b><small>${p.s}</small></p>${ic("right", 16, 2.2)}</a></li>`).join("")}</ul>`,
    css: `
.d4 ul{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding-block:6px 4px}
.d4 a{display:flex;gap:12px;align-items:center;height:100%;padding:14px 16px;border:1px solid #e7eaf1;border-radius:16px;background:#fff;transition:border-color .2s,box-shadow .2s}
.d4 a:hover{border-color:#0e7fc0;box-shadow:0 10px 24px -18px #0e7fc0}
.d4 .b{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#e1f1fb;color:#0e7fc0}
.d4 p{flex:1}.d4 b{display:block;font-size:14px}.d4 small{display:block;font-size:12.5px;color:#5f6880}.d4 a>.ic:last-child{color:#9aa3b5}
@container (max-width:700px){.d4 ul{grid-template-columns:1fr 1fr;gap:10px;padding-block:4px}.d4 a{flex-direction:column;align-items:flex-start;gap:8px;padding:12px}.d4 a>.ic:last-child{display:none}.d4 b{font-size:13px;line-height:1.25}.d4 small{font-size:11.5px}}`,
  },
  {
    id: "ticker",
    name: "Moving Ticker",
    refs: "Currys, Argos and Gymshark: a slim line of promises that slides slowly sideways",
    why: "The slimmest option: one 46px line that carries all six promises, so the hero keeps almost all the height. It pauses when the pointer is on it and stays still for people who turn off animations. Best if you want the hero to dominate.",
    html: `<div class="tk" aria-label="Why shop with techassure"><div class="run">${[0, 1].map((k) => `<ul${k ? ' aria-hidden="true"' : ""}>${P.map((p) => `<li>${ic(p.i, 17, 2)}<b>${p.short}</b></li>`).join("")}</ul>`).join("")}</div></div>`,
    css: `
.d5 .tb{background:#0e7fc0;color:#fff;overflow:hidden}.d5 .tk{overflow:hidden;mask:linear-gradient(90deg,#0000,#000 4%,#000 96%,#0000)}
.d5 .run{display:flex;width:max-content;animation:tick 40s linear infinite}.d5 .tk:hover .run{animation-play-state:paused}
.d5 ul{display:flex;gap:0;padding:0;margin:0}.d5 li{display:flex;gap:8px;align-items:center;height:46px;padding:0 28px;font-size:14px;white-space:nowrap}
.d5 li::after{content:"";width:5px;height:5px;border-radius:50%;background:#ffffff80;margin-left:28px}
@keyframes tick{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.d5 .run{animation:none;width:auto}.d5 .run ul+ul{display:none}.d5 ul{flex-wrap:wrap;justify-content:center}}
@container (max-width:700px){.d5 li{height:40px;font-size:13px;padding:0 18px}.d5 li::after{margin-left:18px}.d5 .run{animation-duration:30s}}`,
  },
  {
    id: "numbers",
    name: "Proof in Numbers",
    refs: "Back Market and Swappa: short, checkable figures instead of slogans (warranty length, battery health, delivery time)",
    why: "Numbers are harder to doubt than words like 'quality'. Every figure here is a real promise from your policies, not a made-up sales count. The big digits also break up a page that is otherwise all product photos.",
    html: `<ul class="w">${[
      ["1 yr", "warranty on new devices"],
      ["85%+", "battery on every UK used phone"],
      ["Same day", `delivery in Accra, free over ${free}`],
      ["2", "branches: UPSA Accra & KNUST Kumasi"],
    ].map(([n, s]) => `<li><b>${n}</b><small>${s}</small></li>`).join("")}</ul>`,
    css: `
.d6 .tb{background:#fff;border-block:1px solid #e7eaf1}.d6 ul{display:grid;grid-template-columns:repeat(4,1fr);padding-block:0}
.d6 li{display:grid;gap:2px;padding:18px 24px}.d6 li+li{border-left:1px solid #e7eaf1}.d6 li:first-child{padding-left:0}
.d6 b{font-size:30px;line-height:1;font-weight:800;letter-spacing:-.02em;color:#0e7fc0}.d6 small{font-size:13px;color:#5f6880;max-width:24ch}
@container (max-width:700px){.d6 ul{grid-template-columns:1fr 1fr}.d6 li{padding:14px 12px}.d6 li:nth-child(odd){padding-left:0;border-left:0}.d6 li:nth-child(n+3){border-top:1px solid #e7eaf1}.d6 b{font-size:24px}.d6 small{font-size:12px}}`,
  },
  {
    id: "pay",
    name: "Promises + Payment",
    refs: "Jumia and Melcom (payment marks under the promises) and Paystack's checkout guidance: showing local payment options early reduces drop-off",
    why: "Many Ghanaian buyers decide whether to trust a shop by how they can pay. Showing MoMo, Telecel Cash, card and pay-on-delivery right under the hero answers that before they even pick a phone.",
    html: `<div class="w"><ul>${[P[0], P[1], P[4]].map((p) => `<li>${ic(p.i, 20, 1.8)}<p><b>${p.t}</b><small>${p.s}</small></p></li>`).join("")}</ul><div class="pay"><small>Pay with</small><div class="marks">${payMarks}<span class="pm pm-cod">Pay on delivery</span></div></div></div>`,
    css: `
${payCss(".d7")}
.d7 .pm-cod{background:#0d1324;color:#fff}
.d7 .tb{background:#f2f3f5}.d7 .w{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:28px;align-items:center;padding-block:16px}
.d7 ul{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:0;padding:0}.d7 li{display:flex;gap:10px;align-items:center}.d7 li .ic{color:#0e7fc0;flex:none}
.d7 b{display:block;font-size:14px}.d7 li small{display:block;font-size:12.5px;color:#5f6880}
.d7 .pay{display:grid;gap:6px;padding-left:24px;border-left:1px solid #dfe3ea}.d7 .pay>small{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#5f6880}.d7 .marks{display:flex;gap:6px;flex-wrap:wrap}
@container (max-width:700px){.d7 .w{grid-template-columns:1fr;gap:12px;padding-block:14px}.d7 ul{grid-template-columns:1fr;gap:10px}.d7 li small{display:inline;margin-left:4px}.d7 li b{display:inline}.d7 li p{font-size:13px}.d7 .pay{padding:12px 0 0;border-left:0;border-top:1px solid #dfe3ea}}`,
  },
  {
    id: "visit",
    name: "Visit or Chat",
    refs: "Franko Trading and Telefonika (Ghana): they put their branches and WhatsApp up front, because buyers trust a shop they can walk into",
    why: "For an expensive phone, the strongest proof is a real shop with a real person. This shows both branches with their hours, plus a WhatsApp button, next to the two promises people ask about most.",
    html: `<div class="w"><div class="br"><span class="b">${ic("pin", 20, 1.8)}</span><p><b>Accra · UPSA</b><small>Opposite Sel Filling Station</small></p></div><div class="br"><span class="b">${ic("pin", 20, 1.8)}</span><p><b>Kumasi · KNUST</b><small>Ayeduase Gate</small></p></div><p class="hrs">${ic("clock", 16, 2)} Mon – Sat, 9am – 7pm</p><ul><li>${ic("shield", 17, 2)} 1-year warranty</li><li>${ic("hand", 17, 2)} Inspect before you pay</li></ul><a href="#" class="wa">${ic("chat", 18, 2)} Chat on WhatsApp</a></div>`,
    css: `
.d8 .tb{background:#f2f3f5}.d8 .w{display:flex;gap:22px;align-items:center;padding-block:16px}
.d8 .br{display:flex;gap:10px;align-items:center}.d8 .b{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#0d1324;color:#fff}
.d8 b{display:block;font-size:14px}.d8 small{display:block;font-size:12.5px;color:#5f6880}
.d8 .hrs{display:flex;gap:6px;align-items:center;margin:0;font-size:13px;color:#5f6880;padding-left:22px;border-left:1px solid #dfe3ea}
.d8 ul{display:flex;gap:18px;margin:0 0 0 auto;padding:0;font-size:13.5px;font-weight:600}.d8 ul li{display:flex;gap:6px;align-items:center}.d8 ul .ic{color:#0e7fc0}
.d8 .wa{display:inline-flex;gap:8px;align-items:center;background:#25d366;color:#05301a!important;font-weight:700;font-size:14px;padding:11px 16px;border-radius:12px;white-space:nowrap}
@container (max-width:700px){.d8 .w{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-block:14px}.d8 .b{width:32px;height:32px}.d8 .b .ic{width:16px;height:16px}.d8 b{font-size:13px}.d8 small{font-size:11px}.d8 .hrs{grid-column:1/-1;padding:0;border:0;font-size:12px}.d8 ul{grid-column:1/-1;margin:0;gap:14px;font-size:12.5px}.d8 .wa{grid-column:1/-1;justify-content:center}}`,
  },
];

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  return `<img class="ctx" src="img/${k}-top.jpg" alt="Live site: header and hero"><section class="tb" aria-label="Why shop with techassure">${d.html}</section><img class="ctx" src="img/${k}-below.jpg" alt="Live site: category cards">`;
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure trust bar designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* Review board for 8 trust bar designs.
   Each design sits between real screenshots of the live home page (above: header + hero,
   below: category cards), at true 1440px desktop size (scaled to fit) and on a 390px phone. */
:root{color-scheme:light dark;--bg:light-dark(#eef1f5,#0f1218);--card:light-dark(#fff,#181c24);--fg:light-dark(#12141c,#eceef4);--mute:light-dark(#5d6475,#9aa2b6);--line:light-dark(#dfe2ea,#2a2f3b);--acc:light-dark(#0e7fc0,#4fc3f0)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 "DM Sans",system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;cursor:pointer}
.pick{position:sticky;top:0;z-index:40;background:var(--card);border-bottom:1px solid var(--line)}
.pick .in{display:flex;gap:14px;align-items:center;padding:10px max(16px,3vw);overflow-x:auto;scrollbar-width:thin}
.pick strong{flex:none;white-space:nowrap;font-size:14px}.pick strong span{color:var(--mute);font-weight:500}
.pick a{flex:none;display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:13px;color:var(--fg);text-decoration:none;white-space:nowrap}
.pick a b{color:var(--mute)}.pick a[aria-current=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}.pick a[aria-current=true] b{color:inherit;opacity:.7}
.brief{max-width:1320px;margin:0 auto;padding:22px max(16px,3vw) 10px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:start}
.brief .no{font-size:42px;line-height:1;font-weight:800;color:var(--acc)}.brief h1{font-size:28px;line-height:1.1;margin:0}
.brief p{margin:6px 0 0;color:var(--mute);max-width:80ch}.brief .refs{color:var(--fg);font-size:14px}.brief .refs span{color:var(--mute)}
.navb{display:flex;gap:6px}.nb{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:9px 12px;font-size:13px;min-height:40px}
.label{max-width:1320px;margin:0 auto;padding:6px max(16px,3vw);font-size:13px;color:var(--mute);font-weight:600}
.stagebox{max-width:1320px;margin:0 auto 10px;padding:0 max(16px,3vw)}
.fit{border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -30px #0008}
.frame{container-type:inline-size;position:relative;background:#fff;color:#0d1324;font-family:"DM Sans",system-ui,sans-serif}
.fit .frame{width:1440px;zoom:var(--z,1)}
.row2{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:410px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:410px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{width:390px;height:780px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}
/* inside the sample */
.frame .ctx{display:block;width:100%;height:auto}
.frame a{color:inherit;text-decoration:none}.frame ul{list-style:none;margin:0;padding:0}.frame p{margin:0}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .w{max-width:1400px;margin:0 auto;padding-inline:36px}.frame ul.w{padding-left:36px;padding-right:36px}
@container (max-width:700px){.frame .w,.frame ul.w{padding-inline:16px}}
${D.map((d) => d.css).join("\n")}
@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick" aria-label="Choose a trust bar design"><div class="in"><strong>techassure <span>· trust bar</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide: the first screen of the home page, with the new trust bar under the hero (header, hero and categories are screenshots of the live site)</p>
  <div class="stagebox"><div class="fit"><div class="frame d${i + 1}">${view(d, false)}</div></div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone, scrolled to the trust bar (scroll inside it)</p><div class="phone"><div class="frame d${i + 1}">${view(d, true)}</div></div></div>
  <div class="notes"><h2>What it says, and why it's true</h2><ul><li><b>Delivery:</b> same-day in Accra and free over ${free} (your delivery settings), courier to other regions.</li><li><b>Warranty:</b> 1 year on new devices (your warranty policy).</li><li><b>UK used:</b> battery 85%+, Face ID, cameras, speakers and network tested before sale.</li><li><b>Pay:</b> MoMo, Telecel Cash, card, or pay on pickup/delivery after inspecting the device.</li><li><b>Branches:</b> UPSA Accra and KNUST Kumasi, Mon – Sat 9am – 7pm.</li><li>Each promise links to the page with the details when built.</li></ul></div></div>
</section>`).join("\n")}
<script>
{
  const ids = ${JSON.stringify(D.map((d) => d.id))};
  const fit = () => document.querySelectorAll(".fit").forEach((f) => f.style.setProperty("--z", f.clientWidth / 1440));
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    fit();
    // Phones open scrolled to just above the trust bar, which sits below the phone's first screen.
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { const tb = f.querySelector(".tb"); f.scrollTop = tb.offsetTop - 300; });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    if (e.target.closest(".frame a")) e.preventDefault();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  window.addEventListener("resize", fit);
  show(location.hash.slice(1), false);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} designs, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
