import { BRANDS, P, STORE, img } from "../data.mjs";
import { ic, pct, payCss, payMarks } from "../ui.mjs";

const card = (p, badge) => `
<article class="pc">
  <div class="pc__img">
    ${badge ? `<span class="pc__badge ${badge.startsWith("-") ? "is-off" : ""}">${badge}</span>` : ""}
    <button class="pc__fav" aria-label="Save">${ic("heart", 18)}</button>
    <img src="${img(p.img)}" alt="${p.name}">
  </div>
  <h3>${p.name}</h3>
  <p class="pc__spec">${p.spec}</p>
  <div class="pc__price"><b>GH₵${p.price}</b>${p.was ? `<s>GH₵${p.was}</s>` : ""}</div>
  <p class="pc__meta">${p.cond === "UK used" ? `${ic("battery", 14)} UK used · ${p.grade}` : `${ic("shield", 14)} Brand new · warranty`}</p>
  <a class="pc__btn" href="#">Add to Cart</a>
</article>`;

export default {
  id: "blue",
  name: "Blue Hero",
  refs: ["Reference 1 (TechNova): dark-blue hero, trust row, Popular Smartphones grid, offer banner with script lettering, Shop by Brand, Best Deals, newsletter band"],
  why: "Clean, confident and familiar. A big dark-blue product hero, a trust row straight under it, and tidy product cards with one clear Add to Cart button. Your plum appears only on discount badges.",
  css: `
.d1{--bg:#F5F7FB;--card:#FFFFFF;--ink:#0B1530;--mute:#5E6A85;--line:#E6EAF2;--blue:#1B5FD9;--blue2:#0E46B5;--sky:#EAF1FD;--navy:#061542;--plum:#7A1688;--red:#E5484D;background:var(--bg);color:var(--ink);font-family:"Inter",system-ui,sans-serif}
.d1 h1,.d1 h2,.d1 h3,.d1 .ttl{font-family:"Poppins",system-ui,sans-serif}
.d1 .scr{font-family:"Caveat",cursive;font-weight:600}
.d1 .wrap{max-width:1240px;margin:0 auto;padding-inline:max(20px,env(safe-area-inset-left,0px))}
.d1 .ic{flex:none}
.d1 header{background:var(--card);border-bottom:1px solid var(--line)}
.d1 header .wrap{display:flex;align-items:center;gap:36px;height:72px}
.d1 header img{height:30px}
.d1 header nav{display:flex;gap:28px;flex:1;font-size:14px;font-weight:500}
.d1 header nav a{color:var(--mute);text-decoration:none;display:inline-flex;align-items:center;gap:4px;padding-block:24px}
.d1 header nav a.on{color:var(--blue);box-shadow:inset 0 -2px 0 var(--blue)}
.d1 .acts{display:flex;gap:6px;align-items:center}
.d1 .acts a{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;color:var(--ink);position:relative}
.d1 .acts a:hover{background:var(--sky)}
.d1 .acts .n{position:absolute;top:3px;right:3px;background:var(--blue);color:#fff;font-size:10px;font-weight:700;min-width:16px;height:16px;border-radius:8px;display:grid;place-items:center}
.d1 .hero{margin-top:20px;border-radius:24px;overflow:hidden;position:relative;min-height:440px;display:grid;grid-template-columns:1fr 1fr;align-items:center;color:#fff;
  background:radial-gradient(60% 90% at 78% 40%,#2C6BFF 0%,#1240B8 35%,#0A2577 62%,#061542 100%)}
.d1 .hero::after{content:"";position:absolute;inset:auto -10% -40% 35%;height:70%;background:radial-gradient(closest-side,rgba(7,191,245,.35),transparent);pointer-events:none}
.d1 .hero__copy{padding:56px;position:relative;z-index:2}
.d1 .eyebrow{font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#8FD8FF}
.d1 .hero h1{font-size:clamp(38px,4.6vw,58px);font-weight:700;line-height:1.05;margin:14px 0 10px;letter-spacing:-.02em}
.d1 .hero .sub{font-size:20px;font-weight:500;opacity:.95}
.d1 .hero p.lead{opacity:.78;max-width:40ch;line-height:1.6;margin:16px 0 28px}
.d1 .btn{display:inline-flex;align-items:center;gap:10px;background:var(--blue);color:#fff;font-weight:600;padding:15px 26px;border-radius:999px;text-decoration:none;font-size:15px;box-shadow:0 10px 24px -10px rgba(27,95,217,.8)}
.d1 .hero .btn{background:#2F7BFF}
.d1 .btn--white{background:#fff;color:var(--ink);box-shadow:none}
.d1 .dots{display:flex;gap:6px;margin-top:36px}
.d1 .dots i{width:7px;height:7px;border-radius:4px;background:rgba(255,255,255,.4)}
.d1 .dots i:first-child{width:24px;background:#fff}
.d1 .hero__art{position:relative;height:100%;min-height:380px;z-index:1}
.d1 .hero__art img{position:absolute;filter:drop-shadow(0 40px 50px rgba(0,0,20,.55))}
.d1 .hero__art .a{width:54%;right:8%;top:10%;transform:rotate(-6deg)}
.d1 .hero__art .b{width:40%;left:2%;bottom:6%;transform:rotate(10deg);opacity:.95}
.d1 .hero__arrows{position:absolute;right:24px;bottom:24px;display:flex;gap:10px;z-index:3}
.d1 .hero__arrows a{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.4);display:grid;place-items:center;color:#fff}
.d1 .trust{background:var(--card);border:1px solid var(--line);border-radius:18px;display:grid;grid-template-columns:repeat(4,1fr);margin-top:-1px;margin-top:22px}
.d1 .trust div{display:flex;gap:14px;align-items:center;padding:20px 24px;border-right:1px solid var(--line)}
.d1 .trust div:last-child{border-right:0}
.d1 .trust .ic{color:var(--blue)}
.d1 .trust b{display:block;font-size:14px}
.d1 .trust span{color:var(--mute);font-size:13px}
.d1 .sec{padding-top:56px}
.d1 .head{display:flex;justify-content:space-between;align-items:end;margin-bottom:22px;gap:16px}
.d1 .head h2{font-size:26px;font-weight:600}
.d1 .head p{color:var(--mute);font-size:14px;margin-top:4px}
.d1 .head a{color:var(--blue);font-size:14px;font-weight:600;text-decoration:none;display:inline-flex;gap:6px;align-items:center;white-space:nowrap}
.d1 .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.d1 .pc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 12px 16px;display:grid;gap:6px;transition:box-shadow .2s,transform .2s}
.d1 .pc:hover{box-shadow:0 18px 40px -22px rgba(11,21,48,.35);transform:translateY(-2px)}
.d1 .pc__img{background:linear-gradient(180deg,#F3F6FC,#E9EFF9);border-radius:14px;aspect-ratio:1;display:grid;place-items:center;position:relative;margin-bottom:8px}
.d1 .pc__img img{width:68%;filter:drop-shadow(0 14px 16px rgba(11,21,48,.18))}
.d1 .pc__badge{position:absolute;left:10px;top:10px;background:var(--blue);color:#fff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px}
.d1 .pc__badge.is-off{background:var(--red)}
.d1 .pc__fav{position:absolute;right:10px;top:10px;width:34px;height:34px;border-radius:50%;border:0;background:#fff;color:var(--ink);display:grid;place-items:center;box-shadow:0 2px 8px rgba(11,21,48,.08);cursor:pointer}
.d1 .pc h3{font-size:15px;font-weight:600;padding-inline:4px}
.d1 .pc__spec{font-size:13px;color:var(--mute);padding-inline:4px}
.d1 .pc__price{padding-inline:4px;display:flex;gap:8px;align-items:baseline}
.d1 .pc__price b{font-size:18px;font-family:"Poppins",sans-serif}
.d1 .pc__price s{color:var(--mute);font-size:13px}
.d1 .pc__meta{display:flex;align-items:center;gap:6px;font-size:12px;color:#0F7B53;padding-inline:4px}
.d1 .pc__btn{margin-top:8px;text-align:center;background:var(--blue);color:#fff;font-weight:600;font-size:14px;padding:11px;border-radius:999px;text-decoration:none}
.d1 .pc__btn:hover{background:var(--blue2)}
.d1 .promo{margin-top:56px;border-radius:24px;overflow:hidden;position:relative;color:#fff;min-height:230px;display:grid;grid-template-columns:1.25fr 1fr .5fr;align-items:center;
  background:linear-gradient(100deg,#0A2577 0%,#1240B8 55%,#2C6BFF 100%)}
.d1 .promo__copy{padding:40px 44px}
.d1 .promo__copy small{font-size:14px;opacity:.85}
.d1 .promo__copy h2{font-size:clamp(28px,3.4vw,42px);font-weight:700;margin:6px 0}
.d1 .promo__copy p{opacity:.85;margin-bottom:18px}
.d1 .promo__fan{position:relative;height:230px}
.d1 .promo__fan img{position:absolute;bottom:-20px;width:34%;filter:drop-shadow(0 24px 24px rgba(0,0,0,.45))}
.d1 .promo__fan img:nth-child(1){left:6%;transform:rotate(-18deg)}
.d1 .promo__fan img:nth-child(2){left:24%;transform:rotate(-6deg);z-index:2}
.d1 .promo__fan img:nth-child(3){left:42%;transform:rotate(6deg);z-index:3}
.d1 .promo__fan img:nth-child(4){left:60%;transform:rotate(18deg)}
.d1 .promo .scr{font-size:clamp(30px,3vw,40px);line-height:1.05;transform:rotate(-6deg);padding-right:24px;opacity:.95}
.d1 .brands{display:grid;grid-template-columns:repeat(7,1fr);gap:16px}
.d1 .brand{background:var(--card);border:1px solid var(--line);border-radius:16px;height:96px;display:grid;place-items:center;padding:18px}
.d1 .brand img{max-height:40px;width:auto;object-fit:contain}
.d1 .news{margin-top:64px;background:var(--navy);border-radius:24px;color:#fff;display:grid;grid-template-columns:1.2fr 1fr .7fr;gap:24px;align-items:center;padding:40px 44px;position:relative;overflow:hidden}
.d1 .news h2{font-size:26px;font-weight:600}
.d1 .news p{opacity:.75;margin-top:6px}
.d1 .news form{display:flex;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:5px}
.d1 .news input{flex:1;background:transparent;border:0;color:#fff;padding:0 16px;font:inherit;min-width:0}
.d1 .news button{width:44px;height:44px;border-radius:50%;border:0;background:var(--blue);color:#fff;display:grid;place-items:center}
.d1 .news .scr{font-size:32px;line-height:1.05;transform:rotate(-6deg);text-align:right}
.d1 footer{margin-top:56px;background:var(--card);border-top:1px solid var(--line)}
.d1 footer .cols{display:grid;grid-template-columns:1.4fr repeat(3,1fr) 1.3fr;gap:24px;padding-block:44px 28px}
.d1 footer h4{font-size:14px;font-family:"Poppins",sans-serif;margin-bottom:14px}
.d1 footer a,.d1 footer p{display:block;color:var(--mute);font-size:14px;text-decoration:none;margin-bottom:9px}
.d1 footer img{height:30px;margin-bottom:12px}
.d1 .socials{display:flex;gap:8px;margin-top:6px}
.d1 .socials a{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center;color:var(--ink);margin:0}
.d1 .pms{display:flex;flex-wrap:wrap;gap:6px}
.d1 .legal{border-top:1px solid var(--line);padding-block:18px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;color:var(--mute);font-size:13px}
${payCss(".d1")}
@media (max-width:980px){.d1 header nav{display:none}.d1 .hero,.d1 .promo,.d1 .news{grid-template-columns:1fr}.d1 .hero__copy{padding:32px 26px}.d1 .hero__art{min-height:300px}.d1 .trust,.d1 .grid{grid-template-columns:1fr 1fr}.d1 .trust div:nth-child(2){border-right:0}.d1 .brands{grid-template-columns:repeat(4,1fr)}.d1 .promo .scr,.d1 .news .scr{display:none}.d1 .promo__fan{height:190px}.d1 footer .cols{grid-template-columns:1fr 1fr}}
`,
  html: `
<header><div class="wrap">
  <img src="${img("logo-dark-ink.png")}" alt="techassure">
  <nav><a class="on" href="#">Home</a><a href="#">Shop ${ic("down", 14)}</a><a href="#">Categories</a><a href="#">Deals</a><a href="#">Swap &amp; Sell</a><a href="#">Contact</a></nav>
  <div class="acts"><a href="#" aria-label="Search">${ic("search")}</a><a href="#" aria-label="Wishlist">${ic("heart")}</a><a href="#" aria-label="Cart">${ic("cart")}<span class="n">2</span></a><a href="#" aria-label="Account">${ic("user")}</a></div>
</div></header>
<main class="wrap">
  <section class="hero">
    <div class="hero__copy">
      <span class="eyebrow">New arrival</span>
      <h1>iPhone 17 Pro Max</h1>
      <p class="sub">More power. More possibilities.</p>
      <p class="lead">A19 Pro chip, a 48MP triple camera and the longest iPhone battery life yet. eSIM unlocked, from GH₵24,500.</p>
      <a class="btn" href="#">Shop Now ${ic("arrow", 18)}</a>
      <div class="dots"><i></i><i></i><i></i></div>
    </div>
    <div class="hero__art"><img class="b" src="${img(P.ip17p.img)}" alt=""><img class="a" src="${img(P.ip17pm.img)}" alt="iPhone 17 Pro Max"></div>
    <div class="hero__arrows"><a href="#" aria-label="Previous">${ic("left", 18)}</a><a href="#" aria-label="Next">${ic("right", 18)}</a></div>
  </section>
  <section class="trust">
    <div>${ic("truck", 28, 1.6)}<p><b>Free Accra delivery</b><span>On orders over GH₵5,000</span></p></div>
    <div>${ic("shield", 28, 1.6)}<p><b>Tested &amp; warrantied</b><span>12 months on new</span></p></div>
    <div>${ic("wallet", 28, 1.6)}<p><b>Pay with MoMo</b><span>MTN, Telecel, AT, cards</span></p></div>
    <div>${ic("swap", 28, 1.6)}<p><b>Swap your phone</b><span>Instant trade-in value</span></p></div>
  </section>
  <section class="sec">
    <div class="head"><div><h2>Popular Smartphones</h2><p>The phones UPSA and KNUST are buying right now</p></div><a href="#">View All ${ic("arrow", 16)}</a></div>
    <div class="grid">${card(P.ip17pm, "Best Seller")}${card(P.s25u)}${card(P.ip16pm)}${card(P.air)}</div>
  </section>
  <section class="promo">
    <div class="promo__copy"><small>Swap &amp; save</small><h2>Up to GH₵3,400 off</h2><p>when you trade in your iPhone 13 towards a new phone</p><a class="btn btn--white" href="#">Get my swap value ${ic("arrow", 16)}</a></div>
    <div class="promo__fan"><img src="${img(P.ip16e.img)}" alt=""><img src="${img(P.ip17lav.img)}" alt=""><img src="${img(P.ip17p.img)}" alt=""><img src="${img(P.ip16pm.img)}" alt=""></div>
    <div class="scr">Better<br>Faster<br>Smarter</div>
  </section>
  <section class="sec">
    <div class="head"><h2>Shop by Brand</h2><a href="#">View All ${ic("arrow", 16)}</a></div>
    <div class="brands">${BRANDS.map((b) => `<a class="brand" href="#"><img src="${img(`brands/${b}.png`)}" alt="${b}"></a>`).join("")}</div>
  </section>
  <section class="sec">
    <div class="head"><div><h2>Best Deals</h2><p>Real price drops on tested phones and laptops</p></div><a href="#">View All ${ic("arrow", 16)}</a></div>
    <div class="grid">${[P.ip15p, P.s24u, P.mba, P.app3].map((p) => card(p, `-${pct(p)}%`)).join("")}</div>
  </section>
  <section class="news">
    <div><h2>Stay Connected</h2><p>New stock, swap prices and student offers, every week.</p></div>
    <form onsubmit="return false"><input aria-label="Email address" placeholder="Your email address"><button aria-label="Subscribe">${ic("arrow", 18)}</button></form>
    <div class="scr">Your next<br>phone awaits</div>
  </section>
</main>
<footer>
  <div class="wrap cols">
    <div><img src="${img("logo-dark-ink.png")}" alt="techassure"><p>${STORE.tagline}</p><div class="socials"><a href="#" aria-label="Instagram">${ic("instagram", 16)}</a><a href="#" aria-label="Facebook">${ic("facebook", 16)}</a><a href="#" aria-label="X">${ic("x", 16)}</a></div></div>
    <div><h4>Shop</h4><a href="#">iPhone</a><a href="#">Samsung</a><a href="#">Laptops</a><a href="#">iPads</a><a href="#">Accessories</a></div>
    <div><h4>Help</h4><a href="#">Track order</a><a href="#">Swap &amp; sell</a><a href="#">Warranty</a><a href="#">Delivery</a></div>
    <div><h4>Visit</h4>${STORE.branches.map((b) => `<p>${b.city}: ${b.place}</p>`).join("")}</div>
    <div><h4>We accept</h4><div class="pms">${payMarks}</div></div>
  </div>
  <div class="wrap legal"><span>© 2026 ${STORE.name}</span><span>${STORE.phone} · ${STORE.handle}</span></div>
</footer>
`,
};
