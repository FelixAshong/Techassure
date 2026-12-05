import { P, STORE, img } from "../data.mjs";
import { ic, payCss, payMarks } from "../ui.mjs";

const card = (p, line) => `
<article class="pc"><button class="fav" aria-label="Save">${ic("heart", 18)}</button>
  <div class="pc__img"><img src="${img(p.img)}" alt="${p.name}"></div>
  <h3>${p.name}</h3><p>${line ?? p.spec}</p><b>GH₵ ${p.price}</b>
</article>`;

const circles = [
  ["iPhone", P.ip17, "#E9F0FF"], ["Samsung", P.s25u, "#EEE9FF"], ["Laptops", P.mba, "#E6F4FF"], ["iPads", P.ipad, "#FFF6DD"],
  ["Audio", P.apmax, "#E8F7F0"], ["Chargers", P.mag, "#F1F1F4"], ["UK used", P.ip16pm, "#FFEDEF"], ["Deals", P.ip15p, "#EEF2F7"],
];

export default {
  id: "showcase",
  name: "Night Showcase",
  refs: ["Reference 3 (TechNova, dark hero): utility bar, full search with account/wishlist/cart labels, dark product stage hero, colour category circles, flash + new-arrival banners, recommended row, join band"],
  why: "The most complete “big electronics store” layout. A dramatic night-blue hero with several products on a stage, then easy browsing: colour category circles, trending, two promo banners and accessories. Your Workers' Day flyer energy, made into a store.",
  css: `
.d3{--bg:#FFFFFF;--soft:#F5F7FB;--ink:#0D1324;--mute:#5F6880;--line:#E7EAF1;--blue:#2563EB;--blue2:#3B82F6;--night:#070B1E;--cyan:#07BFF5;background:var(--bg);color:var(--ink);font-family:"Poppins",system-ui,sans-serif}
.d3 p,.d3 span,.d3 input{font-family:"Inter",system-ui,sans-serif}
.d3 .scr{font-family:"Caveat",cursive;font-weight:700}
.d3 .wrap{max-width:1240px;margin:0 auto;padding-inline:max(20px,env(safe-area-inset-left,0px))}
.d3 .ic{flex:none}
.d3 .util{background:var(--night);color:#C9D2EA;font-size:12px}
.d3 .util .wrap{display:flex;justify-content:space-between;gap:16px;height:36px;align-items:center;flex-wrap:wrap}
.d3 .util span{display:inline-flex;gap:6px;align-items:center;font-family:"Inter",sans-serif}
.d3 .util span+span::before{content:"|";margin-right:10px;opacity:.4}
.d3 header .wrap{display:grid;grid-template-columns:auto 1fr auto;gap:36px;align-items:center;height:82px}
.d3 header img{height:34px}
.d3 .search{display:flex;border:1.5px solid var(--line);border-radius:12px;overflow:hidden;max-width:560px;width:100%}
.d3 .search span{flex:1;display:flex;gap:10px;align-items:center;padding:0 16px;color:var(--mute);font-size:14px}
.d3 .search i{background:var(--blue);color:#fff;width:52px;display:grid;place-items:center;height:46px}
.d3 .acts{display:flex;gap:24px}
.d3 .acts a{display:flex;gap:10px;align-items:center;color:var(--ink);text-decoration:none;font-size:14px;font-weight:500;position:relative}
.d3 .acts small{display:block;color:var(--mute);font-size:11px;font-weight:400}
.d3 .acts .n{position:absolute;left:14px;top:-8px;background:var(--blue);color:#fff;font-size:10px;width:17px;height:17px;border-radius:50%;display:grid;place-items:center}
.d3 nav.main{border-block:1px solid var(--line)}
.d3 nav.main .wrap{display:flex;gap:30px;align-items:center;height:52px;font-size:14px;font-weight:500;overflow-x:auto}
.d3 nav.main a{color:var(--ink);text-decoration:none;white-space:nowrap;display:inline-flex;gap:8px;align-items:center}
.d3 nav.main a.all{font-weight:600}
.d3 nav.main a.hot{color:#E5484D;margin-left:auto}
.d3 .hero{position:relative;color:#fff;overflow:hidden;background:radial-gradient(70% 120% at 75% 40%,#1A2A6B 0%,#0B1236 45%,#050817 100%)}
.d3 .hero .wrap{display:grid;grid-template-columns:1fr 1.15fr;align-items:center;min-height:420px;position:relative}
.d3 .hero__copy{padding-block:44px;position:relative;z-index:2}
.d3 .k{letter-spacing:.42em;font-size:13px;color:#C8D3F5;font-family:"Inter",sans-serif}
.d3 .hero h1{font-size:clamp(40px,5vw,64px);line-height:1;font-weight:800;margin:14px 0}
.d3 .hero h1 em{font-style:normal;background:linear-gradient(90deg,#4F8DFF,#07BFF5);-webkit-background-clip:text;background-clip:text;color:transparent}
.d3 .hero p.l{font-size:18px;opacity:.85}
.d3 .btn{display:inline-flex;gap:10px;align-items:center;margin-top:24px;background:linear-gradient(90deg,#2563EB,#3B82F6);color:#fff;font-weight:600;padding:14px 26px;border-radius:999px;text-decoration:none;font-size:15px}
.d3 .pills{display:flex;gap:18px;margin-top:30px;flex-wrap:wrap}
.d3 .pills span{display:inline-flex;gap:8px;align-items:center;font-size:13px;opacity:.9}
.d3 .pills span i{width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,.35);display:grid;place-items:center}
.d3 .stage{position:relative;height:420px}
.d3 .stage::after{content:"";position:absolute;left:4%;right:-6%;bottom:0;height:34%;background:radial-gradient(60% 100% at 50% 100%,#1D2550,transparent 75%),linear-gradient(180deg,transparent,#060918);border-top-left-radius:50% 30%;border-top-right-radius:50% 30%}
.d3 .stage img{position:absolute;z-index:1;filter:drop-shadow(0 30px 30px rgba(0,0,0,.65))}
.d3 .stage .lap{width:60%;left:0;bottom:16%}
.d3 .stage .ph{width:30%;left:50%;bottom:20%}
.d3 .stage .pad{width:22%;left:38%;bottom:14%;z-index:2}
.d3 .stage .pods{width:22%;right:0;bottom:16%}
.d3 .note{position:absolute;right:20px;top:26px;transform:rotate(-6deg);font-size:26px;line-height:1.1;text-align:right;opacity:.9;z-index:2}
.d3 .arrows{position:absolute;right:20px;bottom:20px;display:flex;gap:8px;align-items:center;z-index:3;background:rgba(255,255,255,.08);padding:6px;border-radius:999px}
.d3 .arrows a{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:#fff}
.d3 .arrows b{display:flex;gap:4px}
.d3 .arrows b i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.45)}
.d3 .arrows b i:first-child{background:#fff}
.d3 .circ{display:grid;grid-template-columns:repeat(8,1fr);gap:14px;margin-top:36px;text-align:center}
.d3 .circ a{color:var(--ink);text-decoration:none;font-size:14px;font-weight:500;display:grid;gap:10px;justify-items:center}
.d3 .circ span.b{width:118px;height:118px;max-width:100%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center}
.d3 .circ span.b img{width:64%}
.d3 .sec{margin-top:44px}
.d3 .head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.d3 .head h2{font-size:26px;font-weight:700}
.d3 .head a{color:var(--blue);font-size:14px;font-weight:600;text-decoration:none;display:inline-flex;gap:6px;align-items:center}
.d3 .row{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}
.d3 .pc{border:1px solid var(--line);border-radius:14px;padding:14px;position:relative;display:grid;gap:4px}
.d3 .pc .fav{position:absolute;right:12px;top:12px;border:0;background:none;color:var(--mute)}
.d3 .pc__img{height:150px;display:grid;place-items:center;margin-bottom:8px}
.d3 .pc__img img{max-height:100%;width:auto;max-width:80%}
.d3 .pc h3{font-size:14px;font-weight:600}
.d3 .pc p{font-size:12px;color:var(--mute)}
.d3 .pc b{font-size:17px;font-weight:700;margin-top:4px}
.d3 .banners{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:40px}
.d3 .flash{border-radius:20px;color:#fff;padding:30px;position:relative;overflow:hidden;min-height:180px;background:linear-gradient(110deg,#0B0F2A,#271052 60%,#3E1773)}
.d3 .flash h3{font-size:30px;font-style:italic;font-weight:800;display:flex;gap:10px;align-items:center;letter-spacing:.02em}
.d3 .flash h3 .ic{color:#B57BFF}
.d3 .flash p{opacity:.85;margin:6px 0 18px;max-width:22ch}
.d3 .flash img{position:absolute;right:4%;bottom:-6%;width:40%;filter:drop-shadow(0 20px 30px rgba(0,0,0,.6))}
.d3 .flash .ends{display:inline-flex;gap:6px;margin-left:12px}
.d3 .flash .ends span{background:rgba(255,255,255,.12);border-radius:8px;padding:6px 10px;font-size:12px;text-align:center}
.d3 .flash .ends b{display:block;font-size:18px;font-family:"Poppins",sans-serif}
.d3 .pill{display:inline-flex;gap:8px;align-items:center;background:#fff;color:var(--ink);font-weight:600;font-size:14px;padding:11px 18px;border-radius:999px;text-decoration:none}
.d3 .pill--dark{background:var(--ink);color:#fff}
.d3 .newarr{border-radius:20px;padding:30px;position:relative;overflow:hidden;min-height:180px;background:linear-gradient(110deg,#F3F5FF,#E6EBFF)}
.d3 .newarr h3{font-size:30px;font-weight:700}
.d3 .newarr p{color:var(--mute);margin:6px 0 18px;max-width:24ch}
.d3 .newarr img{position:absolute;right:-2%;bottom:-10%;width:42%;transform:rotate(-14deg);filter:drop-shadow(0 20px 20px rgba(0,0,0,.25))}
.d3 .newarr .tag{position:absolute;right:38%;top:22px;background:linear-gradient(135deg,#7C5CFF,#2563EB);color:#fff;font-weight:800;font-size:13px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;transform:rotate(-12deg)}
.d3 .trust{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:44px}
.d3 .trust div{display:flex;gap:14px;align-items:center}
.d3 .trust i{width:58px;height:58px;border-radius:50%;background:#EEF3FF;color:var(--blue);display:grid;place-items:center;flex:none}
.d3 .trust b{display:block;font-size:15px}
.d3 .trust span{font-size:13px;color:var(--mute)}
.d3 .join{margin-top:44px;background:var(--night);color:#fff;border-radius:22px;padding:34px 40px;display:grid;grid-template-columns:1fr 1.1fr .6fr;gap:24px;align-items:center}
.d3 .join h2{font-size:28px;font-weight:700}
.d3 .join h2 em{font-style:normal;color:var(--blue2)}
.d3 .join p{opacity:.75;margin-top:6px}
.d3 .join form{display:flex;background:#fff;border-radius:10px;overflow:hidden}
.d3 .join input{flex:1;border:0;padding:0 16px;font-size:14px;min-width:0}
.d3 .join button{border:0;background:var(--blue);color:#fff;font:600 15px "Poppins",sans-serif;padding:16px 26px}
.d3 .join .scr{font-size:26px;transform:rotate(-8deg);text-align:right;opacity:.9}
.d3 footer{margin-top:44px;border-top:1px solid var(--line)}
.d3 footer .cols{display:grid;grid-template-columns:1.5fr repeat(3,1fr);gap:24px;padding-block:36px}
.d3 footer h4{font-size:15px;margin-bottom:12px}
.d3 footer a,.d3 footer p{display:block;color:var(--mute);font-size:14px;text-decoration:none;margin-bottom:8px}
.d3 footer img{height:32px;margin-bottom:12px}
.d3 .socials{display:flex;gap:14px;color:var(--ink);margin-top:10px}
.d3 .legal{border-top:1px solid var(--line);padding-block:18px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;color:var(--mute);font-size:13px}
.d3 .legal div{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
${payCss(".d3")}
@media (max-width:1000px){.d3 header .wrap{grid-template-columns:auto 1fr}.d3 .acts{display:none}.d3 .hero .wrap,.d3 .banners,.d3 .join{grid-template-columns:1fr}.d3 .stage{height:300px}.d3 .note{display:none}.d3 .circ{grid-template-columns:repeat(4,1fr)}.d3 .circ span.b{width:84px;height:84px}.d3 .row{grid-template-columns:1fr 1fr}.d3 .trust{grid-template-columns:1fr 1fr}.d3 .join .scr{display:none}.d3 footer .cols{grid-template-columns:1fr 1fr}.d3 .flash img,.d3 .newarr img{opacity:.35}}
`,
  html: `
<div class="util"><div class="wrap"><div><span>${ic("truck", 14)} Free Accra delivery over GH₵5,000</span> <span>7-day fault returns</span> <span>We swap, buy &amp; sell</span></div><div><span>Help</span> <span>${ic("pin", 14)} Track order</span></div></div></div>
<header><div class="wrap">
  <img src="${img("logo-dark-ink.png")}" alt="techassure">
  <div class="search"><span>${ic("search", 18)} Search for phones, laptops, accessories…</span><i>${ic("search", 20)}</i></div>
  <div class="acts"><a href="#">${ic("user", 26, 1.6)}<span>Sign In<small>My account</small></span></a><a href="#">${ic("heart", 26, 1.6)}Wishlist</a><a href="#">${ic("cart", 26, 1.6)}<span class="n">2</span>Cart</a></div>
</div></header>
<nav class="main"><div class="wrap"><a class="all" href="#">${ic("menu", 20)} All Categories ${ic("down", 14)}</a><a href="#">iPhone</a><a href="#">Samsung</a><a href="#">Laptops</a><a href="#">iPads</a><a href="#">Audio</a><a href="#">Accessories</a><a href="#">UK used</a><a href="#">Swap &amp; Sell</a><a class="hot" href="#">Deals</a></div></nav>
<section class="hero"><div class="wrap">
  <div class="hero__copy">
    <span class="k">NEXT GEN TECH</span>
    <h1>A Smarter Upgrade<br><em>Starts Here</em></h1>
    <p class="l">New &amp; tested UK used phones, MacBooks and iPads in Accra and Kumasi.</p>
    <a class="btn" href="#">Shop the Latest ${ic("arrow", 18)}</a>
    <div class="pills"><span><i>${ic("shield", 15)}</i>Tested devices</span><span><i>${ic("check", 15)}</i>Genuine brands</span><span><i>${ic("swap", 15)}</i>Swap your old phone</span></div>
  </div>
  <div class="stage"><img class="lap" src="${img(P.mbp.img)}" alt="MacBook Pro"><img class="pad" src="${img(P.ap4.img)}" alt=""><img class="ph" src="${img(P.ip17p.img)}" alt="iPhone 17 Pro"><img class="pods" src="${img(P.ipadmini.img)}" alt=""></div>
  <span class="note scr">Bring your old<br>phone, top up the rest ↙</span>
  <div class="arrows"><a href="#" aria-label="Previous">${ic("left", 16)}</a><b><i></i><i></i><i></i></b><a href="#" aria-label="Next">${ic("right", 16)}</a></div>
</div></section>
<main class="wrap">
  <section class="circ">${circles.map(([n, p, c]) => `<a href="#"><span class="b" style="background:${c}"><img src="${img(p.img)}" alt=""></span>${n}</a>`).join("")}</section>
  <section class="sec">
    <div class="head"><h2>Trending Products</h2><a href="#">View All ${ic("arrow", 16)}</a></div>
    <div class="row">${card(P.mba, "Power meets portability")}${card(P.ip17p, "Pro camera, all day battery")}${card(P.app3, "Pure sound, no limits")}${card(P.s25u, "Galaxy AI, built-in S Pen")}${card(P.ip16pm, "UK used · Battery 91%")}</div>
  </section>
  <section class="banners">
    <div class="flash"><h3>${ic("zap", 30)} FLASH OFFERS</h3><p>Top tech, lower prices. This week only.</p><a class="pill" href="#">Shop Now ${ic("arrow", 16)}</a><span class="ends"><span><b>Sun</b>Ends</span></span><img src="${img(P.apmax.img)}" alt=""></div>
    <div class="newarr"><h3>New Arrivals</h3><p>Be the first to get the iPhone 17 family.</p><a class="pill pill--dark" href="#">Explore Now ${ic("arrow", 16)}</a><span class="tag">NEW</span><img src="${img(P.ip17pm.img)}" alt=""></div>
  </section>
  <section class="sec">
    <div class="head"><h2>Recommended for You</h2><a href="#">View All ${ic("arrow", 16)}</a></div>
    <div class="row">${card(P.mag, "Snap-on wireless charging")}${card(P.adapter, "Genuine Apple fast charger")}${card(P.pencil, "For iPad 10th &amp; 11th gen")}${card(P.ap4, "Open-ear, USB-C")}${card(P.dell, "Everyday laptop for school")}</div>
  </section>
  <section class="trust">
    <div><i>${ic("truck", 26, 1.6)}</i><p><b>Fast Delivery</b><span>Free in Accra over GH₵5,000</span></p></div>
    <div><i>${ic("swap", 26, 1.6)}</i><p><b>Easy Returns</b><span>7-day fault returns</span></p></div>
    <div><i>${ic("headset", 26, 1.6)}</i><p><b>WhatsApp Support</b><span>${STORE.phone}</span></p></div>
    <div><i>${ic("shield", 26, 1.6)}</i><p><b>Genuine Products</b><span>Tested &amp; warrantied</span></p></div>
  </section>
  <section class="join">
    <div><h2>Join <em>techassure</em> updates</h2><p>New stock, swap prices and student offers before anyone else.</p></div>
    <form onsubmit="return false"><input aria-label="Email" placeholder="Enter your email address"><button>Subscribe</button></form>
    <div class="scr">New stock,<br>straight to you ✈</div>
  </section>
</main>
<footer>
  <div class="wrap cols">
    <div><img src="${img("logo-dark-ink.png")}" alt="techassure"><p>${STORE.tagline}</p><div class="socials">${ic("facebook", 20)}${ic("instagram", 20)}${ic("x", 20)}</div></div>
    <div><h4>Shop</h4><a href="#">All products</a><a href="#">New arrivals</a><a href="#">UK used</a><a href="#">Deals</a></div>
    <div><h4>Support</h4><a href="#">Track order</a><a href="#">Returns &amp; warranty</a><a href="#">Swap &amp; sell</a><a href="#">Contact us</a></div>
    <div><h4>Visit us</h4>${STORE.branches.map((b) => `<p>${b.city}: ${b.place}</p>`).join("")}<p>${STORE.hours}</p></div>
  </div>
  <div class="wrap legal"><span>© 2026 ${STORE.name}. All rights reserved.</span><div>${ic("shield", 16)} Secure shopping ${payMarks}</div></div>
</footer>
`,
};
