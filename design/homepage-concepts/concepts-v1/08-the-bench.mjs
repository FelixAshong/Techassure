import { P, STORE, img } from "../data.mjs";

const spec = (p, rows) => `
<article class="sheet">
  <div class="ph"><img src="${img(p.img)}" alt="${p.name}"></div>
  <div class="meta"><h3>${p.name}</h3><span class="cond">${p.cond}${p.grade ? " / " + p.grade : ""}</span></div>
  <table>${rows.map(([k, v, ok]) => `<tr><th>${k}</th><td>${v}</td><td class="${ok ? "ok" : ""}">${ok ? "PASS" : ""}</td></tr>`).join("")}</table>
  <div class="foot"><b>GH₵${p.price}</b><a href="#">View report</a></div>
</article>`;

export default {
  id: "bench",
  name: "The Bench",
  refs: ["Framework (engineer-blueprint look, spec-first products)", "Fairphone (repair-first messaging, plain earnest headlines)"],
  why: "Shows the work behind every used phone. Your inspection is the hero: a device with call-outs, a checklist, and spec sheets instead of generic cards. Technical, honest and very different from other Accra phone shops.",
  css: `
.d8{--bg:#F3F5F7;--paper:#FFFFFF;--ink:#0F1720;--mute:#5A6675;--line:#D5DCE4;--grid:#E3E8EE;--blue:#0F6FB4;--cyan:#07BFF5;--pass:#0E8A5A;background:var(--bg);color:var(--ink);font-family:"IBM Plex Sans",system-ui,sans-serif}
.d8 .mono{font-family:"IBM Plex Mono",ui-monospace,monospace}
.d8 .wrap{max-width:1200px;margin:0 auto;padding-inline:max(18px,env(safe-area-inset-left,0px))}
.d8 header{display:flex;align-items:center;gap:22px;padding-block:16px;border-bottom:1px solid var(--line)}
.d8 header img{height:28px}
.d8 header nav{display:flex;gap:22px;flex:1;font-size:14px}
.d8 header nav a{color:var(--ink);text-decoration:none}
.d8 header .mono{font-size:12px;color:var(--mute)}
.d8 .hero{display:grid;grid-template-columns:1fr 1.1fr;gap:32px;align-items:center;padding-block:48px}
.d8 .label{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--blue)}
.d8 h1{font-size:clamp(34px,4.4vw,56px);font-weight:600;letter-spacing:-.02em;line-height:1.05;margin:12px 0 16px}
.d8 .hero p{color:var(--mute);font-size:17px;line-height:1.6;max-width:46ch}
.d8 .btns{display:flex;gap:10px;margin-top:24px;flex-wrap:wrap}
.d8 .btn{padding:13px 20px;border-radius:6px;font-weight:600;text-decoration:none;font-size:14px}
.d8 .btn--ink{background:var(--ink);color:#fff}
.d8 .btn--line{border:1px solid var(--ink);color:var(--ink)}
.d8 .plate{position:relative;background-color:var(--paper);background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:24px 24px;border:1px solid var(--line);border-radius:10px;aspect-ratio:5/4;max-width:100%}
.d8 .plate img{position:absolute;left:30%;top:10%;width:40%}
.d8 .co{position:absolute;font-size:12px;background:var(--paper);border:1px solid var(--line);border-radius:6px;padding:6px 9px;white-space:nowrap}
.d8 .co b{color:var(--pass)}
.d8 .co::after{content:"";position:absolute;height:1px;background:var(--blue);width:44px;top:50%}
.d8 .co.l::after{right:-44px}.d8 .co.r::after{left:-44px}
.d8 .c1{left:3%;top:14%}.d8 .c2{left:3%;top:46%}.d8 .c3{left:3%;top:76%}.d8 .c4{right:3%;top:22%}.d8 .c5{right:3%;top:56%}
.d8 .stamp{position:absolute;right:5%;bottom:6%;border:2px solid var(--pass);color:var(--pass);font-weight:700;padding:6px 10px;transform:rotate(-6deg);border-radius:4px;font-size:13px}
.d8 .sec{padding-block:52px;border-top:1px solid var(--line)}
.d8 h2{font-size:clamp(24px,2.8vw,32px);font-weight:600;letter-spacing:-.01em;margin-bottom:22px}
.d8 .checks{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border:1px solid var(--line)}
.d8 .checks div{background:var(--paper);padding:16px}
.d8 .checks .mono{color:var(--blue);font-size:12px}
.d8 .checks b{display:block;margin:6px 0 4px}
.d8 .checks p{color:var(--mute);font-size:13px;line-height:1.5}
.d8 .sheets{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.d8 .sheet{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:16px;display:grid;gap:12px}
.d8 .sheet .ph{background:var(--bg);border-radius:6px;display:grid;place-items:center;aspect-ratio:4/3}
.d8 .sheet .ph img{height:84%;width:auto}
.d8 .meta{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.d8 .meta h3{font-size:16px;font-weight:600}
.d8 .cond{font-family:"IBM Plex Mono",monospace;font-size:11px;color:var(--mute)}
.d8 table{width:100%;border-collapse:collapse;font-family:"IBM Plex Mono",monospace;font-size:12px}
.d8 th{text-align:left;font-weight:400;color:var(--mute);padding:5px 0;border-top:1px dashed var(--line)}
.d8 td{padding:5px 0;border-top:1px dashed var(--line)}
.d8 td.ok{color:var(--pass);text-align:right;font-weight:600}
.d8 .foot{display:flex;justify-content:space-between;align-items:center}
.d8 .foot b{font-size:20px}
.d8 .foot a{color:var(--blue);font-size:13px;font-weight:600}
.d8 .split{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.d8 .card{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:24px}
.d8 .card p{color:var(--mute);margin-top:6px;line-height:1.6}
.d8 .card .big{font-size:32px;font-weight:600;margin-top:12px}
.d8 footer{border-top:1px solid var(--line);padding-block:24px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;color:var(--mute);font-size:13px}
@media (max-width:880px){.d8 header nav{display:none}.d8 .hero,.d8 .split{grid-template-columns:1fr}.d8 .checks{grid-template-columns:1fr 1fr}.d8 .sheets{grid-template-columns:1fr}.d8 .co{font-size:10px}.d8 .co::after{display:none}}
`,
  html: `
<div class="wrap">
  <header><img src="${img("logo-dark-ink.png")}" alt="techassure"><nav><a href="#">Phones</a><a href="#">Laptops</a><a href="#">How we test</a><a href="#">Swap</a></nav><span class="mono">${STORE.phone}</span></header>
  <section class="hero">
    <div>
      <span class="label mono">Inspection report · UK used</span>
      <h1>Every used phone leaves our bench with a report.</h1>
      <p>We open, test and grade each device before it's listed: battery health, Face ID, cameras, network lock and iCloud. You see the results before you pay.</p>
      <div class="btns"><a class="btn btn--ink" href="#">Shop tested phones</a><a class="btn btn--line" href="#">See how we test</a></div>
    </div>
    <div class="plate">
      <img src="${img(P.ip15p.img)}" alt="iPhone 15 Pro on the test bench">
      <span class="co l c1 mono">Battery health <b>88%</b></span>
      <span class="co l c2 mono">Face ID <b>PASS</b></span>
      <span class="co l c3 mono">Cameras ×3 <b>PASS</b></span>
      <span class="co r c4 mono">iCloud <b>CLEAR</b></span>
      <span class="co r c5 mono">Network <b>UNLOCKED</b></span>
      <span class="stamp mono">GRADE: GOOD</span>
    </div>
  </section>
  <section class="sec">
    <h2>What we check on every device</h2>
    <div class="checks">
      ${[["01", "Battery", "Health 85% or more, cycle count noted"], ["02", "Display", "Touch, dead pixels, True Tone, scratches graded"], ["03", "Biometrics", "Face ID or Touch ID enrolled and tested"], ["04", "Cameras", "Every lens, focus and flash"], ["05", "Network", "SIM / eSIM on MTN, Telecel and AT"], ["06", "Locks", "iCloud or Google account removed, IMEI clean"], ["07", "Audio", "Speakers, earpiece and microphones"], ["08", "Charging", "Port, wireless and MagSafe"]].map(([n, t, d]) => `<div><span class="mono">${n}</span><b>${t}</b><p>${d}</p></div>`).join("")}
    </div>
  </section>
  <section class="sec">
    <h2>On the bench this week</h2>
    <div class="sheets">
      ${spec(P.ip16pm, [["Battery", "91%", true], ["Storage", "256GB", false], ["Face ID", "Working", true], ["Warranty", "3 months", false]])}
      ${spec(P.s24u, [["Battery", "92%", true], ["Storage", "256GB", false], ["S Pen", "Included", true], ["Warranty", "3 months", false]])}
      ${spec(P.ip13, [["Battery", "86%", true], ["Storage", "128GB", false], ["Face ID", "Working", true], ["Warranty", "3 months", false]])}
    </div>
  </section>
  <section class="sec">
    <div class="split">
      <div class="card"><span class="label mono">Swap</span><h2 style="margin:8px 0 0">We test your old phone too</h2><p>Bring it to the bench for a free ten-minute check and get a fixed offer.</p><div class="big mono">GH₵3,050–3,400</div><p class="mono" style="font-size:12px">iPhone 13 · 128GB · Good</p></div>
      <div class="card"><span class="label mono">Branches</span>${STORE.branches.map((b) => `<h2 style="margin:10px 0 0;font-size:22px">${b.city}</h2><p>${b.place} · ${STORE.hours}</p>`).join("")}</div>
    </div>
  </section>
  <footer><span>${STORE.name} · ${STORE.handle}</span><span>${STORE.email}</span></footer>
</div>
`,
};
