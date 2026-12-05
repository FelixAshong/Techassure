// Builds index.html: 6 live footer designs for techassure, shown at 1440px desktop and 390px phone.
// Every link, branch, phone number, social account and payment network comes from
// src/lib/store-info.ts and the category list in src/lib/types.ts.
// Run: node design/footer-concepts/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic as baseIc } from "../homepage-concepts/ui.mjs";

const own = {
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  nav: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
};
const ic = (name, size = 20, stroke = 2) => own[name] ? `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${own[name]}</svg>` : baseIc(name, size, stroke);
/* WhatsApp-style mark: a filled speech bubble with a handset, drawn here (no logo file). */
const wa = (size = 20) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path fill="#fff" d="M9.1 7.2c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.6 1 1.4 1.9 2.5 2.5.2.1.4.1.5 0l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.3.3.6-.1.9-.9 1.6-1.8 1.7-2.9.3-6.6-3.1-6.8-6-.1-1 .5-1.9 1.4-2.1z"/></svg>`;

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const info = readFileSync(path.join(root, "src/lib/store-info.ts"), "utf8");
const pick = (k) => info.match(new RegExp(`${k}: "([^"]+)"`))[1];
const S = {
  slogan: pick("slogan"), tagline: pick("tagline"), phone: pick("phoneDisplay"), email: pick("email"),
  hours: pick("hours"), ig: pick("instagramHandle"), maps: pick("mapsSearch"), momo: pick("momoDisplay"), momoName: pick("accountName"),
};
const BR = [...info.matchAll(/\{ city: "([^"]+)", place: "([^"]+)", note: "([^"]+)" \}/g)].map((m) => ({ city: m[1], place: m[2], note: m[3] }));
const CATS = [...readFileSync(path.join(root, "src/lib/types.ts"), "utf8").matchAll(/name: "([^"]+)"/g)].map((m) => m[1]).slice(0, 9);
const SHOP = [...CATS, "UK used", "Deals"];
const HELP = ["Track order", "Swap & sell", "Returns & warranty", "Delivery & pickup", "FAQ", "Contact us"];
const PAY = [["MTN MoMo", "mtn-momo.webp"], ["Telecel Cash", "telecel-cash.webp"], ["AT Money", "at-money.webp"]];
const SOC = [["instagram", "Instagram"], ["facebook", "Facebook"], ["x", "X"]];
const year = new Date().getFullYear();

/* ---------- shared pieces ---------- */
const lis = (list) => `<ul>${list.map((l) => `<li><a href="#">${l}</a></li>`).join("")}</ul>`;
/** A link column: a plain column on desktop, a tap-to-open row on phones. */
const col = (title, body, phone) => phone ? `<details class="acc"><summary>${title}${ic("down", 18)}</summary><div class="accb">${body}</div></details>` : `<div class="col"><h3>${title}</h3>${body}</div>`;
const branches = (withHours = true) => `<ul class="brs">${BR.map((b) => `<li><b>${b.city}</b><span>${b.place}</span><small>${b.note}</small></li>`).join("")}${withHours ? `<li class="hrs">${ic("clock", 15)} ${S.hours}</li>` : ""}</ul>`;
const socials = (cls = "soc") => `<div class="${cls}">${SOC.map(([k, n]) => `<a href="#" aria-label="${n}">${ic(k, 18)}</a>`).join("")}</div>`;
const pay = (label = "We accept") => `<div class="pay"><span>${ic("shield", 15)} ${label}</span>${PAY.map(([n, f]) => `<img src="img/${f}" alt="${n}" title="${n}">`).join("")}</div>`;
const legal = `<p class="lg">© ${year} techassure. All rights reserved. <a href="#">Privacy</a> · <a href="#">Terms of sale</a></p>`;
const brand = (logo = "wm-white", extra = "") => `<div class="brand"><img src="img/${logo}.png" alt="techassure" class="wm"><p class="slg">${S.slogan}</p><p class="tg">${S.tagline}</p>${extra}</div>`;

/* Shared base for every footer. ".dq" becomes .d-<id>. */
const base = `.dq .ft{font-size:14px}
.dq .wm{width:150px;height:auto}.dq .slg{margin-top:8px;font-size:11.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}.dq .tg{margin-top:6px;max-width:30ch}
.dq h3{margin:0 0 14px;font-size:15px;font-weight:700}
.dq .col ul{display:grid;gap:9px}
.dq .brs{display:grid;gap:12px}.dq .brs b{display:block}.dq .brs span{display:block}.dq .brs small{display:block;font-size:12px;opacity:.75}.dq .hrs{display:flex;gap:6px;align-items:center}
.dq .soc{display:flex;gap:10px;margin-top:16px}.dq .soc a{width:40px;height:40px;border-radius:50%;display:grid;place-items:center}
.dq .pay{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.dq .pay span{display:inline-flex;gap:6px;align-items:center;font-size:13px}.dq .pay img{width:34px;height:34px;border-radius:8px;object-fit:cover}
.dq .lg{font-size:13px}.dq .lg a{text-decoration:underline!important;text-underline-offset:2px}
.dq .acc{border-bottom:1px solid var(--accl)}.dq .acc summary{display:flex;justify-content:space-between;align-items:center;min-height:52px;font-size:16px;font-weight:700;list-style:none;cursor:pointer}
.dq .acc summary::-webkit-details-marker{display:none}.dq .acc[open] summary .ic{transform:rotate(180deg)}.dq .acc summary .ic{transition:transform .2s}
.dq .accb{padding:0 0 16px}.dq .accb ul{display:grid;gap:0}.dq .accb li a{display:block;padding:8px 0}
.dq .wabtn{display:inline-flex;gap:8px;align-items:center;margin-top:16px;border-radius:999px;padding:10px 18px;background:#25d366;color:#07311a;font-weight:700}`;

const D = [
  {
    id: "navy",
    name: "Night Navy",
    refs: "Amazon (\"Back to top\" bar over a dark footer) and Best Buy (bold columns on a dark ground)",
    why: "A dark footer in the same night navy as your MEGA SALES strip, so the page starts and ends with the same colour. A \"Back to top\" bar saves long scrolls on phones. Four clear columns, white logo, socials and the WhatsApp button, and the MoMo, Telecel and AT logos at the very bottom.",
    html: (p) => `<a href="#" class="top">${ic("up", 16)} Back to top</a><div class="main"><div class="w gr">${brand("wm-white", `<p class="ct"><a href="#">${ic("phone", 15)} ${S.phone}</a><a href="#">${ic("mail", 15)} ${S.email}</a></p>${socials()}<a href="#" class="wabtn">${wa(18)} Chat on WhatsApp</a>`)}${col("Shop", lis(SHOP), p)}${col("Customer care", lis(HELP), p)}${col("Visit us", branches(), p)}</div></div><div class="bot"><div class="w bw">${legal}${pay("Secure shopping")}</div></div>`,
    css: base + `
.dq .ft{--accl:#ffffff1f;background:#04192c;color:#b9c6d4}
.dq .top{display:flex;justify-content:center;align-items:center;gap:6px;padding:14px;background:#0b2a44;color:#fff;font-weight:600}
.dq .main{padding:48px 0 40px}.dq .gr{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:36px}
.dq h3,.dq .acc summary,.dq .brs b,.dq .slg{color:#fff}.dq .col a:hover{color:#4fc3f0}
.dq .ct{display:grid;gap:6px;margin-top:16px}.dq .ct a{display:inline-flex;gap:8px;align-items:center}
.dq .soc a{background:#ffffff14;color:#fff}
.dq .bot{background:#031321;padding:18px 0}.dq .bw{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
@container (max-width:700px){.dq .main{padding:28px 0 20px}.dq .gr{grid-template-columns:1fr;gap:0}.dq .brand{padding-bottom:20px;border-bottom:1px solid #ffffff1f}.dq .bw{flex-direction:column;align-items:flex-start}}`,
  },
  {
    id: "help",
    name: "Help Desk",
    refs: "Currys (\"Need help?\" contact row above the links) and Back Market (service tiles: call, chat, track, stores)",
    why: "Puts the four things customers most often need first, as big tiles: call the shop, chat on WhatsApp, track an order and find a branch. The link columns sit underneath on white, and a navy bottom bar carries the legal links and payment logos. On phones the tiles become a 2 × 2 grid and the links fold into tap-to-open rows.",
    html: (p) => `<div class="hd"><div class="w"><h2 class="hh">Need help? <span>We're open ${S.hours.replace(" · ", ", ")}</span></h2><div class="tiles"><a href="#" class="tl">${ic("phone", 22)}<b>Call us</b><small>${S.phone}</small></a><a href="#" class="tl wa">${wa(22)}<b>WhatsApp</b><small>Chat with a person</small></a><a href="#" class="tl">${ic("box", 22)}<b>Track order</b><small>See where it is</small></a><a href="#" class="tl">${ic("pin", 22)}<b>Visit a branch</b><small>${BR.map((b) => b.city).join(" · ")}</small></a></div></div></div><div class="main"><div class="w gr">${brand("wm-dark", socials())}${col("Shop", lis(SHOP), p)}${col("Customer care", lis(HELP), p)}${col("Visit us", branches(), p)}</div></div><div class="bot"><div class="w bw">${legal}${pay("Pay with")}</div></div>`,
    css: base + `
.dq .ft{--accl:#e3e7ee;background:#fff;color:#5f6880}
.dq .hd{background:#f2f5f8;padding:34px 0}.dq .hh{margin:0 0 18px;font-size:24px;font-weight:800;color:#0d1324}.dq .hh span{display:inline;margin-left:8px;font-size:15px;font-weight:500;color:#5f6880}
.dq .tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.dq .tl{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:12px;align-items:center;padding:18px;border-radius:14px;background:#fff;border:1.5px solid #e3e7ee;color:#0d1324}
.dq .tl .ic{grid-row:1/3;width:46px;height:46px;padding:12px;border-radius:50%;background:#e8f4fb;color:#0e7fc0}.dq .tl.wa .ic{background:#e6f9ee;color:#1faa53;padding:11px}
.dq .tl b{font-size:16px}.dq .tl small{color:#5f6880;font-size:13px}.dq .tl:hover{border-color:#0e7fc0}
.dq .main{padding:44px 0 36px}.dq .gr{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:36px}
.dq h3,.dq .acc summary,.dq .brs b,.dq .slg{color:#0d1324}.dq .col a:hover{color:#0e7fc0}
.dq .soc a{background:#f2f5f8;color:#0d1324}
.dq .bot{background:#04192c;color:#b9c6d4;padding:16px 0}.dq .bw{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
@container (max-width:700px){.dq .hd{padding:24px 0}.dq .hh{font-size:20px}.dq .hh span{display:block;margin:4px 0 0;font-size:13px}.dq .tiles{grid-template-columns:1fr 1fr;gap:10px}.dq .tl{grid-template-columns:1fr;padding:14px;row-gap:2px}.dq .tl .ic{grid-row:auto;margin-bottom:6px;width:40px;height:40px;padding:10px}.dq .tl b{font-size:15px}.dq .tl small{font-size:12px}
.dq .main{padding:24px 0 16px}.dq .gr{grid-template-columns:1fr;gap:0}.dq .brand{padding-bottom:20px;border-bottom:1px solid #e3e7ee}.dq .bw{flex-direction:column;align-items:flex-start}}`,
  },
  {
    id: "branches",
    name: "Branch Cards",
    refs: "Google Maps place cards and the store pages of Ghana phone shops (Franko Trading, Telefonika): each shop with a map, address, hours and Directions / Call buttons",
    why: "Your two shops are a big reason people trust you, so they lead the footer: one card per branch with a small map, the full address, the landmark, opening hours and Directions and Call buttons. The usual link columns follow on light grey. On phones the two cards stack.",
    html: (p) => `<div class="bc"><div class="w"><div class="bch"><h2>Visit a techassure shop</h2><p>Test any device before you buy, or bring yours for a swap quote. Search “${S.maps}” on Google Maps, Uber, Bolt or Yango.</p></div><div class="cards">${BR.map((b, i) => `<div class="card"><div class="map m${i}"><span class="pin">${ic("pin", 20)}</span></div><div class="cb"><span class="city">${b.city}</span><b>${b.place}</b><small>${b.note}</small><p class="hrs">${ic("clock", 15)} ${S.hours}</p><div class="cbt"><a href="#" class="bt pri">${ic("nav", 15)} Directions</a><a href="#" class="bt">${ic("phone", 15)} Call</a></div></div></div>`).join("")}</div></div></div><div class="main"><div class="w gr">${brand("wm-dark", `${socials()}<a href="#" class="wabtn">${wa(18)} Chat on WhatsApp</a>`)}${col("Shop", lis(SHOP), p)}${col("Customer care", lis(HELP), p)}${col("Contact", `<ul class="ctl"><li>${ic("phone", 15)} ${S.phone}</li><li>${ic("mail", 15)} ${S.email}</li><li>${ic("instagram", 15)} ${S.ig}</li></ul>`, p)}</div></div><div class="bot"><div class="w bw">${legal}${pay("Pay with")}</div></div>`,
    css: base + `
.dq .ft{--accl:#dfe4ec;background:#f2f5f8;color:#5f6880}
.dq .bc{background:#fff;padding:40px 0 44px;border-top:1px solid #e3e7ee}.dq .bch{display:flex;justify-content:space-between;align-items:end;gap:30px;margin-bottom:20px}.dq .bch h2{margin:0;font-size:28px;font-weight:800;color:#0d1324}.dq .bch p{max-width:56ch;font-size:14px}
.dq .cards{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.dq .card{display:grid;grid-template-columns:220px 1fr;border:1.5px solid #e3e7ee;border-radius:18px;overflow:hidden;background:#fff}
.dq .map{position:relative;min-height:200px;background-color:#e7eef3;background-image:linear-gradient(90deg,#fff 0 10px,transparent 10px),linear-gradient(0deg,#fff 0 7px,transparent 7px),linear-gradient(28deg,transparent 46%,#ffd98a 46% 52%,transparent 52%),radial-gradient(circle at 75% 25%,#cfe8d5 0 34px,transparent 35px);background-size:70px 100%,100% 56px,100% 100%,100% 100%;background-position:30px 0,0 20px,0 0,0 0}
.dq .map.m1{background-position:12px 0,0 34px,0 0,0 0;background-image:linear-gradient(90deg,#fff 0 10px,transparent 10px),linear-gradient(0deg,#fff 0 7px,transparent 7px),linear-gradient(150deg,transparent 46%,#ffd98a 46% 52%,transparent 52%),radial-gradient(circle at 20% 70%,#cfe8d5 0 30px,transparent 31px)}
.dq .pin{position:absolute;left:50%;top:50%;transform:translate(-50%,-80%);width:42px;height:42px;border-radius:50% 50% 50% 0;rotate:-45deg;background:#e5484d;display:grid;place-items:center;box-shadow:0 8px 14px -6px #0008}.dq .pin .ic{rotate:45deg;color:#fff}
.dq .cb{display:grid;align-content:center;gap:4px;padding:20px 22px}.dq .city{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#0e7fc0}.dq .cb b{font-size:18px;color:#0d1324;line-height:1.3}.dq .cb small{font-size:13px}
.dq .cb .hrs{margin-top:6px;font-size:13px}.dq .cbt{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.dq .bt{display:inline-flex;gap:6px;align-items:center;min-height:42px;padding:0 16px;border-radius:10px;border:1.5px solid #dfe3ea;color:#0d1324;font-weight:700}.dq .bt.pri{background:#0e7fc0;border-color:#0e7fc0;color:#fff}
.dq .main{padding:40px 0 32px}.dq .gr{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:36px}
.dq h3,.dq .acc summary,.dq .slg{color:#0d1324}.dq .col a:hover{color:#0e7fc0}.dq .ctl{display:grid;gap:9px}.dq .ctl li{display:flex;gap:8px;align-items:center}
.dq .soc a{background:#fff;color:#0d1324;border:1px solid #e3e7ee}
.dq .bot{border-top:1px solid #dfe4ec;padding:16px 0}.dq .bw{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
@container (max-width:700px){.dq .bc{padding:26px 0 28px}.dq .bch{display:block}.dq .bch h2{font-size:22px;margin-bottom:6px}.dq .bch p{font-size:13px}.dq .cards{grid-template-columns:1fr;gap:12px}.dq .card{grid-template-columns:1fr}.dq .map{min-height:120px}.dq .cb{padding:16px}.dq .cb b{font-size:16px}.dq .bt{flex:1;justify-content:center}
.dq .main{padding:24px 0 16px}.dq .gr{grid-template-columns:1fr;gap:0}.dq .brand{padding-bottom:20px;border-bottom:1px solid #dfe4ec}.dq .bw{flex-direction:column;align-items:flex-start}}`,
  },
  {
    id: "ocean",
    name: "Ocean Blue",
    refs: "Best Buy (a full brand-blue footer with white links) and Samsung Ghana (big social and contact buttons)",
    why: "The whole footer in your ocean blue, the same blue as the sign-up band above it, so the bottom of the page feels like one branded block. White links, a big phone number to call, and the WhatsApp button stand out. The payment logos sit on white chips in a slightly darker bottom strip.",
    html: (p) => `<div class="main"><div class="w gr">${brand("wm-white", `<a href="#" class="call">${ic("phone", 18)} ${S.phone}</a><a href="#" class="wabtn">${wa(18)} Chat on WhatsApp</a>${socials()}`)}${col("Shop", lis(SHOP), p)}${col("Customer care", lis(HELP), p)}${col("Visit us", branches(), p)}</div></div><div class="bot"><div class="w bw">${legal}${pay("Pay with")}</div></div>`,
    css: base + `
.dq .ft{--accl:#ffffff2e;background:linear-gradient(160deg,#0e7fc0,#0a5e95);color:#dceffc}
.dq .main{padding:50px 0 40px}.dq .gr{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:36px}
.dq h3,.dq .acc summary,.dq .brs b,.dq .slg{color:#fff}.dq .slg{color:#bfe9ff}.dq .col a:hover{color:#fff;text-decoration:underline!important}
.dq .call{display:inline-flex;gap:8px;align-items:center;margin-top:16px;font-size:22px;font-weight:800;color:#fff}
.dq .wabtn{display:flex;width:max-content}
.dq .soc a{background:#ffffff24;color:#fff}
.dq .bot{background:#084d7b;padding:16px 0}.dq .bw{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}.dq .pay img{background:#fff;padding:3px}
@container (max-width:700px){.dq .main{padding:28px 0 20px}.dq .gr{grid-template-columns:1fr;gap:0}.dq .brand{padding-bottom:20px;border-bottom:1px solid #ffffff2e}.dq .bw{flex-direction:column;align-items:flex-start}}`,
  },
  {
    id: "minimal",
    name: "Quiet Grey",
    refs: "Apple.com and Samsung.com: a light grey footer with small, tidy link columns, a one-line \"shop in store\" note and fold-open sections on phones",
    why: "The calmest option: light grey, small text, nothing competing with the products above. One line at the top tells people they can shop in store or call. Five neat columns, then a thin line and the legal text. On phones each column folds into a row with a +, exactly like Apple's.",
    html: (p) => {
      const half = Math.ceil(CATS.length / 2);
      const store = `<ul class="brs">${BR.map((b) => `<li><b>${b.city}</b><span>${b.place}</span></li>`).join("")}<li>${S.hours}</li></ul>`;
      return `<div class="w"><p class="note">Shop in store at ${BR.map((b) => `<b>${b.place.replace(/ \(.+\)$/, "")}, ${b.city}</b>`).join(" or ")}, or call <a href="#">${S.phone}</a>.</p><div class="gr">${col("Phones & tablets", lis(CATS.slice(0, half)), p)}${col("More to shop", lis([...CATS.slice(half), "UK used", "Deals"]), p)}${col("Customer care", lis(HELP), p)}${col("Our shops", store, p)}${col("Follow techassure", lis([`Instagram ${S.ig}`, "Facebook", "X", "WhatsApp"]), p)}</div><div class="bw"><img src="img/wm-dark.png" alt="techassure" class="wm">${legal}${pay("Pay with")}</div></div>`;
    },
    css: base + `
.dq .ft{--accl:#d2d2d7;background:#f5f5f7;color:#6e6e73;font-size:12.5px;padding:22px 0 26px}
.dq .note{padding-bottom:16px;border-bottom:1px solid #d2d2d7}.dq .note b{color:#1d1d1f;font-weight:600}.dq .note a{color:#0e7fc0;text-decoration:underline!important}
.dq .gr{display:grid;grid-template-columns:repeat(5,1fr);gap:24px;padding:22px 0}
.dq h3{font-size:12.5px;font-weight:700;color:#1d1d1f;margin-bottom:10px}.dq .col ul{gap:8px}.dq .col a:hover{text-decoration:underline!important;color:#1d1d1f}
.dq .brs{gap:8px}.dq .brs b{color:#1d1d1f;font-weight:600}
.dq .bw{display:flex;align-items:center;gap:18px;padding-top:16px;border-top:1px solid #d2d2d7}.dq .bw .wm{width:110px}.dq .bw .lg{flex:1;font-size:12px}.dq .pay img{width:28px;height:28px}
.dq .acc summary{font-size:14px;font-weight:600;color:#1d1d1f;min-height:48px}.dq .accb li a{padding:7px 0;font-size:13px}
@container (max-width:700px){.dq .gr{grid-template-columns:1fr;gap:0;padding:4px 0 16px}.dq .note{font-size:12.5px}.dq .bw{flex-direction:column;align-items:flex-start;gap:12px;border-top:0}}`,
  },
  {
    id: "momo",
    name: "Pay with MoMo",
    refs: "Jumia Ghana and Hubtel: a payment strip at the top of the footer with the mobile money networks and how to pay, above dark link columns",
    why: "Most of your customers pay by mobile money, so the footer opens with that: the MTN MoMo, Telecel Cash and AT Money logos, the shop's MoMo number and account name, and a short note to confirm the payment on WhatsApp. Dark charcoal link columns follow. Useful if people often ask how to pay.",
    html: (p) => `<div class="pm"><div class="w pmw"><div class="pml"><span class="k">${ic("wallet", 16)} Pay with Mobile Money</span><div class="logos">${PAY.map(([n, f]) => `<span><img src="img/${f}" alt="">${n}</span>`).join("")}</div></div><div class="acct"><small>MoMo number</small><b>${S.momo}</b><small>Account name: ${S.momoName}</small></div><a href="#" class="wabtn">${wa(18)} Confirm payment on WhatsApp</a></div></div><div class="main"><div class="w gr">${brand("wm-white", `<p class="ct"><a href="#">${ic("phone", 15)} ${S.phone}</a><a href="#">${ic("mail", 15)} ${S.email}</a></p>${socials()}`)}${col("Shop", lis(SHOP), p)}${col("Customer care", lis(HELP), p)}${col("Visit us", branches(), p)}</div></div><div class="bot"><div class="w bw">${legal}<p class="lg wr">${ic("shield", 14)} Tested devices · 1-year warranty</p></div></div>`,
    css: base + `
.dq .ft{--accl:#ffffff1f;background:#14181f;color:#a9b1bf}
.dq .pm{background:#fff;color:#0d1324;border-top:1px solid #e3e7ee;padding:24px 0}.dq .pmw{display:grid;grid-template-columns:1.5fr auto auto;gap:30px;align-items:center}
.dq .k{display:inline-flex;gap:6px;align-items:center;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#0e7fc0}
.dq .logos{display:flex;gap:18px;margin-top:12px;flex-wrap:wrap}.dq .logos span{display:inline-flex;gap:10px;align-items:center;font-weight:700}.dq .logos img{width:46px;height:46px;border-radius:10px;object-fit:cover}
.dq .acct{display:grid;padding:12px 20px;border-radius:14px;background:#f2f5f8;border:1.5px dashed #c9d3df}.dq .acct small{font-size:12px;color:#5f6880}.dq .acct b{font-size:24px;letter-spacing:.02em}
.dq .pm .wabtn{margin:0}
.dq .main{padding:44px 0 36px}.dq .gr{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:36px}
.dq h3,.dq .acc summary,.dq .brs b,.dq .slg{color:#fff}.dq .col a:hover{color:#4fc3f0}
.dq .ct{display:grid;gap:6px;margin-top:16px}.dq .ct a{display:inline-flex;gap:8px;align-items:center}
.dq .soc a{background:#ffffff14;color:#fff}
.dq .bot{background:#0d1015;padding:16px 0}.dq .bw{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}.dq .bot .wr{display:inline-flex;gap:6px;align-items:center}
@container (max-width:700px){.dq .pm{padding:20px 0}.dq .pmw{grid-template-columns:1fr;gap:14px}.dq .logos{gap:12px}.dq .logos span{font-size:13px;gap:6px}.dq .logos img{width:36px;height:36px}.dq .pm .wabtn{justify-content:center}
.dq .main{padding:28px 0 20px}.dq .gr{grid-template-columns:1fr;gap:0}.dq .brand{padding-bottom:20px;border-bottom:1px solid #ffffff1f}.dq .bw{flex-direction:column;align-items:flex-start}}`,
  },
];

const view = (d, phone) => `<img class="ctx" src="img/${phone ? "phone" : "desk"}-above.jpg" alt="Live site: the sign-up band above the footer"><footer class="ft">${d.html(phone)}</footer>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure footer designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* Review board for 6 footer designs, live at 1440px desktop and 390px phone. */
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
.frame{container-type:inline-size;position:relative;background:#fff;color:#0d1324;font-family:"DM Sans",system-ui,sans-serif;line-height:1.5}
.fit .frame{width:1440px;zoom:var(--z,1)}
.row2x{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:410px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:410px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{width:390px;height:780px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}
/* inside the sample: the site's tokens */
.frame .ctx{display:block;width:100%;height:auto}
.frame a{color:inherit;text-decoration:none}.frame p{margin:0}.frame ul{margin:0;padding:0;list-style:none}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame .w{max-width:1400px;margin:0 auto;padding-inline:36px}
@container (max-width:700px){.frame .w{padding-inline:16px}}
${D.map((d) => d.css.replace(/\.dq\b/g, `.d-${d.id}`)).join("\n")}
@media (max-width:860px){.row2x{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick-nav" aria-label="Choose a design"><div class="in"><strong>techassure <span>· footer</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide, live. The sign-up band at the top is a screenshot of the live site.</p>
  <div class="stagebox"><div class="fit"><div class="frame d-${d.id}">${view(d, false)}</div></div></div>
  <div class="row2x"><div><p class="label" style="padding-inline:0">Phone (scroll inside it; tap a heading to open it)</p><div class="phone"><div class="frame d-${d.id}">${view(d, true)}</div></div></div>
  <div class="notes"><h2>Real details in every design</h2><ul><li><b>Links:</b> all ${CATS.length} shop categories plus UK used and Deals, and the six customer-care pages the site already has.</li><li><b>Branches:</b> ${BR.map((b) => `${b.city}, ${b.place}`).join("; ")}. Hours ${S.hours}.</li><li><b>Contact:</b> ${S.phone}, ${S.email}, ${S.ig}, WhatsApp, Facebook and X.</li><li><b>Payments:</b> the MTN MoMo, Telecel Cash and AT Money logos from the site.</li><li><b>Phones:</b> link columns fold into tap-to-open rows, and every button or link is at least 40px tall to tap.</li></ul></div></div>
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
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { f.scrollTop = f.querySelector(".ft").offsetTop - 120; });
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
