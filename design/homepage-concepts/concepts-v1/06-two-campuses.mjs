import { P, STORE, img } from "../data.mjs";

const packs = [
  { name: "Fresher pack", items: "iPad 11th Gen 128GB + Apple Pencil (USB-C)", total: "7,050", imgs: [P.ipad.img] },
  { name: "Project season", items: 'MacBook Air 13" M4 + AirPods Pro 3', total: "21,100", imgs: [P.mba.img, P.app3.img] },
  { name: "First smartphone", items: "iPhone 13 128GB (UK used, Good) + 20W charger", total: "4,350", imgs: [P.ip13.img] },
];

export default {
  id: "campus",
  name: "Two Campuses",
  refs: ["Your Campus Tour backdrop (deep blue, script lettering)", "Nothing's student-discount bar", "Student retail bundles (Apple Back to School)"],
  why: "Leans into who actually buys from you: UPSA and KNUST students. Campus-blue from your tour backdrop, sticker-style badges, semester bundles priced from your catalogue, and both branches up front.",
  css: `
.d6{--bg:#FFFFFF;--ink:#0E1240;--mute:#5B5F86;--deep:#1A1E5F;--azure:#018DD2;--plum:#640368;--sun:#FFD23F;--soft:#EEF4FF;background:var(--bg);color:var(--ink);font-family:"Bricolage Grotesque",system-ui,sans-serif}
.d6 .wrap{max-width:1200px;margin:0 auto;padding-inline:max(18px,env(safe-area-inset-left,0px))}
.d6 .scr{font-family:"Kaushan Script",cursive;font-weight:400}
.d6 .bar{background:var(--ink);color:#fff;font-size:14px;font-weight:600;text-align:center;padding:9px}
.d6 .bar b{color:var(--sun)}
.d6 header{display:flex;align-items:center;gap:22px;padding-block:16px}
.d6 header img{height:30px}
.d6 header nav{display:flex;gap:18px;flex:1;font-weight:600}
.d6 header nav a{color:var(--ink);text-decoration:none}
.d6 .chunk{display:inline-block;background:var(--azure);color:#fff;font-weight:800;padding:13px 22px;border-radius:14px;text-decoration:none;box-shadow:0 4px 0 #015C8A}
.d6 .chunk--ink{background:var(--ink);box-shadow:0 4px 0 #000}
.d6 .chunk--sun{background:var(--sun);color:var(--ink);box-shadow:0 4px 0 #C89A00}
.d6 .hero{background:radial-gradient(80% 120% at 50% 50%,#0B8FD6 0%,#1A1E5F 62%,#240B45 100%);color:#fff;border-radius:32px;padding:48px;display:grid;grid-template-columns:1.1fr .9fr;gap:24px;align-items:center;position:relative;overflow:hidden}
.d6 .hero h1{font-size:clamp(40px,5.6vw,76px);font-weight:800;line-height:.95;letter-spacing:-.03em}
.d6 .hero h1 .scr{display:block;font-size:.8em;color:#7FD6FF;transform:rotate(-4deg);margin:-4px 0 6px}
.d6 .hero p{opacity:.9;font-size:18px;margin:18px 0 26px;max-width:42ch}
.d6 .hero .phones{position:relative;min-height:320px}
.d6 .hero .phones img{position:absolute;width:56%}
.d6 .hero .phones img:nth-child(1){left:0;top:8%;transform:rotate(-10deg)}
.d6 .hero .phones img:nth-child(2){right:0;top:0;transform:rotate(8deg)}
.d6 .sticker{position:absolute;background:var(--sun);color:var(--ink);font-weight:800;border-radius:999px;padding:14px 18px;transform:rotate(-8deg);right:8%;bottom:10%;box-shadow:0 6px 0 rgba(0,0,0,.25);text-align:center;line-height:1.1}
.d6 .campuses{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:18px}
.d6 .camp{border:2px solid var(--ink);border-radius:24px;padding:22px;display:flex;justify-content:space-between;align-items:center;gap:14px}
.d6 .camp h3{font-size:28px;font-weight:800}
.d6 .camp p{color:var(--mute)}
.d6 .camp .tag{background:var(--soft);color:var(--azure);font-weight:800;border-radius:999px;padding:6px 12px;font-size:13px}
.d6 .sec{padding-block:56px}
.d6 h2{font-size:clamp(28px,3.4vw,42px);font-weight:800;letter-spacing:-.02em;margin-bottom:22px}
.d6 .packs{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.d6 .pack{background:var(--soft);border-radius:24px;padding:22px;display:grid;gap:10px;position:relative}
.d6 .pack .imgs{display:flex;justify-content:center;gap:8px;height:150px}
.d6 .pack .imgs img{height:100%;width:auto}
.d6 .pack h3{font-size:22px;font-weight:800}
.d6 .pack p{color:var(--mute)}
.d6 .pack b{font-size:26px}
.d6 .pack .pin{position:absolute;top:-10px;right:18px;background:var(--plum);color:#fff;font-weight:800;font-size:12px;padding:6px 10px;border-radius:8px;transform:rotate(4deg)}
.d6 .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.d6 .p{border:2px solid var(--ink);border-radius:20px;padding:14px;display:grid;gap:6px;position:relative}
.d6 .p img{height:150px;width:100%;object-fit:contain}
.d6 .p .st{position:absolute;top:10px;left:10px;background:var(--sun);font-weight:800;font-size:12px;padding:4px 8px;border-radius:8px;transform:rotate(-4deg)}
.d6 .p h3{font-size:16px}
.d6 .p b{font-size:20px}
.d6 .swap{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:center;background:var(--sun);border-radius:28px;padding:40px}
.d6 .swap h2{margin:0}
.d6 .swap p{font-size:18px;margin-top:8px}
.d6 .tour{border-radius:28px;overflow:hidden;position:relative;color:#fff;background:#1A1E5F}
.d6 .tour img{width:100%;height:260px;object-fit:cover;opacity:.55;display:block}
.d6 .tour div{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:10px;padding:20px}
.d6 .tour h2{margin:0}
.d6 footer{padding-block:28px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;color:var(--mute);font-size:14px}
@media (max-width:860px){.d6 header nav{display:none}.d6 .hero,.d6 .campuses,.d6 .packs,.d6 .swap{grid-template-columns:1fr}.d6 .grid{grid-template-columns:1fr 1fr}.d6 .hero{padding:28px}.d6 .hero .phones{min-height:240px}}
`,
  html: `
<div class="bar">Student offers drop every week on Instagram <b>${STORE.handle}</b></div>
<div class="wrap">
  <header><img src="${img("logo-dark-ink.png")}" alt="techassure"><nav><a href="#">Phones</a><a href="#">Laptops</a><a href="#">Bundles</a><a href="#">Swap</a></nav><a class="chunk chunk--ink" href="#">Cart · 2</a></header>
  <section class="hero">
    <div>
      <h1><span class="scr">Campus</span>phone shop for UPSA &amp; KNUST</h1>
      <p>New and tested UK used phones, laptops for your projects, and swaps that leave you money for data.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="chunk chunk--sun" href="#">Shop phones</a><a class="chunk" href="#">Swap my phone</a></div>
    </div>
    <div class="phones"><img src="${img(P.ip16pm.img)}" alt="iPhone 16 Pro Max"><img src="${img(P.ip17.img)}" alt="iPhone 17"><span class="sticker">UK used<br>from GH₵4,000</span></div>
  </section>
  <div class="campuses">
    ${STORE.branches.map((b) => `<div class="camp"><div><h3>${b.area === "KNUST" ? "KNUST" : "UPSA"}</h3><p>${b.place}, ${b.city}</p></div><span class="tag">Open today</span></div>`).join("")}
  </div>
  <section class="sec">
    <h2>Semester bundles</h2>
    <div class="packs">${packs.map((k, i) => `<article class="pack">${i === 0 ? `<span class="pin">Most popular</span>` : ""}<div class="imgs">${k.imgs.map((s) => `<img src="${img(s)}" alt="">`).join("")}</div><h3>${k.name}</h3><p>${k.items}</p><b>GH₵${k.total}</b></article>`).join("")}</div>
  </section>
  <section class="sec" style="padding-top:0">
    <h2>What's moving on campus</h2>
    <div class="grid">${[[P.ip15p, "Good · 88%"], [P.s24u, "Like new"], [P.air, "New"], [P.dell, "For projects"]].map(([p, s]) => `<article class="p"><span class="st">${s}</span><img src="${img(p.img)}" alt="${p.name}"><h3>${p.name}</h3><b>GH₵${p.price}</b></article>`).join("")}</div>
  </section>
  <section class="swap"><div><h2>Trade your fresher phone up</h2><p>An iPhone 13 in good shape is worth GH₵3,050 – 3,400 towards your next one.</p></div><div><a class="chunk chunk--ink" href="#">Get my swap value</a></div></section>
  <section class="sec"><div class="tour"><img src="${img("flyer-campus-tour.jpg")}" alt=""><div><h2><span class="scr">Campus</span> Tour</h2><p>Catch the techassure Campus Tour on your campus. Follow ${STORE.handle} for the next stop.</p></div></div></section>
  <footer><span>${STORE.name}</span><span>${STORE.phone}</span><span>${STORE.email}</span></footer>
</div>
`,
};
