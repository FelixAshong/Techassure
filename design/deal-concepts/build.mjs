// Builds index.html: 10 live designs for the home page "Deal of the Day" section
// (between Our Trending Products and Best Deals). Product, prices, stock, colours and the two
// accessories come from the mock database, picked the way the site picks them
// (merchandising.ts SPOTLIGHT.dealOfTheDay / dealExtras). Countdowns run to midnight in Ghana.
// Run: node design/deal-concepts/build.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic as baseIc } from "../homepage-concepts/ui.mjs";
// lucide "shopping-bag", as the site uses; everything else from the shared set.
const BAG = '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>';
const ic = (name, size = 20, stroke = 2) => name === "bag" ? `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BAG}</svg>` : baseIc(name, size, stroke);

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
mkdirSync(path.join(here, "img"), { recursive: true });
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
const ghs = (n) => `GH₵${n.toLocaleString("en-GH")}`;
const img = (p) => {
  const f = path.basename(p);
  copyFileSync(path.join(root, "public", p), path.join(here, "img", f));
  return `img/${f}`;
};

/* ---------- the deal, as the site picks it ---------- */
const bySlug = (s) => db.products.find((p) => p.slug === s);
const P = bySlug("samsung-galaxy-z-fold7");
const deal = P.variants.find((v) => v.compareAtPrice && v.stock > 0);
const other = P.variants.find((v) => v !== deal);
const D0 = {
  name: P.name, summary: P.summary, price: deal.price, was: deal.compareAtPrice, save: deal.compareAtPrice - deal.price,
  off: Math.round((1 - deal.price / deal.compareAtPrice) * 100), left: deal.stock, size: deal.label,
  other: other && { size: other.label, price: other.price },
  photos: P.images.map(img), // black, mint
};
const extras = ["beats-solo-pro", "airpods-pro-3"].map((s) => {
  const p = bySlug(s);
  const v = [...p.variants].sort((a, b) => a.price - b.price)[0];
  return { name: p.name, price: v.price, photo: img(p.images[0]) };
});

/* ---------- shared pieces ---------- */
const clock = (cls = "cd") => `<span class="${cls}" data-countdown><b data-h>00</b><i>:</i><b data-m>00</b><i>:</i><b data-s>00</b></span>`;
const flags = `<ul class="flags"><li>${ic("pin", 16)} UPSA, Accra</li><li>${ic("pin", 16)} KNUST, Kumasi</li><li>${ic("truck", 16)} Delivery across Ghana</li></ul>`;
const buy = `<a href="#" class="btn">Buy Now ${ic("arrow", 18)}</a>`;
const bag = (cls = "btn line") => `<button type="button" class="${cls}">${ic("bag", 18, 2)} Add to bag</button>`;
const kick = `<span class="kick">${ic("clock", 16)} Deal of the Day</span>`;

/* Round 2: the user picked 01 (Current + Clock) and 08 (Big Price); everything below mixes those two.
   CSS is written with the placeholder ".dq", swapped for each design's own class (.d-<id>). */
const urg = (sep = " · ") => `<span class="urg">${ic("clock", 15)} Ends in ${clock()}${sep}Only ${D0.left} left</span>`;
const huge = (cls = "huge") => `<p class="${cls}">${ghs(D0.price)}</p>`;
/* The Big Price stage (08) with its colours as options, shared by its variations. */
const bigHtml = (top = huge()) => `<div class="big"><div class="row1">${kick}${urg()}</div>${top}<img src="${D0.photos[0]}" alt="" class="ph"><div class="row2"><div><h2>${D0.name}</h2><p class="sum">Was <s>${ghs(D0.was)}</s> · you save ${ghs(D0.save)} (${D0.off}% off)</p></div><div class="ctas">${buy}${bag()}</div></div></div>`;
const bigCss = (bg = "#f2f3f5", hugeCss = "color:#0e7fc0") => `.dq .big{position:relative;border-radius:28px;background:${bg};padding:30px 48px 34px;overflow:hidden;min-height:560px}
.dq .row1{display:flex;justify-content:space-between;align-items:center}.dq .urg{display:inline-flex;gap:8px;align-items:center;color:#e5484d;font-weight:600;font-size:14px}
.dq .huge{margin:26px 0 0;font-size:200px;font-weight:900;letter-spacing:-.05em;line-height:.9;white-space:nowrap;text-align:center;${hugeCss}}
.dq .ph{position:absolute;left:50%;top:70px;height:400px;width:auto;transform:translateX(-50%) rotate(-6deg);filter:drop-shadow(0 30px 26px #04192c55)}
.dq .row2{position:relative;display:flex;justify-content:space-between;align-items:end;gap:20px;margin-top:150px}.dq .row2 h2{font-size:30px;margin:0 0 4px}.dq .row2 .sum{margin:0}
@container (max-width:700px){.dq .big{padding:18px 16px 22px;min-height:0}.dq .row1{flex-direction:column;align-items:flex-start;gap:6px}.dq .huge{font-size:66px;margin-top:16px}.dq .ph{position:relative;left:auto;top:auto;transform:rotate(-6deg);display:block;margin:-10px auto 0;height:240px}.dq .row2{flex-direction:column;align-items:stretch;margin-top:10px}.dq .row2 h2{font-size:22px}}`;
/* Light text and buttons for the coloured stages. */
const onDark = `.dq .big,.dq .row2 h2{color:#fff}.dq .kick{color:#9fdcff}.dq .urg{color:#ffd166}.dq .sum{color:#cfe3f3}.dq .sum s{color:#9fb6cc}
.dq .btn{background:#fff;color:#0d1324}.dq .btn.line{background:transparent;color:#fff;border-color:#ffffff66}`;

const D = [
  {
    id: "current",
    name: "Current, with a Clock",
    refs: "The site's section today; Amazon and Jumia deal pages, which always show when a deal ends",
    why: "Your pick. Your current split layout with two real facts under the price: a live clock counting down to midnight and how many are left at this price (3, from your stock).",
    html: () => `<div class="split"><div class="copy">${kick}<h2>${D0.name}<span>Save ${ghs(D0.save)}</span></h2><p class="sum">${D0.summary}</p><div class="pr"><b>${ghs(D0.price)}</b><s>${ghs(D0.was)}</s></div><p class="urg">${ic("clock", 15)} Ends in ${clock()} <em>·</em> Only ${D0.left} left at this price</p><div class="ctas">${buy}${bag()}</div>${flags}</div><div class="art">${artStack()}<span class="stk">${D0.off}%<br>off</span></div></div>`,
    css: `.dq .urg{display:flex;gap:8px;align-items:center;margin:-8px 0 22px;font-size:14px;font-weight:600;color:#e5484d}.dq .urg em{color:#9aa3b5;font-style:normal}`,
  },
  {
    id: "bigprice",
    name: "Big Price",
    refs: "Apple and Nothing product pages: one huge number as the headline, the product overlapping it",
    why: "Your pick. The price is the headline, set huge across the section with the phone standing in front of it. Everything else is small and quiet underneath.",
    html: () => bigHtml(),
    css: bigCss(),
  },
  {
    id: "splitbig",
    name: "Split + Big Price",
    refs: "01's layout with 08's headline; Currys and Argos deal banners, where the price outranks the name",
    why: "01's split layout and blue art kept whole, but the price becomes the headline in the left column, almost as loud as in 08. The name sits small above it, the clock and stock under it.",
    html: () => `<div class="split"><div class="copy">${kick}<h2 class="nm">${D0.name}</h2><p class="was">Was <s>${ghs(D0.was)}</s> <span class="pill">Save ${ghs(D0.save)}</span></p>${huge()}<p class="urgl">${urg(" · ")}</p><div class="ctas">${buy}${bag()}</div>${flags}</div><div class="art">${artStack()}<span class="stk">${D0.off}%<br>off</span></div></div>`,
    css: `.dq .nm{font-size:30px;margin:14px 0 8px}.dq .was{display:flex;gap:12px;align-items:center;color:#7a8399;font-size:17px}
.dq .pill{background:#e5484d;color:#fff;border-radius:999px;padding:4px 12px;font-size:14px;font-weight:800}
.dq .huge{font-size:108px;font-weight:900;letter-spacing:-.05em;line-height:.95;color:#0e7fc0;margin:8px 0 14px;white-space:nowrap}
.dq .urg{display:inline-flex;gap:8px;align-items:center;font-size:14px;font-weight:600;color:#e5484d;margin-bottom:22px}
@container (max-width:700px){.dq .nm{font-size:22px}.dq .huge{font-size:58px}}`,
  },
  {
    id: "bluebig",
    name: "Big Price on Blue",
    refs: "08's stage in 01's blue; Samsung's own launch banners, white type on brand blue",
    why: "08's huge price and phone, but on the same blue as 01's art panel, so it feels like part of your brand and stands out between the white Trending and Best Deals rows.",
    html: () => bigHtml(),
    css: bigCss("linear-gradient(120deg,#1aa3e0,#0e7fc0 55%,#073f6b)", "color:#fff;opacity:.95") + "\n" + onDark,
  },
  {
    id: "bigright",
    name: "Big Price, Phone Right",
    refs: "08's huge price set left-aligned like 01's copy; Back Market and Jumia flash-sale heroes",
    why: "The huge price reads first, left-aligned like a poster, and the phone with its accessories sits to the right, leaning into the last digits. Clock boxes make the time left easy to scan.",
    html: () => `<div class="br"><div class="copy">${kick}<div class="boxes">${clock("cd box")}<span>left today · only ${D0.left} at this price</span></div>${huge()}<p class="was">Was <s>${ghs(D0.was)}</s> · you save <b>${ghs(D0.save)}</b></p><h2>${D0.name}</h2><div class="ctas">${buy}${bag()}</div>${flags}</div><div class="art">${artStack()}<span class="stk">${D0.off}%<br>off</span></div></div>`,
    css: `.dq .br{display:grid;grid-template-columns:1.35fr 1fr;border-radius:28px;background:#f2f3f5;overflow:hidden;min-height:560px}
.dq .copy{padding:48px 0 44px 56px;position:relative;z-index:2}
.dq .boxes{display:flex;gap:12px;align-items:center;margin:16px 0 4px;font-size:14px;font-weight:600;color:#e5484d}
.dq .box b{background:#0d1324;color:#fff;border-radius:10px;padding:6px 10px;font-size:20px}.dq .box i{color:#0d1324;padding:0 2px}
.dq .huge{font-size:150px;font-weight:900;letter-spacing:-.05em;line-height:.95;color:#0e7fc0;margin:10px 0 6px;white-space:nowrap}
.dq .was{color:#7a8399;font-size:17px}.dq .was b{color:#0d1324}
.dq h2{font-size:28px;margin:18px 0 18px}
.dq .art .a1{left:-4%}.dq .art .a2{left:18%;top:8%;height:72%}.dq .art .a3{left:52%;bottom:8%;height:30%}
@container (max-width:700px){.dq .br{grid-template-columns:1fr;min-height:0}.dq .art{height:270px;order:-1}.dq .art .a1{left:8%}.dq .art .a2{left:32%}.dq .copy{padding:20px 18px 24px}.dq .huge{font-size:62px}.dq .box b{font-size:16px;padding:5px 8px}.dq .boxes{flex-wrap:wrap}.dq h2{font-size:22px}}`,
  },
  {
    id: "bigclock",
    name: "Big Clock",
    refs: "08's layout with the countdown as the headline; Jumia and AliExpress flash sales",
    why: "Same stage as 08, but the huge number is the time left, ticking every second. The price sits right under it in bold. It turns the deal into a race against the clock.",
    html: () => `<div class="big"><div class="row1">${kick}<span class="urg">Only ${D0.left} left at this price</span></div><div class="huge">${clock("cd")}</div><p class="lbl">left to get it for <b>${ghs(D0.price)}</b></p><img src="${D0.photos[0]}" alt="" class="ph"><div class="row2"><div><h2>${D0.name}</h2><p class="sum">Was <s>${ghs(D0.was)}</s> · you save ${ghs(D0.save)} (${D0.off}% off)</p></div><div class="ctas">${buy}${bag()}</div></div></div>`,
    css: bigCss("#f2f3f5", "color:#0d1324;font-variant-numeric:tabular-nums") + `
.dq .huge .cd{font-weight:900}.dq .huge .cd i{color:#e5484d;opacity:1}
.dq .lbl{text-align:center;font-size:20px;color:#5f6880;margin-top:6px;position:relative;z-index:2}.dq .lbl b{color:#0e7fc0;font-size:26px}
.dq .ph{top:96px;height:300px;left:89%}
.dq .row2{margin-top:120px}
@container (max-width:700px){.dq .huge{font-size:60px}.dq .ph{left:auto;top:auto;margin-top:10px;height:200px}.dq .row2{margin-top:10px}.dq .lbl{font-size:16px}}`,
  },
  {
    id: "outline",
    name: "Outline Price",
    refs: "08 with an outlined number; Nike and Adidas sale posters",
    why: "08, but the huge price is drawn as an outline so the phone in front stays the hero and the number reads like a poster behind it. Lighter than 08, still impossible to miss.",
    html: () => bigHtml(),
    css: bigCss("#f2f3f5", "color:transparent;-webkit-text-stroke:3px #0e7fc0") + `
@container (max-width:700px){.dq .huge{-webkit-text-stroke-width:2px}}`,
  },
  {
    id: "darkbig",
    name: "Big Price at Night",
    refs: "08 on a dark stage; Samsung Unpacked and PlayStation store banners",
    why: "08 on deep navy with the price in glowing blue, so the section feels like a premium product launch and breaks up the white page.",
    html: () => bigHtml(),
    css: bigCss("radial-gradient(120% 90% at 50% 20%,#123a66,#0b1630 60%,#070d1c)", "background:linear-gradient(180deg,#7fd6ff,#1aa3e0);-webkit-background-clip:text;background-clip:text;color:transparent") + "\n" + onDark,
  },
  {
    id: "bigsave",
    name: "Big Saving",
    refs: "01's split with the saving as the headline; Currys and Game Stores 'Save £…' tickets",
    why: "01's split layout, but the headline is how much you save, huge. The new price and the clock sit right under it. Leads with the reason to buy today rather than the cost.",
    html: () => `<div class="split"><div class="copy">${kick}<p class="sv">Save</p><p class="huge">${ghs(D0.save)}</p><h2 class="nm">on the ${D0.name}</h2><div class="pr"><b>${ghs(D0.price)}</b><s>${ghs(D0.was)}</s></div><p class="urgl">${urg()}</p><div class="ctas">${buy}${bag()}</div>${flags}</div><div class="art">${artStack()}<span class="stk">${D0.off}%<br>off</span></div></div>`,
    css: `.dq .sv{font-size:28px;font-weight:800;color:#e5484d;margin-top:14px;line-height:1}
.dq .huge{font-size:120px;font-weight:900;letter-spacing:-.05em;line-height:.92;color:#e5484d;white-space:nowrap}
.dq .nm{font-size:26px;margin:10px 0 14px}.dq .urg{display:inline-flex;gap:8px;align-items:center;font-size:14px;font-weight:600;color:#e5484d;margin:-8px 0 22px}
@container (max-width:700px){.dq .huge{font-size:66px}.dq .sv{font-size:20px}.dq .nm{font-size:20px}}`,
  },
  {
    id: "banner",
    name: "Big Price Banner",
    refs: "01's blue art stretched into one wide strip; Amazon and Jumia 'Deal of the Day' strips",
    why: "A shorter section: one wide blue strip with the huge price on the left, the phone in the middle and the clock and buttons on the right. It takes less space between Trending and Best Deals.",
    html: () => `<div class="bn"><div class="l">${kick}${huge()}<p class="was">Was <s>${ghs(D0.was)}</s> · Save ${ghs(D0.save)}</p></div><div class="m"><img src="${extras[0].photo}" alt="" class="b1"><img src="${D0.photos[0]}" alt="" class="b2"><span class="stk">${D0.off}%<br>off</span></div><div class="r"><h2>${D0.name}</h2><p class="t">Ends in</p>${clock("cd box")}<p class="left">Only ${D0.left} left at this price</p><div class="ctas">${buy}${bag()}</div></div></div>`,
    css: `.dq .bn{display:grid;grid-template-columns:1.3fr .8fr 1fr;align-items:center;gap:20px;border-radius:28px;padding:34px 48px;color:#fff;background:linear-gradient(110deg,#1aa3e0,#0e7fc0 55%,#073f6b);min-height:380px;overflow:hidden}
.dq .kick{color:#9fdcff}.dq .huge{font-size:92px;font-weight:900;letter-spacing:-.05em;line-height:.95;margin:10px 0 8px;white-space:nowrap}.dq .was{color:#cfe3f3;font-size:17px}.dq .was s{color:#9fb6cc}
.dq .m{position:relative;height:330px}.dq .m img{position:absolute;object-fit:contain;filter:drop-shadow(0 24px 22px #04192c66)}.dq .b1{left:-2%;top:34%;height:46%}.dq .b2{left:22%;top:6%;height:88%;max-width:78%}
.dq .stk{left:-8px;right:auto;top:0;width:86px;height:86px;font-size:16px;color:#0d1324}
.dq h2{font-size:26px;margin:0 0 12px}.dq .t{font-size:14px;color:#cfe3f3;margin-bottom:6px}
.dq .box b{background:#fff;color:#0d1324;border-radius:10px;padding:6px 10px;font-size:22px}.dq .box i{padding:0 3px}
.dq .left{color:#ffd166;font-weight:600;font-size:14px;margin:12px 0 16px}
.dq .btn{background:#fff;color:#0d1324;padding:12px 18px;font-size:15px}.dq .btn.line{background:transparent;color:#fff;border-color:#ffffff66}.dq .ctas{margin:0}
@container (max-width:700px){.dq .bn{grid-template-columns:1fr;padding:20px 18px 24px;gap:6px}.dq .huge{font-size:60px}.dq .m{height:240px;order:-1}.dq .b2{left:28%}.dq .b1{left:4%}.dq .stk{width:76px;height:76px;font-size:14px;left:auto;right:6px}.dq h2{font-size:22px}.dq .box b{font-size:17px}}`,
  },
];

function artStack() {
  return `<img src="${extras[0].photo}" alt="" class="a1"><img src="${D0.photos[0]}" alt="" class="a2"><img src="${extras[1].photo}" alt="" class="a3">`;
}

copyFileSync(path.join(root, "public/images/badges/warranty-1-year.png"), path.join(here, "img/warranty-1-year.png"));

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  return `<img class="ctx" src="img/${k}-above.jpg" alt="Live site: Our Trending Products"><section class="sec"><div class="w">${d.html()}</div></section><img class="ctx" src="img/${k}-below.jpg" alt="Live site: Best Deals">`;
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure deal of the day designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* Review board for 10 "Deal of the Day" designs, live at 1440px desktop and 390px phone. */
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
<nav class="pick-nav" aria-label="Choose a design"><div class="in"><strong>techassure <span>· deal of the day</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide, live. Trending Products above and Best Deals below are screenshots of the live site.</p>
  <div class="stagebox"><div class="fit"><div class="frame d-${d.id}">${view(d, false)}</div></div></div>
  <div class="row2x"><div><p class="label" style="padding-inline:0">Phone, scrolled to the section (scroll inside it)</p><div class="phone"><div class="frame d-${d.id}">${view(d, true)}</div></div></div>
  <div class="notes"><h2>Real data in every design</h2><ul><li><b>The deal:</b> ${D0.name} ${D0.size}, ${ghs(D0.price)} (was ${ghs(D0.was)}, ${D0.off}% off), the product you set as Deal of the Day.</li><li><b>Stock:</b> ${D0.left} left at this price, read from your stock, so it drops as people buy.</li><li><b>Clock:</b> counts down to midnight in Ghana, when the next day's deal takes over.</li><li><b>Accessories and colours</b> come from your catalogue: ${extras.map((x) => `${x.name} ${ghs(x.price)}`).join(", ")}; Fold7 in Black and Mint.</li></ul></div></div>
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
