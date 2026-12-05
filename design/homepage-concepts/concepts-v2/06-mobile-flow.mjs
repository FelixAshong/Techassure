import { P, STORE, img } from "../data.mjs";
import { ic } from "../ui.mjs";

const status = `<div class="sb"><b>9:41</b><span>●●● ▮</span></div>`;
const phone = (title, body) => `<figure class="ph"><figcaption>${title}</figcaption><div class="scr">${status}${body}</div></figure>`;
const line = (p, q) => `<div class="li"><img src="${img(p.img)}" alt=""><div><b>${p.name}</b><small>${p.spec}</small><span>GH₵${p.price}</span></div><div class="q"><i>${ic("minus", 12)}</i>${q}<i>${ic("plus", 12)}</i></div></div>`;

const home = phone("Home", `
  <div class="hd"><img src="${img("logo-dark-ink.png")}" alt="techassure"><span>${ic("cart", 20)}<em>2</em></span></div>
  <div class="srch">${ic("search", 16)} Search phones, laptops…</div>
  <div class="mhero"><div><small>New arrival</small><b>iPhone 17<br>Pro Max</b><a href="#">Shop Now</a></div><img src="${img(P.ip17pm.img)}" alt=""></div>
  <div class="chips">${["iPhone", "Samsung", "Laptops", "iPads", "Audio"].map((c, i) => `<span class="${i ? "" : "on"}">${c}</span>`).join("")}</div>
  <div class="mh"><b>Popular</b><a href="#">See all</a></div>
  <div class="mg">${[P.ip16pm, P.s25u].map((p) => `<div class="mc"><span>${p.cond === "UK used" ? "UK used" : "New"}</span><img src="${img(p.img)}" alt=""><b>${p.name}</b><em>GH₵${p.price}</em></div>`).join("")}</div>
  <nav class="tb"><span class="on">${ic("home", 20)}Home</span><span>${ic("grid", 20)}Shop</span><span>${ic("swap", 20)}Swap</span><span>${ic("user", 20)}Me</span></nav>`);

const product = phone("Product", `
  <div class="bar">${ic("left", 20)}<span>${ic("heart", 18)}</span></div>
  <div class="pimg"><img src="${img(P.ip16pm.img)}" alt=""></div>
  <div class="pd"><span class="tag">UK used · Like new</span><h3>iPhone 16 Pro Max</h3><small>256GB · Desert Titanium</small>
  <div class="pr"><b>GH₵13,500</b><s>GH₵14,800</s></div>
  <div class="specs"><span><b>91%</b>Battery</span><span><b>256GB</b>Storage</span><span><b>A18 Pro</b>Chip</span><span><b>3 mo</b>Warranty</span></div>
  <div class="sw">${ic("swap", 16)} Swap your iPhone 13 and pay from GH₵10,100</div>
  <div class="buy"><div class="q"><i>${ic("minus", 12)}</i>1<i>${ic("plus", 12)}</i></div><a href="#">Add to Cart</a></div></div>`);

const cart = phone("Cart", `
  <div class="bar">${ic("left", 20)}<b>Your Cart (3)</b><span></span></div>
  ${line(P.ip15p, 1)}${line(P.app3, 1)}${line(P.mag, 1)}
  <div class="tot"><div><span>Subtotal</span><b>GH₵13,050</b></div><div><span>Pickup at UPSA</span><b>Free</b></div><div class="big"><span>Total</span><b>GH₵13,050</b></div></div>
  <a class="cta" href="#">Proceed to Checkout ${ic("arrow", 16)}</a>`);

const checkout = phone("Checkout", `
  <div class="bar">${ic("left", 20)}<b>Checkout</b><span></span></div>
  <div class="steps"><span class="on">1 Delivery</span><span>2 Payment</span><span>3 Done</span></div>
  <div class="opt on">${ic("store", 18)}<div><b>Pick up at UPSA</b><small>Free · ready today</small></div></div>
  <div class="opt">${ic("truck", 18)}<div><b>Deliver to me</b><small>Accra GH₵40 · other regions GH₵80</small></div></div>
  <label>Full name<span>Ama Owusu</span></label><label>Phone (for MoMo &amp; updates)<span>024 123 4567</span></label>
  <a class="cta" href="#">Continue to Payment ${ic("arrow", 16)}</a>`);

const pay = phone("Payment", `
  <div class="bar">${ic("left", 20)}<b>Payment</b><span></span></div>
  <div class="opt on"><i class="rd"></i><div><b>Mobile Money</b><small>MTN MoMo · Telecel Cash · AT Money</small></div><span class="mm">MoMo</span></div>
  <div class="opt"><i class="rd"></i><div><b>Debit / Credit Card</b><small>Visa, Mastercard</small></div></div>
  <div class="opt"><i class="rd"></i><div><b>Pay on pickup</b><small>Cash or MoMo at the counter</small></div></div>
  <label>MoMo number<span>024 123 4567</span></label>
  <a class="cta" href="#">Pay GH₵13,050</a><p class="sec">${ic("shield", 14)} You'll approve the payment on your phone</p>`);

const done = phone("Order placed", `
  <div class="ok">${ic("check", 34, 3)}</div><h3 class="c">Order placed!</h3><p class="c">Order <b>TA-100147</b> is confirmed.<br>We'll text you when it's ready at UPSA.</p>
  <a class="cta" href="#">Track my order</a><a class="cta ghost" href="#">Continue shopping</a>
  <div class="track"><div class="t on"><i></i><b>Order placed</b><small>Today, 10:24</small></div><div class="t on"><i></i><b>Payment received</b><small>Today, 10:25</small></div><div class="t"><i></i><b>Ready for pickup</b><small>Expected today</small></div><div class="t"><i></i><b>Collected</b><small>—</small></div></div>`);

export default {
  id: "mobile",
  name: "Mobile Flow",
  refs: ["Reference 1, right-hand side (TechNova app screens): product, cart, checkout, payment, success and tracking screens"],
  why: "Most of your customers shop on their phones, so this shows the whole buying journey at phone size: home, product, cart, checkout, MoMo payment and order tracking. Styled to match Design 1.",
  css: `
.d6{--bg:#DCE6FA;--card:#FFFFFF;--ink:#0B1530;--mute:#64708A;--line:#E8ECF4;--blue:#1B5FD9;--sky:#EAF1FD;--ok:#0F9D58;background:linear-gradient(160deg,#E6EEFD,#C9D8F6);color:var(--ink);font-family:"Inter",system-ui,sans-serif}
.d6 .ic{flex:none}
.d6 .wrap{max-width:1180px;margin:0 auto;padding:36px max(16px,env(safe-area-inset-left,0px)) 48px}
.d6 .intro{display:flex;justify-content:space-between;align-items:end;gap:16px;margin-bottom:24px;flex-wrap:wrap}
.d6 .intro h2{font-family:"Poppins",sans-serif;font-size:28px}
.d6 .intro p{color:var(--mute)}
.d6 .phones{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px;justify-items:center}
.d6 .ph{margin:0;display:grid;gap:10px;justify-items:center;width:100%;max-width:320px}
.d6 figcaption{font-size:13px;font-weight:600;color:#3D4A6B}
.d6 .scr{width:100%;aspect-ratio:9/18.5;background:var(--card);border-radius:34px;border:8px solid #0E1428;box-shadow:0 30px 60px -30px rgba(11,21,48,.5);padding:10px 16px 16px;display:flex;flex-direction:column;gap:10px;overflow:hidden;position:relative;font-size:13px}
.d6 .sb{display:flex;justify-content:space-between;font-size:12px;padding:2px 6px 4px}
.d6 .sb span{letter-spacing:-2px;font-size:10px}
.d6 .hd{display:flex;justify-content:space-between;align-items:center}
.d6 .hd img{height:22px}
.d6 .hd span{position:relative}
.d6 .hd em{position:absolute;right:-6px;top:-6px;background:var(--blue);color:#fff;font-style:normal;font-size:9px;width:15px;height:15px;border-radius:50%;display:grid;place-items:center}
.d6 .srch{background:#F3F5FA;border-radius:12px;padding:10px 12px;color:var(--mute);display:flex;gap:8px;align-items:center;font-size:12px}
.d6 .mhero{border-radius:16px;color:#fff;padding:14px;display:grid;grid-template-columns:1fr 1fr;align-items:center;background:radial-gradient(80% 120% at 80% 40%,#2C6BFF,#0A2577 70%)}
.d6 .mhero small{opacity:.8;font-size:10px;text-transform:uppercase;letter-spacing:.1em}
.d6 .mhero b{display:block;font-family:"Poppins",sans-serif;font-size:18px;line-height:1.1;margin:4px 0 8px}
.d6 .mhero a{display:inline-block;background:#fff;color:var(--ink);font-weight:600;font-size:11px;padding:6px 10px;border-radius:999px;text-decoration:none}
.d6 .mhero img{width:100%}
.d6 .chips{display:flex;gap:6px;overflow:hidden}
.d6 .chips span{border:1px solid var(--line);border-radius:999px;padding:5px 10px;font-size:11px;white-space:nowrap}
.d6 .chips .on{background:var(--blue);border-color:var(--blue);color:#fff}
.d6 .mh{display:flex;justify-content:space-between;font-size:13px}
.d6 .mh a{color:var(--blue);font-size:12px}
.d6 .mg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.d6 .mc{background:#F5F7FC;border-radius:12px;padding:8px;display:grid;gap:2px;position:relative}
.d6 .mc span{position:absolute;left:6px;top:6px;font-size:9px;background:#fff;border-radius:999px;padding:2px 6px;font-weight:600}
.d6 .mc img{height:74px;width:100%;object-fit:contain}
.d6 .mc b{font-size:11px}
.d6 .mc em{font-style:normal;font-weight:700;font-size:12px}
.d6 .tb{margin-top:auto;display:flex;justify-content:space-around;border-top:1px solid var(--line);padding-top:8px;font-size:10px;color:var(--mute)}
.d6 .tb span{display:grid;justify-items:center;gap:2px}
.d6 .tb .on{color:var(--blue)}
.d6 .bar{display:flex;justify-content:space-between;align-items:center;font-size:15px}
.d6 .pimg{background:linear-gradient(180deg,#F3F6FC,#E7EDF9);border-radius:18px;height:34%;display:grid;place-items:center}
.d6 .pimg img{height:88%;width:auto}
.d6 .pd{display:grid;gap:6px}
.d6 .tag{justify-self:start;background:#E7F6EE;color:var(--ok);font-weight:600;font-size:10px;padding:3px 8px;border-radius:999px}
.d6 .pd h3{font-family:"Poppins",sans-serif;font-size:17px}
.d6 .pd small{color:var(--mute)}
.d6 .pr b{font-size:18px;font-family:"Poppins",sans-serif}
.d6 .pr s{color:var(--mute);font-size:12px;margin-left:6px}
.d6 .specs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center;font-size:10px;color:var(--mute)}
.d6 .specs span{border:1px solid var(--line);border-radius:10px;padding:6px 2px}
.d6 .specs b{display:block;color:var(--ink);font-size:12px}
.d6 .sw{background:var(--sky);color:var(--blue);border-radius:10px;padding:8px 10px;font-size:11px;font-weight:600;display:flex;gap:6px;align-items:center}
.d6 .buy{display:flex;gap:8px;align-items:center}
.d6 .buy a{flex:1}
.d6 .q{display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:4px 8px;font-size:12px}
.d6 .q i{display:grid;place-items:center}
.d6 .buy a,.d6 .cta{display:flex;justify-content:center;gap:6px;align-items:center;background:var(--blue);color:#fff;font-weight:600;padding:12px;border-radius:999px;text-decoration:none;font-size:13px}
.d6 .cta.ghost{background:#fff;color:var(--blue);border:1px solid var(--line)}
.d6 .li{display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:center;padding-block:8px;border-bottom:1px solid var(--line)}
.d6 .li img{width:52px;height:52px;object-fit:contain;background:#F5F7FC;border-radius:10px;padding:4px}
.d6 .li b{display:block;font-size:12px}
.d6 .li small{display:block;font-size:10px;color:var(--mute)}
.d6 .li span{font-weight:700;font-size:12px}
.d6 .tot{display:grid;gap:6px;margin-top:auto;font-size:12px}
.d6 .tot div{display:flex;justify-content:space-between}
.d6 .tot .big{font-size:15px;border-top:1px solid var(--line);padding-top:8px}
.d6 .steps{display:flex;gap:6px;font-size:10px;color:var(--mute)}
.d6 .steps span{flex:1;text-align:center;border-bottom:2px solid var(--line);padding-bottom:6px}
.d6 .steps .on{color:var(--blue);border-color:var(--blue);font-weight:600}
.d6 .opt{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px}
.d6 .opt.on{border-color:var(--blue);background:var(--sky)}
.d6 .opt b{display:block;font-size:12px}
.d6 .opt small{font-size:10px;color:var(--mute)}
.d6 .opt div{flex:1}
.d6 .rd{width:16px;height:16px;border-radius:50%;border:2px solid #C3CCDD;flex:none}
.d6 .opt.on .rd{border:5px solid var(--blue)}
.d6 .mm{background:#FFCC00;color:#13233F;font-weight:800;font-size:10px;padding:4px 6px;border-radius:6px}
.d6 label{display:grid;gap:4px;font-size:10px;color:var(--mute)}
.d6 label span{border:1px solid var(--line);border-radius:10px;padding:9px 10px;color:var(--ink);font-size:12px}
.d6 .sec{display:flex;gap:6px;justify-content:center;align-items:center;color:var(--mute);font-size:10px}
.d6 .ok{width:64px;height:64px;border-radius:50%;background:var(--blue);color:#fff;display:grid;place-items:center;margin:16px auto 0;box-shadow:0 0 0 10px var(--sky)}
.d6 .c{text-align:center}
.d6 h3.c{font-family:"Poppins",sans-serif;font-size:18px}
.d6 p.c{color:var(--mute);font-size:12px;line-height:1.5}
.d6 .track{margin-top:6px;display:grid;gap:10px;border-left:2px solid var(--line);margin-left:8px;padding-left:14px}
.d6 .t{position:relative;font-size:12px}
.d6 .t i{position:absolute;left:-21px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff;border:2px solid #C3CCDD}
.d6 .t.on i{background:var(--blue);border-color:var(--blue)}
.d6 .t b{display:block}
.d6 .t small{color:var(--mute);font-size:10px}
@media (max-width:900px){.d6 .phones{grid-template-columns:1fr 1fr}}
@media (max-width:560px){.d6 .phones{grid-template-columns:1fr}}
`,
  html: `
<div class="wrap">
  <div class="intro"><div><h2>On the phone</h2><p>The full shopping journey at 390px, matching Design 1.</p></div><p>${STORE.name} · ${STORE.handle}</p></div>
  <div class="phones">${home}${product}${cart}${checkout}${pay}${done}</div>
</div>
`,
};
