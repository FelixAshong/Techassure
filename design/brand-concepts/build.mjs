// Builds index.html: 10 live designs for the home page brand strip (under the trust bar).
// Every design uses the site's real logo files, moves for real, shows each brand once
// (no brand in two rows), has no title, no View All, no outlines and no links.
// Each sits between screenshots of the live site (trust bar above, Trending Products below),
// at 1440px desktop width and on a 390px phone.
// Run: node design/brand-concepts/build.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
mkdirSync(path.join(here, "img"), { recursive: true });

/* ---------- the 13 brands, in the site's order, from src/data/brands.ts ---------- */
const ORDER = ["apple", "samsung", "lenovo", "jbl", "canon", "hp", "lg", "bose", "sony", "dell", "playstation", "xbox", "intel"];
const src = readFileSync(path.join(root, "src/data/brands.ts"), "utf8");
const B = ORDER.map((id) => {
  const m = src.match(new RegExp(`id: "${id}", name: "([^"]+)", src: "([^"]+)", width: (\\d+), height: (\\d+)`));
  const file = path.basename(m[2]);
  copyFileSync(path.join(root, "public", m[2]), path.join(here, "img", file));
  // Same optical sizing as the site (HomeSections.tsx logoSize): equal area, capped.
  const ratio = m[3] / m[4];
  let h = Math.min(52, Math.sqrt(5800 / ratio)), w = h * ratio;
  if (w > 160) [w, h] = [160, 160 / ratio];
  return { id, name: m[1], file, w: Math.round(w), h: Math.round(h) };
});
// Logos that sit in a coloured box: keep their colours on dark bands.
const BOXED = new Set(["lenovo"]);
const half = Math.ceil(B.length / 2);
const TOP = B.slice(0, half), BOT = B.slice(half);

/* ---------- pieces ---------- */
const logo = (b, hidden) => `<img src="img/${b.file}" alt="${hidden ? "" : b.name}" style="--w:${b.w};--h:${b.h}" data-id="${b.id}"${BOXED.has(b.id) ? " data-keep" : ""}>`;
const list = (xs, hidden) => `<ul${hidden ? ' aria-hidden="true"' : ""}>${xs.map((b) => `<li>${logo(b, hidden)}</li>`).join("")}</ul>`;
/** A marquee row: the list twice so the loop is seamless; the copy is hidden from screen readers. */
const row = (xs, dir, secs, cls = "") => `<div class="mq ${cls}" data-dir="${dir}" style="--dur:${secs}s"><div class="trk">${list(xs)}${list(xs, true)}</div></div>`;

const D = [
  {
    id: "drift",
    name: "Two-Row Drift",
    refs: "Stripe and Shopify customer-logo strips: two rows sliding in opposite directions",
    why: "What the site has now, tidied up: seven brands on top sliding right, six below sliding left. Each brand appears once. Logos keep their own colours and sit straight on the page.",
    html: () => `<div class="fade">${row(TOP, "right", 46)}${row(BOT, "left", 40)}</div>`,
    css: ``,
  },
  {
    id: "ribbon",
    name: "Single Ribbon",
    refs: "Vercel and Linear: one slow row of logos with soft faded edges",
    why: "All 13 brands in one calm row. It takes half the height of two rows, so Trending Products comes up sooner, which matters on phones.",
    html: () => `<div class="fade">${row(B, "left", 70)}</div>`,
    css: `.d2 .sec{padding-block:30px}`,
  },
  {
    id: "mono",
    name: "Grey to Colour",
    refs: "Notion and Shopify Plus: grey logos that light up in their own colour",
    why: "Logos show in soft grey, so thirteen brand colours don't fight your product photos below. Hovering a row brings its colours back. On phones they show in colour.",
    html: () => `<div class="fade">${row(TOP, "right", 46)}${row(BOT, "left", 40)}</div>`,
    css: `.d3 img{filter:grayscale(1);opacity:.55;transition:filter .3s,opacity .3s}.d3 .mq:hover img{filter:none;opacity:1}
@container (max-width:700px){.d3 img{filter:none;opacity:1}}`,
  },
  {
    id: "flyer",
    name: "Flyer Band",
    refs: "techassure's own Instagram flyers: the sky-blue background behind every price post",
    why: "The two rows sit on a full-width band in your flyer blue, the same colour as the product cards. It ties the brand strip to the trust bar and the cards below.",
    html: () => `<div class="band"><div class="fade">${row(TOP, "right", 46)}${row(BOT, "left", 40)}</div></div>`,
    css: `.d4 .sec{padding:28px 0}.d4 .band{background:linear-gradient(180deg,#c6e5f8,#a9d7f3);border-radius:20px;padding:22px 0}`,
  },
  {
    id: "night",
    name: "Night Band",
    refs: "Samsung and Apple keynote pages; the deep night blue of techassure's hero slider",
    why: "A dark band in the hero's navy with the logos in white. It reads as a premium 'official brands' strip and repeats the hero colour lower on the page. Lenovo keeps its red box.",
    html: () => `<div class="band"><div class="fade">${row(TOP, "right", 46)}${row(BOT, "left", 40)}</div></div>`,
    css: `.d5 .sec{padding:28px 0}.d5 .band{background:radial-gradient(130% 160% at 62% 50%,#1c5a8a 0%,#253c74 45%,#342059 100%);border-radius:20px;padding:24px 0}
.d5 img:not([data-keep]){filter:brightness(0) invert(1)}`,
  },
  {
    id: "still",
    name: "Still Grid",
    refs: "Apple and Best Buy brand rows: logos placed evenly, no movement",
    why: "No motion at all: all 13 logos laid out evenly in two centred lines. Every brand is on screen at once, so nobody waits for a logo to slide past.",
    html: () => `<div class="grid">${B.map((b) => `<div>${logo(b)}</div>`).join("")}</div>`,
    css: `.d6 .grid{display:flex;flex-wrap:wrap;justify-content:center;gap:26px 0}.d6 .grid>div{width:calc(100%/7);height:56px;display:grid;place-items:center;padding:0 18px}
@container (max-width:700px){.d6 .grid{gap:18px 0}.d6 .grid>div{width:calc(100%/3);height:44px;padding:0 10px}}`,
  },
  {
    id: "tapes",
    name: "Crossed Tapes",
    refs: "Gymshark and Nike launch pages: two tilted tapes crossing, each scrolling",
    why: "Two slightly tilted tapes cross like a sale banner: an ink tape sliding right and an ocean-blue tape sliding left, with white logos. Loud and lively, closer to your flyer energy.",
    html: () => `<div class="tapes"><div class="tape a">${row(TOP, "right", 46)}</div><div class="tape b">${row(BOT, "left", 40)}</div></div>`,
    css: `.d7 .tapes{position:relative;height:250px;overflow:hidden;margin-inline:-36px}
.d7 .tape{position:absolute;left:-12%;right:-12%;padding:6px 0}.d7 .tape.a{top:34px;background:#0d1324;transform:rotate(-2.2deg)}.d7 .tape.b{top:132px;background:#0e7fc0;transform:rotate(2deg)}
.d7 img:not([data-keep]){filter:brightness(0) invert(1)}
@container (max-width:700px){.d7 .tapes{height:180px;margin-inline:-16px}.d7 .tape.a{top:24px}.d7 .tape.b{top:96px}}`,
  },
  {
    id: "spot",
    name: "Spotlight",
    refs: "Apple Watch band picker and Sony's product carousels: the centre item large, the rest small and faded",
    why: "One row that steps one brand at a time. The brand in the middle is full size and colour, the others smaller and faded, so each brand gets its moment.",
    html: () => `<div class="spot fade" data-spot><ul>${B.map((b) => `<li>${logo(b)}</li>`).join("")}</ul></div>`,
    css: `.d8 .spot{overflow:hidden;height:110px;display:flex;align-items:center}.d8 .spot ul{display:flex;align-items:center;margin:0;padding:0;list-style:none;transition:transform .7s cubic-bezier(.6,0,.2,1)}
.d8 .spot li{flex:none;width:200px;height:90px;display:grid;place-items:center;padding:0 24px;transform:scale(.72);opacity:.35;filter:grayscale(1);transition:transform .7s,opacity .7s,filter .7s}
.d8 .spot li.on{transform:scale(1.25);opacity:1;filter:none}
@container (max-width:700px){.d8 .spot li{width:140px;padding:0 16px}}`,
  },
  {
    id: "bigsmall",
    name: "Big and Small",
    refs: "Framer and Webflow template showcases: one large slow row over a smaller faster row",
    why: "The top row of brands is larger and slow; the bottom row smaller and quicker, sliding the other way. The difference in size and speed gives depth without any boxes or colour.",
    html: () => `<div class="fade">${row(TOP, "right", 60, "big")}${row(BOT, "left", 30, "small")}</div>`,
    css: `.d9 .big li{height:84px}.d9 .big{--s:1.25}.d9 .small li{height:50px}.d9 .small{--s:.62}
@container (max-width:700px){.d9 .big{--s:.9}.d9 .small{--s:.5}}`,
  },
  {
    id: "columns",
    name: "Rising Columns",
    refs: "Framer and Linear logo walls: columns that drift up and down in turn",
    why: "Logos move in columns instead of rows: one column rises, the next falls. It fills a block with gentle movement and still shows each brand only once.",
    html: () => {
      const cols = (n) => Array.from({ length: n }, (_, i) => B.filter((_, k) => k % n === i));
      const wall = (n, cls) => `<div class="wall ${cls}">${cols(n).map((c, i) => `<div class="col" data-dir="${i % 2 ? "down" : "up"}" style="--dur:${18 + i * 3}s"><div class="vt">${list(c)}${list(c, true)}</div></div>`).join("")}</div>`;
      return `${wall(4, "wd")}${wall(3, "wp")}`;
    },
    css: `.d10 .wall{height:260px;display:grid;gap:0;overflow:hidden;mask-image:linear-gradient(180deg,transparent,#000 18%,#000 82%,transparent)}
.d10 .wd{grid-template-columns:repeat(4,1fr)}.d10 .wp{display:none;grid-template-columns:repeat(3,1fr)}
.d10 .col{overflow:hidden}.d10 .vt{animation:vUp var(--dur) linear infinite}.d10 .col[data-dir=down] .vt{animation-name:vDown}
.d10 .col ul{display:grid;margin:0;padding:0;list-style:none}.d10 .col li{height:96px;display:grid;place-items:center;padding:0 20px}
.d10 .wall:hover .vt{animation-play-state:paused}
@keyframes vUp{from{transform:translateY(0)}to{transform:translateY(-50%)}}@keyframes vDown{from{transform:translateY(-50%)}to{transform:translateY(0)}}
@container (max-width:700px){.d10 .wd{display:none}.d10 .wp{display:grid}.d10 .col li{height:84px;padding:0 10px}}
@media (prefers-reduced-motion:reduce){.d10 .vt{animation:none}}`,
  },
];

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  return `<img class="ctx" src="img/${k}-above.jpg" alt="Live site: trust bar"><section class="sec" aria-label="Brands we sell"><div class="w">${d.html()}</div></section><img class="ctx" src="img/${k}-below.jpg" alt="Live site: Our Trending Products">`;
};

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure brand strip designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800&display=swap">
<style>
/* Review board for 10 brand-strip designs, live (animated) at 1440px desktop and 390px phone. */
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
.frame{container-type:inline-size;position:relative;background:#fff;color:#0d1324;font-family:"DM Sans",system-ui,sans-serif;overflow:hidden}
.fit .frame{width:1440px;zoom:var(--z,1)}
.row2{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:410px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:410px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{width:390px;height:780px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}
/* inside the sample */
.frame .ctx{display:block;width:100%;height:auto}
.frame .w{max-width:1400px;margin:0 auto;padding-inline:36px}
.frame .sec{padding:40px 0}
.frame ul{margin:0;padding:0;list-style:none}
.frame li img,.frame .grid img{display:block;width:calc(var(--w) * var(--s,1) * 1px);height:calc(var(--h) * var(--s,1) * 1px);max-width:100%;object-fit:contain}
.frame .ctx{display:block}
.frame .fade{display:grid;gap:18px;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.frame .mq{overflow:hidden}
.frame .trk{display:flex;width:max-content;animation:mqL var(--dur,40s) linear infinite}
.frame .mq[data-dir=right] .trk{animation-name:mqR}
.frame .mq:hover .trk{animation-play-state:paused}
.frame .trk ul{display:flex}
.frame .trk li{width:max(180px,100cqw/5.4);height:64px;display:grid;place-items:center;padding:0 28px}
@keyframes mqL{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes mqR{from{transform:translateX(-50%)}to{transform:translateX(0)}}
@container (max-width:700px){.frame .w{padding-inline:16px}.frame .sec{padding:26px 0}.frame .trk li{width:max(120px,100cqw/3.2);height:52px;padding:0 20px}}
@container (max-width:700px){.frame .w{--s:.72}}
@media (prefers-reduced-motion:reduce){.frame .trk{animation:none}}
${D.map((d) => d.css).join("\n")}
@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
</style>
</head>
<body>
<nav class="pick" aria-label="Choose a design"><div class="in"><strong>techassure <span>· brand strip</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Design ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide, live. The trust bar above and Trending Products below are screenshots of the live site. Hover to pause.</p>
  <div class="stagebox"><div class="fit"><div class="frame d${i + 1}">${view(d, false)}</div></div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone, scrolled to the section (scroll inside it)</p><div class="phone"><div class="frame d${i + 1}">${view(d, true)}</div></div></div>
  <div class="notes"><h2>Same in every design</h2><ul><li><b>Your 13 brands, each once:</b> ${B.map((b) => b.name).join(", ")}. No brand appears in two rows.</li><li><b>Current logos:</b> the same files the site uses now, including the HP, PlayStation, Xbox and Intel marks you sent.</li><li><b>No title, no View All, no outlines,</b> and the logos are not links.</li><li><b>Calm for everyone:</b> movement pauses on hover and stops for visitors whose phone is set to reduce motion.</li></ul></div></div>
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
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { f.scrollTop = f.querySelector(".sec").offsetTop - 160; });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step)); });
  document.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  window.addEventListener("resize", fit);
  show(location.hash.slice(1), false);

  /* Spotlight: step one brand at a time; the logo in the middle is lit. */
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-spot]").forEach((box) => {
    const ul = box.querySelector("ul");
    const light = () => {
      const lis = [...ul.children], w = lis[0].offsetWidth, mid = Math.floor(box.clientWidth / w / 2);
      lis.forEach((li, i) => li.classList.toggle("on", i === mid));
    };
    let paused = false;
    box.addEventListener("mouseenter", () => (paused = true));
    box.addEventListener("mouseleave", () => (paused = false));
    light();
    if (still) return;
    setInterval(() => {
      if (paused || !box.offsetParent) return;
      const w = ul.children[0].offsetWidth;
      ul.style.transform = "translateX(" + -w + "px)";
      setTimeout(() => {
        ul.style.transition = "none";
        ul.appendChild(ul.children[0]);
        ul.style.transform = "translateX(0)";
        ul.offsetWidth;
        ul.style.transition = "";
        light();
      }, 720);
      setTimeout(() => { const lis = [...ul.children], mid = Math.floor(box.clientWidth / w / 2); lis.forEach((li, i) => li.classList.toggle("on", i === mid + 1)); }, 0);
    }, 2000);
  });
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} designs, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, ${B.length} logos`);
