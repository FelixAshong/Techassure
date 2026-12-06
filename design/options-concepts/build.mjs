// Builds index.html: 5 ways for the product card's "Add to bag" to handle products that come in
// several versions (storage, SIM, network lock, Wi-Fi/cellular, colour). Each is shown working on
// the home page's product tiles, at desktop width (1440px, scaled) and on a 390px phone.
// Products, versions, colours, prices and stock come from the live mock database.
// Run: node design/options-concepts/build.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
mkdirSync(path.join(here, "img"), { recursive: true });

/* Swatch colours: the same table the product page uses (src/lib/colors.ts). */
const swatchSrc = readFileSync(path.join(root, "src/lib/colors.ts"), "utf8");
const SWATCH = Object.fromEntries([...swatchSrc.matchAll(/^\s+"?([a-z ]+?)"?: "(#[0-9a-f]{6})"/gim)].map((m) => [m[1], m[2]]));

const OPTION = { phones: "Storage", tablets: "Storage", laptops: "Configuration", audio: "Option", gaming: "Edition", accessories: "Option", wearables: "Size" };
const SLUGS = [
  "iphone-18-pro-max", "iphone-17-pro-max", "iphone-13", "iphone-12", "ipad-11th-gen-a16", "samsung-galaxy-s25-ultra",
  "macbook-air-13-m4", "ipad-air-13-m4", "airpods-4", "dualsense-wireless-controller", "airpods-pro-3", "apple-20w-usb-c-power-adapter",
];
const COND = { new: "New", "uk-used": "UK used", "open-box": "Open box", refurbished: "Refurbished" };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const used = new Set();
const pic = (src) => {
  const file = src.split("/").pop();
  if (!existsSync(path.join(root, "public", src))) return null;
  used.add(file);
  return `img/${file}`;
};

const products = SLUGS.map((s) => db.products.find((p) => p.slug === s)).filter(Boolean).map((p) => {
  const variants = p.variants.filter((v) => v.stock > 0).map((v) => ({ id: v.id, label: v.label, price: v.price, was: v.compareAtPrice ?? null }));
  const colors = p.colors ?? [];
  // A photo belongs to a colour when its file name has "-<colour>" in it (as on the product page).
  const shots = Object.fromEntries(colors.map((c) => [c, p.images.find((src) => src.includes(`-${slug(c)}`))]).filter(([, v]) => v).map(([c, v]) => [c, pic(v)]));
  const lead = [...variants].sort((a, b) => Number(/locked/i.test(a.label) && !/unlocked/i.test(a.label)) - Number(/locked/i.test(b.label) && !/unlocked/i.test(b.label)) || a.price - b.price)[0];
  return {
    slug: p.slug, name: p.name, cond: COND[p.condition], option: OPTION[p.category] ?? "Option",
    card: pic(p.cardImage ?? p.images[0]), shots, colors, swatch: Object.fromEntries(colors.map((c) => [c, SWATCH[c.toLowerCase()] ?? "#c9ccd3"])),
    variants, lead: lead.id, warranty: p.warrantyMonths === 12,
  };
});
for (const f of used) copyFileSync(path.join(root, "public/images/products", f), path.join(here, "img", f));
copyFileSync(path.join(root, "public/images/badges/warranty-1-year.png"), path.join(here, "img/warranty-1-year.png"));

/* ---------- the 5 options ---------- */
const D = [
  {
    id: "today",
    name: "Today: adds the cheapest version",
    refs: "how your cards work now",
    why: "Tapping Add to bag puts the cheapest unlocked version in the bag, in the first colour, and says only “Added to cart”. Quick, but the shopper isn't told which storage, SIM or colour they got, so some will check out with the wrong one. Shown first so you can compare.",
    notes: ["<b>One tap</b>, no questions.", "<b>Risk:</b> wrong version ordered; you sort it out by phone after payment.", "Products with one version (charger, AirPods Pro 3) behave the same in every option."],
  },
  {
    id: "page",
    name: "“Choose options” opens the product page",
    refs: "Amazon (“See options”), Shopify's standard theme, Currys",
    why: "Cards for products with versions say “Choose options” and open the product page, where the shopper picks storage, SIM, network and colour with the photos and full details in front of them. Products with one version keep “Add to bag”.",
    notes: ["<b>Simplest and safest</b>: every choice is made on the page built for it.", "<b>One extra step</b> for phones and iPads.", "Nothing new to build except the button label."],
  },
  {
    id: "sheet",
    name: "Quick pick pop-up",
    refs: "Shopify's “Quick add” pop-up, Jumia's “Please select a variation” pop-up",
    why: "“Choose options” opens a pop-up over the page (a panel from the bottom on phones) with the same option buttons as the product page, the price for the chosen version and an Add to bag button. The shopper stays on the home or shop page.",
    notes: ["<b>No page change</b>: good for adding several things in one go.", "Price and photo change with each choice; versions you don't have are greyed out.", "After adding, it says exactly what went in the bag."],
  },
  {
    id: "card",
    name: "Pick on the card",
    refs: "fashion stores that show sizes on the card before adding (Zalando, Mango)",
    why: "Tapping Add to bag turns the card over to show the options right there, with the price of the chosen version on the button. Nothing covers the rest of the page.",
    notes: ["<b>Fastest for people who know what they want.</b>", "On phones the options fill the whole card, and the product photo is hidden while choosing.", "Tap × to turn the card back."],
  },
  {
    id: "after",
    name: "Add, then confirm",
    refs: "Best Buy's “Added to cart” pop-up, Amazon's added-to-cart page",
    why: "Add to bag works in one tap as today, then a panel slides in showing the exact version that was added, with the options right there to change it before going to the bag.",
    notes: ["<b>Keeps the one-tap add</b> and still makes the version clear.", "Easy to miss the panel and keep the default version.", "The panel doubles as a mini bag with “View bag” and “Checkout”."],
  },
];

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure: Add to bag for products with options</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>
/* Review board: 5 ways to handle Add to bag for products with versions, on the live tile design. */
:root{color-scheme:light dark;--bg:light-dark(#eef1f5,#0f1218);--card:light-dark(#fff,#181c24);--fg:light-dark(#12141c,#eceef4);--mute:light-dark(#5d6475,#9aa2b6);--line:light-dark(#dfe2ea,#2a2f3b);--acc:light-dark(#0e7fc0,#4fc3f0)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 "DM Sans",system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;cursor:pointer}
.pick{position:sticky;top:0;z-index:60;background:var(--card);border-bottom:1px solid var(--line)}
.pick .in{display:flex;gap:12px;align-items:center;padding:10px max(16px,3vw);overflow-x:auto;scrollbar-width:thin}
.pick strong{flex:none;white-space:nowrap;font-size:14px}.pick strong span{color:var(--mute);font-weight:500}
.pick a{flex:none;display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:13px;color:var(--fg);text-decoration:none;white-space:nowrap}
.pick a b{color:var(--mute)}.pick a[aria-current=true]{background:var(--fg);color:var(--bg);border-color:var(--fg)}.pick a[aria-current=true] b{color:inherit;opacity:.7}
.brief{max-width:1320px;margin:0 auto;padding:22px max(16px,3vw) 10px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:20px;align-items:start}
.brief .no{font-size:42px;line-height:1;font-weight:800;color:var(--acc)}.brief h1{font-size:28px;line-height:1.15;margin:0}
.brief p{margin:6px 0 0;color:var(--mute);max-width:84ch}.brief .refs{color:var(--fg);font-size:14px}.brief .refs span{color:var(--mute)}
.navb{display:flex;gap:6px}.nb{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:9px 12px;font-size:13px;min-height:40px}
.label{max-width:1320px;margin:0 auto;padding:6px max(16px,3vw);font-size:13px;color:var(--mute);font-weight:600}
.stagebox{max-width:1320px;margin:0 auto 10px;padding:0 max(16px,3vw)}
.fit{border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--line),0 18px 40px -30px #0008}
.fit .frame{width:1440px;zoom:var(--z,1)}
.row2{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:410px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:410px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c}
.phone .frame{width:390px;height:780px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:5px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}

/* ---- the storefront, as built (ProductCard tile + Home grid) ---- */
.frame{container-type:inline-size;position:relative;overflow:hidden;background:#fff;color:#0d1324;font-family:"DM Sans",system-ui,sans-serif}
.phone .frame{overflow-x:hidden;overflow-y:auto}
.frame p,.frame h2,.frame h3{margin:0}
.frame .w{max-width:1400px;margin:0 auto;padding:40px 36px 56px}
.frame .head{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
.frame .head h2{font-size:28px;font-weight:700;letter-spacing:-.02em}.frame .head a{color:#0e7fc0;font-weight:700;font-size:15px;text-decoration:none}
.frame .grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:18px}
.t{position:relative;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:start;padding:14px 12px 16px;border-radius:20px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3);text-align:center;overflow:hidden}
.t .tag{justify-self:start;padding:4px 8px;border-radius:4px;background:#0e7fc0;color:#fff;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.t .tag[data-deal]{background:#0d1324}
.t .fav{position:absolute;right:10px;top:10px;z-index:1;width:30px;height:30px;border-radius:50%;border:0;display:grid;place-items:center;background:#fff;color:#5f6880}
.t .ph{position:relative;display:block;width:100%;aspect-ratio:1.05}
.t .ph>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:4% 6% 8%;filter:drop-shadow(0 12px 12px #04192c33)}
.t .ph .wb{inset:auto auto 4px 0;width:18.7%;max-width:45px;height:auto;padding:0;filter:drop-shadow(0 3px 4px #04192c40)}
.t h3{width:100%;margin:6px 0 8px;padding:7px 2px;border-block:1px solid #0d132473;font-size:13px;font-weight:600;line-height:1.3;letter-spacing:.06em;text-transform:uppercase;min-height:calc(2.6em + 16px);display:grid;place-items:center}
.t .pr{display:grid;line-height:1.05}.t .pr small,.t .pr s{color:#3a5470;font-size:12px}.t .pr b{font-size:24px;font-weight:900;letter-spacing:-.02em}
.t .add{margin-top:12px;display:inline-flex;align-items:center;gap:6px;padding:9px 16px;border:0;border-radius:10px;background:#0d1324;color:#fff;font-size:13px;font-weight:700;white-space:nowrap}
.t .add:hover{background:#0e7fc0}.t .add.opt{background:#fff;color:#0d1324;box-shadow:inset 0 0 0 1.5px #0d1324}.t .add.opt:hover{background:#0d1324;color:#fff}
.t .vers{margin-top:6px;font-size:11.5px;color:#3a5470;font-weight:600}
@container (max-width:700px){
  .frame .w{padding:24px 14px 40px}.frame .head h2{font-size:21px}.frame .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .t{padding:12px 8px 14px}.t .tag{max-width:calc(100% - 34px);padding:3px 6px;font-size:9.5px;letter-spacing:.04em}.t h3{font-size:12px;letter-spacing:.03em}.t .pr b{font-size:20px}.t .add{gap:5px;padding:9px 12px}
}

/* shared option buttons (same look as the product page chips) */
.og{display:grid;gap:6px;text-align:left}.og+.og{margin-top:12px}
.og>span{font-size:12px;font-weight:700;color:#3a4258}.og>span em{font-style:normal;font-weight:500;color:#5f6880}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{border:1.5px solid #d5dbe5;background:#fff;border-radius:10px;padding:7px 11px;font-size:13px;font-weight:600;color:#0d1324;line-height:1.2}
.chip small{display:block;font-size:11px;font-weight:500;color:#5f6880}
.chip[aria-pressed=true]{border-color:#0e7fc0;box-shadow:inset 0 0 0 1px #0e7fc0;background:#e7f5fc}
.chip[data-none]{opacity:.45;text-decoration:line-through}
.sw{width:30px;height:30px;border-radius:50%;border:2px solid #fff;background:var(--c);box-shadow:0 0 0 1.5px #d5dbe5;padding:0}
.sw[aria-pressed=true]{box-shadow:0 0 0 2px #0e7fc0}
.cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:0;border-radius:12px;padding:13px 16px;background:#0d1324;color:#fff;font-weight:800;font-size:15px}
.cta:hover{background:#0e7fc0}
.ghost{display:flex;align-items:center;justify-content:center;width:100%;border:1.5px solid #d5dbe5;border-radius:12px;padding:12px 16px;background:#fff;font-weight:700;font-size:14px;color:#0d1324}

/* toast (today) */
.toast{position:absolute;right:20px;bottom:20px;z-index:20;display:flex;gap:14px;align-items:center;max-width:360px;padding:14px 16px;border-radius:14px;background:#0d1324;color:#fff;box-shadow:0 20px 40px -18px #000a;font-size:14px}
.toast b{display:block}.toast small{opacity:.75}.toast a{margin-left:auto;color:#7fd3ff;font-weight:700;white-space:nowrap;text-decoration:none}
.toast[hidden]{display:none}

/* page hand-off note (option 02) */
.go{position:absolute;inset:0;z-index:20;display:grid;place-items:center;background:#04192c99;padding:20px}
.go[hidden]{display:none}.go>div{max-width:420px;background:#fff;border-radius:18px;padding:22px;text-align:center;display:grid;gap:10px}
.go h4{margin:0;font-size:19px}.go p{color:#5f6880;font-size:14px}

/* pop-up / sheet (03) and drawer (05) */
.scrim{position:absolute;inset:0;z-index:30;background:#04192c80}
.scrim[hidden]{display:none}
.modal{position:absolute;z-index:31;left:50%;top:50%;transform:translate(-50%,-50%);width:760px;max-height:calc(100% - 40px);overflow:auto;display:grid;grid-template-columns:300px minmax(0,1fr);gap:24px;padding:24px;border-radius:22px;background:#fff;box-shadow:0 40px 80px -30px #000b}
.modal[hidden],.drawer[hidden]{display:none}
.mimg{position:relative;aspect-ratio:1;border-radius:16px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}.mimg img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:8%}
.mbody{display:grid;align-content:start;gap:4px}
.mbody h4{margin:0;font-size:21px;line-height:1.2;padding-right:30px}.mbody .cond{font-size:13px;color:#5f6880}
.mbody .price{margin:6px 0 14px;font-size:26px;font-weight:900}.mbody .price s{margin-left:8px;font-size:14px;font-weight:500;color:#7a8399}
.mbody .foot{display:grid;gap:8px;margin-top:18px}.mbody .full{font-size:13px;font-weight:700;color:#0e7fc0;text-align:center;text-decoration:none}
.x{position:absolute;right:14px;top:14px;width:34px;height:34px;border:0;border-radius:50%;background:#f2f3f5;display:grid;place-items:center;z-index:2}
.done{display:grid;gap:6px;padding:12px 14px;border-radius:12px;background:#e9f8ef;color:#0f5c36;font-size:14px}.done b{display:flex;align-items:center;gap:8px}
.drawer{position:absolute;z-index:31;right:0;top:0;bottom:0;width:420px;overflow:auto;padding:24px;background:#fff;box-shadow:-30px 0 60px -30px #000a;display:grid;align-content:start;gap:16px}
.drawer h4{margin:0;font-size:20px;display:flex;align-items:center;gap:8px;color:#0f7b53}
.line{display:grid;grid-template-columns:88px minmax(0,1fr);gap:14px;align-items:center;padding:12px;border:1px solid #e7eaf1;border-radius:14px}
.line .mimg{border-radius:10px}.line b{display:block;font-size:15px}.line span{font-size:13px;color:#5f6880}.line em{display:block;font-style:normal;font-weight:800;margin-top:4px}
.drawer .change{border-top:1px solid #e7eaf1;padding-top:14px}
.drawer .change>p{font-size:13px;font-weight:700;color:#3a4258;margin-bottom:10px}
@container (max-width:700px){
  .modal{left:0;right:0;top:auto;bottom:0;transform:none;width:auto;max-height:88%;grid-template-columns:1fr;gap:12px;padding:18px 16px 20px;border-radius:22px 22px 0 0}
  .modal .mimg{width:120px;justify-self:start}
  .drawer{left:0;top:auto;width:auto;max-height:88%;border-radius:22px 22px 0 0;padding:18px 16px 20px}
  .toast{left:12px;right:12px;bottom:12px;max-width:none}
}

/* in-card panel (04) */
.panel{position:absolute;inset:0;z-index:3;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;padding:12px 10px 12px;border-radius:20px;background:#fff;text-align:left}
.panel[hidden]{display:none}
.panel .top{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.04em}
.panel .top button{width:28px;height:28px;border:0;border-radius:50%;background:#f2f3f5;display:grid;place-items:center;flex:none}
.panel .scroll{overflow:auto;scrollbar-width:thin}
.panel .og+.og{margin-top:8px}.panel .og>span{font-size:11px}.panel .chip{padding:5px 8px;font-size:12px;border-radius:8px}.panel .chip small{display:none}.panel .sw{width:24px;height:24px}
.panel .cta{padding:10px 8px;font-size:13px;border-radius:10px}
.panel .ok{display:grid;place-items:center;align-content:center;gap:6px;text-align:center;font-size:13px;color:#0f5c36;font-weight:600}
</style>
</head>
<body>
<nav class="pick" aria-label="Choose an option"><div class="in"><strong>techassure <span>· Add to bag for products with options</span></strong>${D.map((d, i) => `<a href="#${d.id}" data-id="${d.id}"><b>${String(i + 1).padStart(2, "0")}</b>${d.name.replace(/^Today: .*/, "Today")}</a>`).join("")}</div></nav>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="Option ${i + 1}: ${d.name}"${i ? " hidden" : ""}>
  <div class="brief"><div class="no">${String(i + 1).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide: the home page's product tiles. Press the buttons on the cards to try it.</p>
  <div class="stagebox"><div class="fit"><div class="frame" data-mode="${d.id}"></div></div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone, 390px (scroll and tap)</p><div class="phone"><div class="frame" data-mode="${d.id}"></div></div></div>
  <div class="notes"><h2>Notes</h2><ul>${d.notes.map((n) => `<li>${n}</li>`).join("")}<li><b>Live data:</b> versions, colours and prices are your real products. Greyed-out choices are versions you don't stock.</li></ul></div></div>
</section>`).join("\n")}
<script>
const P = ${JSON.stringify(products)};
const IDS = ${JSON.stringify(D.map((d) => d.id))};
const SEP = " · ";
const ghs = (n) => "GH₵" + n.toLocaleString("en-GH");
const svg = (d, s = 16) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
const BAG = svg('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>');
const SLIDERS = svg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>');
const HEART = svg('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>');
const X = svg('<path d="M18 6 6 18M6 6l12 12"/>', 16);
const CHECK = svg('<path d="M20 6 9 17l-5-5"/>', 18);
const ARROW = svg('<path d="M5 12h14M12 5l7 7-7 7"/>', 16);
const parts = (l) => l.split(SEP).map((s) => s.trim());

/* Same rules as src/lib/variant-options.ts */
function rows(p) {
  const ps = p.variants.map((v) => parts(v.label));
  const n = Math.max(...ps.map((x) => x.length));
  return Array.from({ length: n }, (_, i) => {
    const values = [...new Set(ps.map((x) => x[i]).filter(Boolean))];
    const all = (re) => values.every((v) => re.test(v));
    const name = all(/sim/i) ? "SIM" : all(/locked/i) ? "Network" : all(/wi-?fi|cellular/i) ? "Connectivity" : i === 0 ? p.option : all(/\\d\\s?(gb|tb)\\b/i) ? "Storage" : "Option";
    return { name, values, i };
  }).filter((r) => r.values.length > 1);
}
function variantFor(p, cur, i, value) {
  const now = parts(cur.label);
  const score = (v) => parts(v.label).filter((x, j) => j !== i && x === now[j]).length;
  return p.variants.filter((v) => parts(v.label)[i] === value).sort((a, b) => score(b) - score(a))[0];
}
const hasChoices = (p) => p.variants.length > 1 || p.colors.length > 1;
const lead = (p) => p.variants.find((v) => v.id === p.lead);
const versionText = (p, v, c) => [...parts(v.label), c].filter(Boolean).join(SEP);
const shot = (p, c) => (c && p.shots[c]) || p.card;

/* option picker HTML for a state {v, c} */
function picker(p, st) {
  const html = rows(p).map((r) => {
    const i = r.i;
    const now = parts(st.v.label);
    return '<div class="og"><span>' + r.name + ' <em>' + now[i] + '</em></span><div class="chips">' + r.values.map((val) => {
      const exact = p.variants.find((v) => parts(v.label).every((x, j) => (j === i ? x === val : x === now[j])));
      const target = exact || variantFor(p, st.v, i, val);
      return '<button type="button" class="chip" data-row="' + i + '" data-val="' + val + '" aria-pressed="' + (now[i] === val) + '"' + (exact ? "" : " data-none") + ">" + val + "<small>" + ghs(target.price) + "</small></button>";
    }).join("") + "</div></div>";
  }).join("");
  const cols = p.colors.length > 1 ? '<div class="og"><span>Colour <em>' + st.c + '</em></span><div class="chips">' + p.colors.map((c) => '<button type="button" class="sw" data-color="' + c + '" style="--c:' + p.swatch[c] + '" aria-label="' + c + '" aria-pressed="' + (c === st.c) + '"></button>').join("") + "</div></div>" : "";
  return html + cols;
}
function applyPick(p, st, btn) {
  if (btn.dataset.color) st.c = btn.dataset.color;
  else if (btn.dataset.row) st.v = variantFor(p, st.v, Number(btn.dataset.row), btn.dataset.val);
}

function card(p, mode) {
  const v = lead(p);
  const multi = hasChoices(p);
  const off = v.was ? Math.round((1 - v.price / v.was) * 100) : 0;
  const label = multi && (mode === "page" || mode === "sheet") ? '<button type="button" class="add opt" data-act>' + SLIDERS + " Choose options</button>" : '<button type="button" class="add" data-act>' + BAG + " Add to bag</button>";
  const vers = multi && (mode === "page" || mode === "sheet") ? '<p class="vers">' + (p.variants.length > 1 ? p.variants.length + " versions" : "") + (p.variants.length > 1 && p.colors.length > 1 ? " · " : "") + (p.colors.length > 1 ? p.colors.length + " colours" : "") + "</p>" : "";
  return '<article class="t" data-slug="' + p.slug + '"><span class="tag"' + (off ? " data-deal" : "") + ">" + (off ? "Mega sales" : p.cond) + '</span><button type="button" class="fav" aria-label="Save">' + HEART + '</button><span class="ph"><img src="' + p.card + '" alt="">' + (p.warranty ? '<img class="wb" src="img/warranty-1-year.png" alt="1 year warranty">' : "") + "</span><h3>" + p.name + '</h3><p class="pr">' + (v.was ? "<s>" + ghs(v.was) + "</s>" : "<small>From</small>") + "<b>" + ghs(v.price) + "</b></p>" + label + vers + (mode === "card" && multi ? '<div class="panel" hidden></div>' : "") + "</article>";
}

function mount(frame) {
  const mode = frame.dataset.mode;
  frame.innerHTML = '<div class="w"><div class="head"><h2>Best Deals</h2><a href="#">View All →</a></div><div class="grid">' + P.map((p) => card(p, mode)).join("") + "</div></div>" +
    '<div class="toast" hidden></div><div class="go" hidden></div><div class="scrim" hidden></div><div class="modal" hidden></div><div class="drawer" hidden></div>';
  const $ = (s) => frame.querySelector(s);
  const toast = (title, sub) => { const t = $(".toast"); t.innerHTML = "<div><b>" + title + "</b><small>" + sub + '</small></div><a href="#">View cart</a>'; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), 4500); };
  const closeAll = () => { ["scrim", "modal", "drawer", "go"].forEach((c) => ($("." + c).hidden = true)); };
  const phoneScrollTo = (el) => { if (frame.closest(".phone")) el.scrollIntoView({ block: "nearest" }); };

  function openModal(p) {
    const st = { v: lead(p), c: p.colors[0] };
    const m = $(".modal");
    const draw = (added) => {
      m.innerHTML = '<button type="button" class="x" data-close aria-label="Close">' + X + '</button><div class="mimg"><img src="' + shot(p, st.c) + '" alt=""></div><div class="mbody"><h4>' + p.name + '</h4><p class="cond">' + p.cond + ' · 1 year warranty</p><p class="price">' + ghs(st.v.price) + (st.v.was ? "<s>" + ghs(st.v.was) + "</s>" : "") + "</p>" + picker(p, st) +
        '<div class="foot">' + (added ? '<div class="done"><b>' + CHECK + " Added to your bag</b>" + versionText(p, st.v, st.c) + '</div><button type="button" class="cta">View bag &amp; checkout</button><button type="button" class="ghost" data-close>Keep shopping</button>' : '<button type="button" class="cta" data-add>' + BAG + " Add to bag · " + ghs(st.v.price) + '</button><a class="full" href="#">See full details</a>') + "</div></div>";
    };
    draw(false);
    m.onclick = (e) => { const b = e.target.closest(".chip,.sw"); if (b) { applyPick(p, st, b); draw(false); } if (e.target.closest("[data-add]")) draw(true); if (e.target.closest("[data-close]")) closeAll(); };
    $(".scrim").hidden = false; m.hidden = false; phoneScrollTo(m);
  }

  function openDrawer(p) {
    const st = { v: lead(p), c: p.colors[0] };
    const d = $(".drawer");
    const draw = () => {
      d.innerHTML = '<button type="button" class="x" data-close aria-label="Close">' + X + "</button><h4>" + CHECK + ' Added to your bag</h4><div class="line"><div class="mimg"><img src="' + shot(p, st.c) + '" alt=""></div><div><b>' + p.name + "</b><span>" + versionText(p, st.v, st.c) + "</span><em>" + ghs(st.v.price) + "</em></div></div>" +
        (hasChoices(p) ? '<div class="change"><p>Not the one you wanted? Change it here:</p>' + picker(p, st) + "</div>" : "") + '<button type="button" class="cta">Checkout · ' + ghs(st.v.price) + '</button><button type="button" class="ghost">View bag</button>';
    };
    draw();
    d.onclick = (e) => { const b = e.target.closest(".chip,.sw"); if (b) { applyPick(p, st, b); draw(); } if (e.target.closest("[data-close]")) closeAll(); };
    $(".scrim").hidden = false; d.hidden = false; phoneScrollTo(d);
  }

  function flip(cardEl, p) {
    const panel = cardEl.querySelector(".panel");
    const st = { v: lead(p), c: p.colors[0] };
    const draw = (added) => {
      panel.innerHTML = '<div class="top"><span>Choose</span><button type="button" data-back aria-label="Close">' + X + "</button></div>" + (added ? '<div class="ok">' + CHECK + "Added to bag<br><span style=\\"font-weight:500;color:#3a5470\\">" + versionText(p, st.v, st.c) + '</span></div><button type="button" class="cta" data-back>Done</button>' : '<div class="scroll">' + picker(p, st) + '</div><button type="button" class="cta" data-add>' + BAG + " " + ghs(st.v.price) + "</button>");
    };
    draw(false);
    panel.onclick = (e) => { e.stopPropagation(); const b = e.target.closest(".chip,.sw"); if (b) { applyPick(p, st, b); draw(false); } if (e.target.closest("[data-add]")) draw(true); else if (e.target.closest("[data-back]")) panel.hidden = true; };
    panel.hidden = false;
  }

  frame.addEventListener("click", (e) => {
    if (e.target.closest("a")) e.preventDefault();
    if (e.target.closest(".scrim")) closeAll();
    const act = e.target.closest("[data-act]");
    if (!act) return;
    const cardEl = act.closest(".t");
    const p = P.find((x) => x.slug === cardEl.dataset.slug);
    const v = lead(p);
    if (!hasChoices(p)) return toast("Added to cart", p.name);
    if (mode === "today") return toast("Added to cart", p.name);
    if (mode === "page") { const g = $(".go"); g.innerHTML = "<div><h4>Opens the " + p.name + ' page</h4><p>The shopper picks ' + rows(p).map((r) => r.name.toLowerCase()).concat(p.colors.length > 1 ? ["colour"] : []).join(", ").replace(/, ([^,]*)$/, " and $1") + ' there, with all the photos and details, then adds it to the bag.</p><button type="button" class="cta" data-close>OK</button></div>'; g.hidden = false; g.onclick = (ev) => { if (ev.target.closest("[data-close]") || ev.target === g) g.hidden = true; }; phoneScrollTo(g.firstElementChild); return; }
    if (mode === "sheet") return openModal(p);
    if (mode === "card") return flip(cardEl, p);
    if (mode === "after") return openDrawer(p);
  });
}
document.querySelectorAll(".frame").forEach(mount);

const fit = () => document.querySelectorAll(".fit").forEach((f) => f.style.setProperty("--z", f.clientWidth / 1440));
const show = (id, scroll) => {
  if (!IDS.includes(id)) id = IDS[0];
  document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
  document.querySelectorAll(".pick a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
  fit();
  if (scroll) window.scrollTo({ top: 0 });
};
const step = (d) => { const cur = Math.max(0, IDS.indexOf(location.hash.slice(1))); location.hash = IDS[(cur + d + IDS.length) % IDS.length]; };
document.addEventListener("click", (e) => { const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step)); });
window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
window.addEventListener("resize", fit);
show(location.hash.slice(1), false);
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} options, ${products.length} products, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, ${used.size} photos`);
