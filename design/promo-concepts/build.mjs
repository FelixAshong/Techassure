// Builds index.html: 6 live designs for the home page "Exclusive Deals + newsletter" pair
// (between the Swap & save banner and the footer). Deals, prices, the coupon, Instagram handle and
// WhatsApp number all come from the mock database and src/lib/store-info.ts.
// Run: node design/promo-concepts/build.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "../../node_modules/sharp/lib/index.js";
import { ic as baseIc } from "../homepage-concepts/ui.mjs";

const own = {
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
};
const ic = (name, size = 20, stroke = 2) => own[name] ? `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${own[name]}</svg>` : baseIc(name, size, stroke);
/* WhatsApp-style mark: a filled speech bubble with a handset, drawn here (no logo file). */
const wa = (size = 22) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path fill="#fff" d="M9.1 7.2c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.6 1 1.4 1.9 2.5 2.5.2.1.4.1.5 0l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.3.3.6-.1.9-.9 1.6-1.8 1.7-2.9.3-6.6-3.1-6.8-6-.1-1 .5-1.9 1.4-2.1z"/></svg>`;

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
mkdirSync(path.join(here, "img"), { recursive: true });
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
const info = readFileSync(path.join(root, "src/lib/store-info.ts"), "utf8");
const pick = (k) => info.match(new RegExp(`${k}: "([^"]+)"`))[1];
const STORE = { ig: pick("instagramHandle"), phone: pick("phoneDisplay"), wa: pick("whatsapp") };
copyFileSync(path.join(root, "public/images/logo-mark.png"), path.join(here, "img/logo-icon.png"));
const ghs = (n) => `GH₵${n.toLocaleString("en-GH")}`;

/** Product photo, trimmed to the product so it can stand on a floor or sit in a tile. */
const shots = [];
const timg = (p) => {
  const f = path.basename(p).replace(/\.png$/, "-t.png");
  shots.push(sharp(path.join(root, "public", p)).trim().toFile(path.join(here, "img", f)));
  return `img/${f}`;
};

/* ---------- real data ---------- */
const live = db.products.filter((p) => p.status !== "draft" && p.variants.some((v) => v.stock > 0));
const card = (p) => {
  const vs = p.variants.filter((v) => v.stock > 0);
  const d = vs.filter((v) => v.compareAtPrice).sort((a, b) => b.compareAtPrice / b.price - a.compareAtPrice / a.price)[0];
  const v = d ?? [...vs].sort((a, b) => a.price - b.price)[0];
  return { name: p.name, short: p.name.replace(/^Samsung /, ""), price: v.price, was: v.compareAtPrice, off: v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0, photo: timg(p.images[0]) };
};
const deals = live.map(card).filter((c) => c.off).sort((a, b) => b.off - a.off).slice(0, 6);
const C = db.coupons.find((c) => c.code === "WELCOME100");
const coupon = { code: C.code, value: C.value, min: C.minSubtotal };
await Promise.all(shots);

/* ---------- shared pieces ---------- */
const form = (btn = "Subscribe", cls = "") => `<form class="nf ${cls}" onsubmit="return false"><input type="email" placeholder="Enter your email" aria-label="Email address"><button type="submit">${btn}</button></form>`;
const tick = (t) => `<li>${ic("check", 16, 2.6)} ${t}</li>`;
const perks = `<ul class="pk">${tick("New stock the day it lands")}${tick("Swap prices and price drops")}${tick("No spam, unsubscribe any time")}</ul>`;

/* Shared: the pair grid, the newsletter card and the email form. ".dq" becomes .d-<id>. */
const base = `.dq .pr2{display:grid;grid-template-columns:1.15fr 1fr;gap:18px}
.dq .cardx{position:relative;overflow:hidden;border-radius:20px;padding:30px 34px}
.dq .cardx h2{margin:0 0 8px;font-size:30px;font-weight:800;line-height:1.08;letter-spacing:-.01em}.dq .cardx>p,.dq .cardx .lead{font-size:15px;max-width:44ch}
.dq .k{display:inline-flex;gap:6px;align-items:center;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:8px}
.dq .btn{margin-top:18px;border-radius:10px;padding:12px 20px;font-size:15px}
.dq .btn.w{background:#fff;color:#0d1324}.dq .btn.ink{background:#0d1324;color:#fff}
.dq .news{background:#f2f5f8}.dq .news .k{color:#0e7fc0}.dq .news>p{color:#5f6880}
.dq .nf{display:flex;margin-top:18px;max-width:470px;border:1.5px solid #d5dbe4;border-radius:12px;overflow:hidden;background:#fff}
.dq .nf input{flex:1;border:0;padding:14px 16px;font:inherit;font-size:15px;outline:0;background:transparent;color:#0d1324}
.dq .nf button{border:0;background:#0e7fc0;color:#fff;font-weight:700;padding:0 22px;font-size:15px}
.dq .pk{display:grid;gap:6px;margin-top:16px;font-size:14px;color:#3d4556}.dq .pk li{display:flex;gap:8px;align-items:center}.dq .pk .ic{color:#16a34a}
.dq .fine{margin-top:10px;font-size:12px;color:#7a8399}
@container (max-width:700px){.dq .pr2{grid-template-columns:1fr}.dq .cardx{padding:22px 20px}.dq .cardx h2{font-size:24px}.dq .nf button{padding:0 16px}}`;

const room = (p, tag = true) => `<div class="it"><img src="${p.photo}" alt="" class="sp"><img src="${p.photo}" alt="" class="rf">${tag ? `<span class="tag"><b>${ghs(p.price)}</b><s>${ghs(p.was)}</s></span>` : ""}</div>`;

const D = [
  {
    id: "floor",
    name: "Deals on the Floor",
    refs: "Your new Flash offers card (design 02) and Samsung.com promo tiles: products standing on a floor with a soft reflection",
    why: "Matches the Flash offers card you just chose: Exclusive Deals becomes a deep blue room with three real deals standing on the floor, each with a red price tag. The sign-up card stays light, with three plain reasons to subscribe.",
    html: () => `<div class="pr2"><div class="cardx ex"><span class="k">${ic("gift", 15)} Exclusive deals</span><h2>This week's best prices</h2><p>New drops every week, posted first on ${STORE.ig}.</p><div class="floor">${deals.slice(0, 3).map((p) => room(p)).join("")}</div><a href="#" class="btn w">Shop all deals ${ic("arrow", 16)}</a></div><div class="cardx news"><span class="k">${ic("mail", 15)} Newsletter</span><h2>Get the latest tech &amp; deals</h2><p>New stock and swap prices in your inbox.</p>${perks}${form()}</div></div>`,
    css: base + `
.dq .ex{color:#fff;background:linear-gradient(0deg,#0a2d57 0,#165596 134px,#0d3b70 134px,#0a2f5c 100%)}.dq .ex .k{color:#7fd6ff}.dq .ex>p{opacity:.8}
.dq .floor{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;height:190px;margin-top:14px}
.dq .it{position:relative}.dq .it img{position:absolute;left:50%;transform:translateX(-50%);max-width:92%;height:120px;width:auto;object-fit:contain}
.dq .sp{bottom:0;z-index:1;filter:drop-shadow(0 6px 6px rgba(0,0,0,.4))}
.dq .rf{top:100%;transform:translateX(-50%) scaleY(-1)!important;opacity:.2;-webkit-mask:linear-gradient(to top,#000,transparent 40%);mask:linear-gradient(to top,#000,transparent 40%)}
.dq .tag{position:absolute;z-index:2;left:50%;bottom:-38px;transform:translateX(-50%);display:grid;justify-items:center;width:max-content;background:#e5484d;color:#fff;border-radius:6px;padding:3px 10px;font-size:13px;box-shadow:0 4px 8px -3px #0008}.dq .tag s{font-size:11px;opacity:.8}
.dq .ex .btn{margin-top:58px}
@container (max-width:700px){.dq .floor{height:150px}.dq .it img{height:90px}.dq .tag{font-size:11px;padding:2px 6px}}`,
  },
  {
    id: "coupon",
    name: "Welcome Coupon",
    refs: "Jumia, AliExpress and Temu coupon tickets: a ticket with notched sides, a dashed tear line and a copy-code button",
    why: `Uses your real coupon ${coupon.code}: ${ghs(coupon.value)} off orders over ${ghs(coupon.min)}. The left card is a ticket people recognise from shopping apps, with a one-tap copy button; the right card asks for an email so they get the next one.`,
    html: () => `<div class="pr2"><div class="cardx ex"><div class="tk"><div class="tl"><span class="k">${ic("tag", 15)} Exclusive deal</span><b class="amt">${ghs(coupon.value)} <small>OFF</small></b><p>on orders over ${ghs(coupon.min)}</p></div><div class="tr"><span>Use code</span><code>${coupon.code}</code><button type="button" class="cp">${ic("copy", 15)} Copy code</button></div></div><p class="sub">More deals every week on ${STORE.ig}. <a href="#">Shop deals ${ic("arrow", 14)}</a></p></div><div class="cardx news"><span class="k">${ic("mail", 15)} Newsletter</span><h2>Be first for the next code</h2><p>New stock, price drops and member codes by email.</p>${form("Get deals")}<p class="fine">No spam. Unsubscribe any time.</p></div></div>`,
    css: base + `
.dq .ex{background:linear-gradient(135deg,#0e7fc0,#0a4f86);display:grid;align-content:center;gap:16px}
.dq .tk{position:relative;display:grid;grid-template-columns:1.3fr 1fr;background:#fff;border-radius:16px;color:#0d1324;-webkit-mask:radial-gradient(circle 14px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 14px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 14px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 14px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat}
.dq .tl{padding:22px 26px}.dq .tl .k{color:#e5484d}.dq .amt{display:block;font-size:52px;font-weight:900;line-height:1;letter-spacing:-.03em;color:#e5484d}.dq .amt small{font-size:22px}.dq .tl p{color:#5f6880;margin-top:6px}
.dq .tr{display:grid;align-content:center;justify-items:center;gap:6px;padding:18px;border-left:2px dashed #d5dbe4;text-align:center}.dq .tr span{font-size:13px;color:#5f6880}
.dq .tr code{font:800 20px/1 "DM Sans",monospace;letter-spacing:.08em;border:1.5px dashed #0e7fc0;border-radius:8px;padding:8px 12px;color:#0e7fc0;background:#eef7fd}
.dq .cp{display:inline-flex;gap:6px;align-items:center;border:0;border-radius:8px;background:#0d1324;color:#fff;padding:9px 14px;font-weight:700;font-size:14px}
.dq .sub{color:#fff;opacity:.9;font-size:14px}.dq .sub a{display:inline-flex;gap:4px;align-items:center;font-weight:700;text-decoration:underline!important}
@container (max-width:700px){.dq .tk{grid-template-columns:1fr}.dq .tr{border-left:0;border-top:2px dashed #d5dbe4}.dq .amt{font-size:42px}}`,
  },
  {
    id: "whatsapp",
    name: "WhatsApp Deals",
    refs: "Franko Trading, Telefonika and other Ghana phone shops that send deals on WhatsApp: a chat bubble showing a real offer",
    why: "Most of your customers already talk to you on WhatsApp. The left card shows a deal the way it arrives in WhatsApp, as a message with the product photo and price, with a green button to start a chat. The right card keeps email for people who prefer it.",
    html: () => {
      const p = deals[0];
      return `<div class="pr2"><div class="cardx ex"><div class="cp1"><span class="k">${wa(16)} Exclusive deals on WhatsApp</span><h2>Deals straight to your phone</h2><p>Message us and we'll send this week's best prices, plus swap quotes.</p><a href="#" class="btn wa">${wa(18)} Chat on WhatsApp</a><p class="num">${STORE.phone}</p></div><div class="chat"><div class="bar">${wa(18)} <b>techassure</b><small>online</small></div><div class="msg"><img src="${p.photo}" alt=""><p><b>${p.name}</b><br>Now ${ghs(p.price)} <s>${ghs(p.was)}</s> · ${p.off}% off this week. Tested, 1-year warranty. Reply YES to reserve.</p><time>10:24 ✓✓</time></div></div></div><div class="cardx news"><span class="k">${ic("mail", 15)} Newsletter</span><h2>Prefer email?</h2><p>New stock and swap prices in your inbox. No spam.</p>${perks}${form()}</div></div>`;
    },
    css: base + `
.dq .ex{display:grid;grid-template-columns:1fr 250px;gap:20px;align-items:center;background:#e9f7ef}
.dq .ex .k{color:#128c4a}.dq .ex>div>p{color:#3d4556;font-size:15px}
.dq .btn.wa{background:#25d366;color:#08311a}.dq .num{margin-top:8px;font-size:13px;color:#5f6880!important}
.dq .chat{border-radius:16px;overflow:hidden;background:#efe7dd;box-shadow:0 18px 30px -18px #0006}
.dq .bar{display:flex;gap:8px;align-items:center;background:#075e54;color:#fff;padding:10px 12px;font-size:14px}.dq .bar small{margin-left:auto;opacity:.7;font-size:11px}
.dq .msg{margin:12px;background:#fff;border-radius:4px 12px 12px 12px;padding:8px;font-size:12.5px;line-height:1.4;color:#1a1f2b;box-shadow:0 1px 1px #0002}
.dq .msg img{display:block;width:100%;height:120px;object-fit:contain;background:linear-gradient(160deg,#dff1fb,#bfe0f5);border-radius:8px;padding:8px;margin-bottom:6px}
.dq .msg s{color:#7a8399}.dq .msg time{display:block;text-align:right;font-size:10px;color:#7a8399}
@container (max-width:700px){.dq .ex{grid-template-columns:1fr}.dq .chat{max-width:300px}}`,
  },
  {
    id: "insta",
    name: "Instagram Drops",
    refs: "Shop pages with an Instagram strip (Apple resellers, Jiji sellers): a profile header with a Follow button over a grid of posts",
    why: `Your deals go up on ${STORE.ig} first, so the left card looks like your Instagram profile: avatar, handle, a Follow button and six real deal posts with price stickers. Tapping a post opens the product here. The right card is the email sign-up.`,
    html: () => `<div class="pr2"><div class="cardx ex"><div class="prof"><span class="av"><img src="img/logo-icon.png" alt=""></span><div><b>${STORE.ig}</b><small>Exclusive deals, posted first here</small></div><a href="#" class="btn fol">${ic("instagram", 16)} Follow</a></div><div class="grid">${deals.slice(0, 6).map((p) => `<a href="#" class="post"><img src="${p.photo}" alt=""><span>${ghs(p.price)}</span><em>-${p.off}%</em></a>`).join("")}</div><a href="#" class="more">Shop all deals ${ic("arrow", 15)}</a></div><div class="cardx news"><span class="k">${ic("mail", 15)} Newsletter</span><h2>Get the latest tech &amp; deals</h2><p>Not on Instagram? Get the same drops by email.</p>${perks}${form()}</div></div>`,
    css: base + `
.dq .ex{background:#fff;border:1.5px solid #e3e7ee}
.dq .prof{display:flex;gap:12px;align-items:center}.dq .prof b{display:block;font-size:16px}.dq .prof small{color:#5f6880;font-size:13px}
.dq .av{width:48px;height:48px;border-radius:50%;padding:2px;background:conic-gradient(#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#feda75)}.dq .av img{width:100%;height:100%;border-radius:50%;background:#fff;object-fit:contain;padding:6px;border:2px solid #fff}
.dq .btn.fol{margin:0 0 0 auto;background:#0e7fc0;padding:9px 16px}
.dq .grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:16px}
.dq .post{position:relative;aspect-ratio:1;border-radius:6px;background:radial-gradient(120% 95% at 50% 30%,#1ba6cc,#1670ad 38%,#233f8a 66%,#2a2a6e);display:grid;place-items:center;overflow:hidden}
.dq .post img{width:70%;height:70%;object-fit:contain;filter:drop-shadow(0 8px 8px #0006)}
.dq .post span{position:absolute;left:6px;bottom:6px;background:#fff;color:#0d1324;border-radius:4px;padding:1px 6px;font-size:12px;font-weight:800}
.dq .post em{position:absolute;right:6px;top:6px;background:#e5484d;color:#fff;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:800;font-style:normal}
.dq .more{display:inline-flex;gap:6px;align-items:center;margin-top:14px;font-weight:700;color:#0e7fc0}
@container (max-width:700px){.dq .grid{grid-template-columns:repeat(3,1fr);gap:4px}.dq .post span{font-size:10px}}`,
  },
  {
    id: "band",
    name: "One Sign-up Band",
    refs: "Best Buy, Currys and Argos: a single full-width deals sign-up band just above the footer",
    why: "Puts both jobs in one clear band instead of two boxes: a strong headline, the email form in the middle, and quick links to Instagram and WhatsApp on the right. Below it, a slim strip of this week's three best deals links into the shop.",
    html: () => `<div class="band"><div class="bl"><span class="k">${ic("gift", 15)} Exclusive deals for you</span><h2>Hear about price drops first</h2><p>New stock, swap prices and member-only deals. No spam.</p></div><div class="bm">${form("Sign up")}<p class="fine">Or follow us: <a href="#">${ic("instagram", 14)} ${STORE.ig}</a> <a href="#">${wa(14)} WhatsApp</a></p></div></div><div class="strip">${deals.slice(0, 3).map((p) => `<a href="#" class="sd"><img src="${p.photo}" alt=""><span><b>${p.short}</b><small><s>${ghs(p.was)}</s> ${ghs(p.price)}</small></span><em>-${p.off}%</em></a>`).join("")}<a href="#" class="all">All deals ${ic("arrow", 15)}</a></div>`,
    css: base + `
.dq .band{display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:center;border-radius:20px 20px 0 0;padding:34px 40px;color:#fff;background:linear-gradient(110deg,#073f6b,#0e7fc0 60%,#1aa3e0)}
.dq .band h2{margin:0 0 6px;font-size:32px;font-weight:800}.dq .band .k{color:#bfe9ff}.dq .band p{opacity:.85}
.dq .band .nf{border:0;max-width:none}.dq .band .nf button{background:#0d1324}
.dq .band .fine{color:#dceffc;font-size:13px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.dq .band .fine a{display:inline-flex;gap:5px;align-items:center;font-weight:700;color:#fff}
.dq .strip{display:grid;grid-template-columns:repeat(3,1fr) auto;gap:12px;align-items:center;padding:14px 18px;border:1.5px solid #e3e7ee;border-top:0;border-radius:0 0 20px 20px}
.dq .sd{display:flex;gap:10px;align-items:center;border-radius:12px;padding:6px 10px 6px 6px;background:#f2f5f8;position:relative}.dq .sd img{width:54px;height:54px;object-fit:contain;background:#fff;border-radius:8px;padding:4px}
.dq .sd b{display:block;font-size:14px}.dq .sd small{font-size:13px;font-weight:700;color:#0e7fc0}.dq .sd s{color:#7a8399;font-weight:400;margin-right:4px}
.dq .sd em{margin-left:auto;font-style:normal;background:#e5484d;color:#fff;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:800}
.dq .all{display:inline-flex;gap:6px;align-items:center;font-weight:700;color:#0e7fc0;white-space:nowrap}
@container (max-width:700px){.dq .band{grid-template-columns:1fr;gap:12px;padding:24px 20px}.dq .band h2{font-size:24px}.dq .strip{grid-template-columns:1fr;padding:12px}}`,
  },
  {
    id: "classic",
    name: "Classic Promo Pair",
    refs: "The store templates you liked earlier (TechNova, QuickStore): a bold promo card with a product, next to a simple subscribe card",
    why: "The closest to what you have now, done properly: the purple card becomes your blue with a real deal product standing on a round base, a red % badge and a clear button. The sign-up card gets a proper heading, an envelope mark and the form on one line.",
    html: () => {
      const p = deals[0];
      return `<div class="pr2"><div class="cardx ex"><div><span class="k">${ic("gift", 15)} Exclusive deals for you</span><h2>${p.short}<br>now ${ghs(p.price)}</h2><p>Was ${ghs(p.was)}. Weekly drops on tested phones, posted first on ${STORE.ig}.</p><a href="#" class="btn w">Shop deals ${ic("arrow", 16)}</a></div><div class="disc"><img src="${p.photo}" alt=""></div><span class="bdg">${p.off}%<br><small>OFF</small></span></div><div class="cardx news"><span class="env">${ic("mail", 26, 1.8)}</span><h2>Get the latest tech &amp; deals</h2><p>New stock and swap prices in your inbox. No spam.</p>${form()}</div></div>`;
    },
    css: base + `
.dq .ex{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;color:#fff;background:linear-gradient(120deg,#0a3f73,#0e7fc0)}.dq .ex .k{color:#bfe9ff}.dq .ex p{opacity:.85;font-size:15px}
.dq .disc{position:relative;width:220px;height:220px;display:grid;justify-items:center;align-items:end}
.dq .disc::before{content:"";position:absolute;left:6%;right:6%;bottom:4px;height:50px;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#fff,#d9e6f2 70%);box-shadow:0 14px 20px -10px #000a,inset 0 -3px 0 #b9cbe0}
.dq .disc img{position:relative;z-index:1;max-height:176px;max-width:210px;margin-bottom:26px;filter:drop-shadow(0 8px 8px #0006)}
.dq .bdg{position:absolute;z-index:3;right:20px;top:18px;width:68px;height:68px;border-radius:50%;display:grid;place-items:center;text-align:center;background:#e5484d;color:#fff;font-weight:900;font-size:17px;line-height:1;box-shadow:0 8px 18px -6px #e5484d99}.dq .bdg small{font-size:11px}
.dq .env{display:grid;place-items:center;width:54px;height:54px;border-radius:14px;background:#0e7fc0;color:#fff;margin-bottom:14px;box-shadow:0 10px 18px -10px #0e7fc0}
@container (max-width:700px){.dq .ex{grid-template-columns:1fr}.dq .disc{margin:0 auto;width:190px;height:190px}.dq .disc img{max-height:140px}.dq .ex h2{padding-right:70px}.dq .bdg{width:58px;height:58px;font-size:15px;right:14px;top:14px}}`,
  },
];

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  return `<img class="ctx" src="img/${k}-above.jpg" alt="Live site: Swap and save banner"><section class="sec"><div class="w">${d.html()}</div></section><img class="ctx" src="img/${k}-below.jpg" alt="Live site: footer">`;
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure exclusive deals and newsletter designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* Review board for 6 "Exclusive Deals + newsletter" designs, live at 1440px desktop and 390px phone. */
:root{color-scheme:light dark;--bg:light-dark(#eef1f5,#0f1218);--card:light-dark(#fff,#181c24);--fg:light-dark(#12141c,#eceef4);--mute:light-dark(#5d6475,#9aa2b6);--line:light-dark(#dfe2ea,#2a2f3b);--acc:light-dark(#0e7fc0,#4fc3f0)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 "DM Sans",system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;cursor:pointer}
.pick-nav{position:sticky;top:0;z-index:40;background:var(--card);border-bottom:1px solid var(--line)}
.pick-nav .in{display:flex;gap:14px;align-items:center;padding:10px max(16px,3vw);overflow-x:auto;scrollbar-width:thin}
.pick-nav strong{flex:none;white-space:nowrap;font-size:14px}.pick-nav strong span{color:var(--mute);font-weight:500}
.pick-nav a{flex:none;display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:13px;color:var(--fg);text-decoration:none;white-space:nowrap}
.pick-nav a b{color:var(--mute)}.pick-nav a[aria-current=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}.pick-nav a[aria-current=true] b{color:inherit;opacity:.7}
.brief{max-width:1320px;margin:0 auto;padding:22px max(16px,3vw) 10px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:start}
.brief .no{font-size:42px;line-height:1;font-weight:800;color:var(--acc)}.brief h1{font-size:28px;line-height:1.1;margin:0}
.brief p{margin:6px 0 0;color:var(--mute);max-width:80ch}.brief .refs{color:var(--fg);font-size:14px}.brief .refs span{color:var(--mute)}
.navb{display:flex;gap:6px}.nb{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:9px 12px;font-size:13px;min-height:40px}
.label{max-width:1320px;margin:0 auto;padding:6px max(16px,3vw);font-size:13px;color:var(--mute);font-weight:600}
.stagebox{max-width:1320px;margin:0 auto 10px;padding:0 max(16px,3vw)}
.fit{border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -30px #0008}
.frame{container-type:inline-size;position:relative;background:#fff;color:#0d1324;font-family:"DM Sans",system-ui,sans-serif}
.fit .frame{width:1440px;zoom:var(--z,1)}
.row2x{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:410px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:410px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{width:390px;height:780px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}
/* inside the sample: the site's tokens */
.frame .ctx{display:block;width:100%;height:auto}
.frame a{color:inherit;text-decoration:none}.frame p{margin:0}.frame ul{margin:0;padding:0;list-style:none}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .w{max-width:1400px;margin:0 auto;padding-inline:36px}.frame .sec{padding:44px 0}
.frame h2{margin:12px 0 14px;font-size:50px;font-weight:800;line-height:1.02;letter-spacing:-.02em}.frame h2 span{display:block;color:#0e7fc0}
.frame .kick{display:inline-flex;gap:8px;align-items:center;color:#0e7fc0;font-weight:700;font-size:15px}
.frame .sum{color:#5f6880;font-size:17px;max-width:46ch;margin-bottom:22px}
.frame .pr{display:flex;align-items:baseline;gap:12px;margin-bottom:22px}.frame .pr b{font-size:36px;font-weight:800;letter-spacing:-.02em}.frame .pr s{color:#7a8399;font-size:17px}
.frame .ctas{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px}
.frame .btn{display:inline-flex;gap:10px;align-items:center;border:1.5px solid transparent;border-radius:12px;padding:14px 26px;font-size:17px;font-weight:700;background:#0e7fc0;color:#fff}
.frame .btn.line{background:#fff;color:#0d1324;border-color:#dfe3ea}
.frame .flags{display:flex;flex-wrap:wrap;gap:10px 24px;font-size:15px;font-weight:600}.frame .flags li{display:flex;gap:6px;align-items:center}.frame .flags .ic{color:#0e7fc0}
.frame .cd{display:inline-flex;align-items:center;gap:2px;font-variant-numeric:tabular-nums;font-weight:800}.frame .cd i{font-style:normal;opacity:.6}
.frame .stk{position:absolute;right:28px;top:28px;width:120px;height:120px;border-radius:50%;background:#fff;display:grid;place-items:center;text-align:center;font-weight:800;font-size:20px;line-height:1.1;box-shadow:0 14px 30px -14px #04192c66;z-index:3}
/* the current split art (design 1) */
.frame .art{position:relative}
.frame .art img{position:absolute;object-fit:contain;filter:drop-shadow(0 24px 22px #04192c40)}
.frame .art .a1{left:6%;top:18%;height:56%}.frame .art .a2{left:30%;top:10%;height:68%;z-index:1}.frame .art .a3{left:26%;bottom:6%;height:34%;z-index:2}
.frame .split{display:grid;grid-template-columns:1.05fr 1fr;border-radius:28px;overflow:hidden;background:#f2f3f5;min-height:520px}
.frame .split .art{background:linear-gradient(105deg,transparent 0 22%,#1aa3e0 22%,#0e7fc0 60%,#073f6b)}
.frame .split .copy{padding:56px 64px}
@container (max-width:700px){.frame .w{padding-inline:16px}.frame .sec{padding:28px 0}.frame h2{font-size:30px}.frame .sum{font-size:15px}.frame .pr b{font-size:28px}.frame .btn{padding:12px 18px;font-size:15px}.frame .flags{font-size:13px;gap:8px 14px}.frame .stk{width:84px;height:84px;font-size:15px;right:14px;top:14px}
  .frame .split{grid-template-columns:1fr;min-height:0}.frame .split .art{height:280px;order:-1;background:linear-gradient(160deg,#1aa3e0,#0e7fc0 60%,#073f6b)}.frame .split .copy{padding:22px 18px 26px}}
${D.map((d) => d.css.replace(/\.dq\b/g, `.d-${d.id}`)).join("\n")}
@media (max-width:860px){.row2x{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick-nav" aria-label="Choose a design"><div class="in"><strong>techassure <span>· exclusive deals &amp; newsletter</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide, live. The Swap &amp; save banner above and the footer below are screenshots of the live site.</p>
  <div class="stagebox"><div class="fit"><div class="frame d-${d.id}">${view(d, false)}</div></div></div>
  <div class="row2x"><div><p class="label" style="padding-inline:0">Phone, scrolled to the section (scroll inside it)</p><div class="phone"><div class="frame d-${d.id}">${view(d, true)}</div></div></div>
  <div class="notes"><h2>Real data in every design</h2><ul><li><b>Deals:</b> your biggest real price drops, ${deals.slice(0, 3).map((f) => `${f.name} ${ghs(f.price)} (-${f.off}%)`).join(", ")}.</li><li><b>Coupon:</b> ${coupon.code} is a live code in your store: ${ghs(coupon.value)} off orders over ${ghs(coupon.min)}.</li><li><b>Contacts:</b> ${STORE.ig} and WhatsApp ${STORE.phone}, from the site's store info.</li><li><b>Sign-up:</b> keeps the working email form (POST /api/v1/newsletter) in every design.</li></ul></div></div>
</section>`).join("\n")}
<script>
{
  const ids = ${JSON.stringify(D.map((d) => d.id))};
  const fit = () => document.querySelectorAll(".fit").forEach((f) => f.style.setProperty("--z", f.clientWidth / 1440));
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick-nav a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    fit();
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { f.scrollTop = f.querySelector(".sec").offsetTop - 140; });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    const sw = e.target.closest(".sw [role=radio]");
    if (sw) { sw.parentElement.querySelectorAll("[role=radio]").forEach((x) => x.setAttribute("aria-checked", String(x === sw))); sw.closest(".pick").querySelector("[data-photo]").src = sw.dataset.src; }
    const st = e.target.closest(".st [role=radio]");
    if (st) { st.parentElement.querySelectorAll("[role=radio]").forEach((x) => x.setAttribute("aria-checked", String(x === st))); const box = st.closest(".pick"); box.querySelector("[data-price]").textContent = st.dataset.price; box.querySelector("[data-was]").textContent = st.dataset.was; }
    if (e.target.closest(".frame a, .frame .btn, .frame .add")) e.preventDefault();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  window.addEventListener("resize", fit);
  show(location.hash.slice(1), false);
  /* Countdown to midnight in Ghana (GMT, no daylight saving). */
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    const now = new Date(), end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    const s = Math.max(0, Math.floor((end - now.getTime()) / 1000));
    document.querySelectorAll("[data-countdown]").forEach((c) => { c.querySelector("[data-h]").textContent = pad(Math.floor(s / 3600)); c.querySelector("[data-m]").textContent = pad(Math.floor((s % 3600) / 60)); c.querySelector("[data-s]").textContent = pad(s % 60); });
  };
  tick(); setInterval(tick, 1000);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} designs, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
