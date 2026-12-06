// Builds index.html: product-page research write-up, a baseline of today's product page, and 8 product page
// layouts. Each layout sits between real screenshots of the live header and footer, at a true 1440px desktop
// (scaled to fit) and a 390px phone. Products, prices, variants and specs come from the mock DB.
// Run: node design/product-concepts/build.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic } from "../homepage-concepts/ui.mjs";
import { swapCss, swapJs, swapTpl } from "./swap.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
mkdirSync(path.join(here, "img"), { recursive: true });
const ghs = (n) => `GH₵${Math.round(n).toLocaleString("en-GH")}`;
const COND = { new: "Brand New", "uk-used": "UK Used", "open-box": "Open Box", refurbished: "Refurbished" };
const bySlug = (s) => db.products.find((p) => p.slug === s);
const used = new Set();
const im = (u) => { const f = u.split("/").pop(); used.add(f); return `img/${f}`; };

/* ---------- real product data ---------- */
const norm = (p) => ({
  slug: p.slug, name: p.name, brand: p.brand, cond: COND[p.condition], isUsed: p.condition === "uk-used", summary: p.summary,
  desc: p.description.split("\n\n"), colors: p.colors ?? [], specs: Object.entries(p.specs ?? {}), warranty: p.warrantyMonths,
  imgs: p.images.map(im), card: im(p.cardImage ?? p.images[0]),
  variants: p.variants.map((v) => ({ ...v, off: v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0 })),
});
const X = norm(bySlug("iphone-18-pro-max"));       // brand new, 3 variants, 4 colours, 7 photos, compare-at prices
const U = norm(bySlug("iphone-16-pro-max"));       // UK used, battery 88%+
const COLOR_HEX = { Burgundy: "#6b1f2e", Silver: "#d9dcdf", "Glacier Blue": "#9fc4e2", Black: "#1d1d1f", "Desert Titanium": "#c9ae92", "Natural Titanium": "#b7b2a8", "Black Titanium": "#2c2d30" };
// iPhone 18 Pro Max photos 1..4 are the four colours (pair shots); 0 is the colour line-up, 5-6 are 3D renders.
const COLOR_IMG = { Burgundy: 1, Silver: 2, "Glacier Blue": 3, Black: 4 };
const ACC = ["apple-20w-usb-c-power-adapter", "apple-magsafe-charger", "silicone-phone-case", "21d-full-glue-tempered-glass-screen-protector"].map((s) => { const p = bySlug(s); return { name: p.name, price: p.variants[0].price, img: im(p.images[0]) }; });
const ACC_SHORT = ["20W USB-C adapter", "MagSafe charger", "Silicone case", "Tempered glass"];
const card = (p) => { const vs = p.variants.filter((v) => v.stock > 0); const v = [...(vs.length ? vs : p.variants)].sort((a, b) => a.price - b.price)[0]; return { name: p.name, spec: v.label, price: v.price, was: v.compareAtPrice, off: v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0, img: im(p.cardImage ?? p.images[0]), isUsed: p.condition === "uk-used", warranty: p.warrantyMonths }; };
const REL = ["iphone-17-pro", "iphone-air", "iphone-16-pro-max", "samsung-galaxy-s25-ultra", "airpods-pro-3", "iphone-17-pro-max"].map((s) => card(bySlug(s)));
const dlv = db.settings.delivery; // { pickupFee: 0, freeThreshold: 5000, fees: { "Greater Accra": 40, default: 80 } }
const stockOf = (x) => x.variants.reduce((n, v) => n + v.stock, 0);

/* ---------- shared pieces ---------- */
const stars = `<span class="stars" aria-hidden="true">${[0, 1, 2, 3, 4].map(() => ic("star", 15, 1.6)).join("")}</span>`;
const warrantyBadge = `<img class="wb" src="img/warranty-1-year.png" alt="1 year warranty">`;
const tile = (c) => `<article class="t"><span class="tag${c.off ? " d" : ""}">${c.off ? "Mega sales" : c.isUsed ? "UK used" : "New"}</span><button type="button" class="fav" aria-label="Save">${ic("heart", 16, 2)}</button><div class="ph"><img src="${c.img}" alt="">${c.warranty === 12 ? warrantyBadge : ""}</div><h3>${c.name}</h3><p class="fp"><small>${c.spec}</small>${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b></p><button class="add">${ic("cart", 15)} Add to bag</button></article>`;
const related = (title = "You may also like", n = 5, cls = "") => `<section class="rel"><h2 class="sh2">${title}</h2><div class="g ${cls}">${REL.slice(0, n).map(tile).join("")}</div></section>`;
const crumb = (x, last = x.name) => `<nav class="cr"><a href="#">${ic("home", 14)} Home</a>${ic("right", 14)}<a href="#">Shop</a>${ic("right", 14)}<a href="#">Smartphones</a>${ic("right", 14)}<span>${last}</span></nav>`;
const rating = `<p class="rt">${stars}<span>No reviews yet</span><a href="#reviews">Be the first to review</a></p>`;
const meta = (x, v = x.variants[0]) => `<dl class="meta"><div><dt>SKU</dt><dd class="js-sku">${v.sku}</dd></div><div><dt>Availability</dt><dd class="ok">In stock</dd></div><div><dt>Brand</dt><dd>${x.brand}</dd></div><div><dt>Condition</dt><dd>${x.cond}</dd></div></dl>`;
const head = (x, extra = "") => `<div class="hd">${rating}<h1>${x.name}</h1>${meta(x)}${extra}</div>`;
const price = (x, v = x.variants[0], big = true) => `<div class="pr${big ? " big" : ""}"><b class="js-price">${ghs(v.price)}</b>${v.compareAtPrice ? `<s class="js-was">${ghs(v.compareAtPrice)}</s><span class="off js-off">${v.off}% OFF</span>` : ""}</div>${v.compareAtPrice ? `<p class="save js-save">You save ${ghs(v.compareAtPrice - v.price)}</p>` : ""}`;
const vAttr = (v) => `data-p="${v.price}" data-w="${v.compareAtPrice ?? ""}" data-sku="${v.sku}" data-off="${v.off}"`;
const vchips = (x, { price: sp = true, label = "Storage & SIM" } = {}) => `<div class="opt"><p class="ol">${label}</p><div class="chips" role="radiogroup">${x.variants.map((v, i) => `<button type="button" class="vc${i === 0 ? " on" : ""}" role="radio" aria-checked="${i === 0}" ${vAttr(v)}><b>${v.label}</b>${sp ? `<small>${ghs(v.price)}</small>` : ""}</button>`).join("")}</div></div>`;
const cchips = (x, { swatch = false, label = "Colour" } = {}) => `<div class="opt"><p class="ol">${label}: <b class="js-col">${x.colors[0]}</b></p><div class="chips cols${swatch ? " sw" : ""}" role="radiogroup">${x.colors.map((c, i) => `<button type="button" class="cc${i === 0 ? " on" : ""}" role="radio" aria-checked="${i === 0}" data-col="${c}"${COLOR_IMG[c] ? ` data-i="${COLOR_IMG[c]}"` : ""}>${swatch ? `<i style="background:${COLOR_HEX[c] ?? "#ccc"}"></i>` : ""}<span>${c}</span></button>`).join("")}</div></div>`;
const cta = (x, { buy = true } = {}) => `<div class="cta"><span class="qty"><button type="button" data-q="-1" aria-label="Less">${ic("minus", 15)}</button><output>1</output><button type="button" data-q="1" aria-label="More">${ic("plus", 15)}</button></span><button class="add-b">${ic("cart", 18)} Add to bag</button>${buy ? `<button class="buy-b">Buy now</button>` : ""}</div>`;
const utils = `<div class="ut"><button>${ic("heart", 16)} Add to wishlist</button><button>${ic("swap", 16)} Add to compare</button><button class="wa-l">${ic("chat", 16)} Help on WhatsApp 057 227 3425</button></div>`;
const swapLink = `<a class="swl" href="#"><span>${ic("swap", 20, 1.7)}</span><div><b>Swap my device for this</b><small>Trade in your old phone and pay only the difference.</small></div>${ic("right", 16)}</a>`;
const SWAP_DEV = [["iPhone 15 Pro Max 256GB", 9800], ["iPhone 14 Pro Max 256GB", 7600], ["iPhone 13 Pro 128GB", 5200], ["Samsung Galaxy S23 Ultra", 6400]];
const swapBox = ({ title = "Swap my device for this", big = false } = {}) => `<div class="swb${big ? " big" : ""}" data-swap><div class="swt">${ic("swap", 22, 1.7)}<div><b>${title}</b><small>Get a price in 1 minute. Pay only the difference.</small></div></div><label>Your device<select class="sw-d">${SWAP_DEV.map(([n, b]) => `<option value="${b}">${n}</option>`).join("")}</select></label><div class="sw-c" role="radiogroup" aria-label="Condition">${[["Like new", 1], ["Good", 0.88], ["Fair", 0.72]].map(([n, m], i) => `<button type="button" data-m="${m}" aria-checked="${i === 1}" class="${i === 1 ? "on" : ""}">${n}</button>`).join("")}</div><div class="sw-r"><p>We would pay about <b class="sw-v">GH₵8,624</b></p><p class="sw-pay">You pay about <b class="sw-p">GH₵9,375</b></p></div><button class="btn">${ic("swap", 16)} Start my swap</button><small class="fine">Example values. Final price after a quick check at the branch.</small></div>`;
const PAY = ["MTN MoMo", "Telecel Cash", "AT Money", "Visa", "Mastercard", "Bank transfer"];
const deliv = (compact = false) => `<div class="dl${compact ? " cp" : ""}"><p class="dh">${ic("truck", 18)} Delivery &amp; pickup</p><ul><li>${ic("store", 16)}<span><b>Collect free today, Accra:</b> opposite Sel Filling Station, UPSA</span></li><li>${ic("store", 16)}<span><b>Collect free, Kumasi:</b> Ayeduase Gate, KNUST</span></li><li>${ic("truck", 16)}<span><b>Delivery:</b> ${ghs(dlv.fees["Greater Accra"])} Greater Accra, ${ghs(dlv.fees.default)} elsewhere. <b>Free over ${ghs(dlv.freeThreshold)}.</b></span></li><li>${ic("clock", 16)}<span>Open Mon – Sat, 9am – 7pm</span></li>${compact ? "" : `<li>${ic("wallet", 16)}<span>Pay with ${PAY.join(", ")} or cash on pickup</span></li>`}</ul></div>`;
const payRow = `<div class="pays"><span>Pay securely with</span>${PAY.map((p) => `<i>${p}</i>`).join("")}</div>`;
const warr = `<div class="wr">${ic("shield", 20)}<p><b>1 year warranty</b> on every device we sell. Inspect before you pay on pickup.</p></div>`;
const trust = `<ul class="trust">${[["shield", "1 year warranty"], ["swap", "Swap & save"], ["truck", "Delivery across Ghana"], ["store", "Accra & Kumasi branches"]].map(([i, t]) => `<li>${ic(i, 18)} ${t}</li>`).join("")}</ul>`;

/* gallery: main photo on the light-blue flyer background, thumbs below or at the side */
const gallery = (x, { thumbs = "below", n = 7, tall = false } = {}) => `<div class="gal ${thumbs}${tall ? " tall" : ""}"><div class="gm"><span class="tag${x.variants[0].off ? " d" : ""}">${x.variants[0].off ? `-${x.variants[0].off}%` : x.cond}</span><button class="fav" aria-label="Save">${ic("heart", 17, 2)}</button><img src="${x.imgs[0]}" alt="${x.name}">${x.warranty === 12 ? warrantyBadge : ""}<i class="dots">${x.imgs.slice(0, n).map((_, i) => `<b${i === 0 ? ' class="on"' : ""}></b>`).join("")}</i></div><div class="th">${x.imgs.slice(0, n).map((u, i) => `<button type="button" data-src="${u}" class="${i === 0 ? "on" : ""}" aria-label="Photo ${i + 1}"><img src="${u}" alt=""></button>`).join("")}</div></div>`;

/* information sections */
const specRows = (x) => [...x.specs, ...[["Brand", x.brand], ["Condition", x.cond], ["Colours", x.colors.join(", ")], ["Storage options", [...new Set(x.variants.map((v) => v.label))].join(", ")], ["Warranty", `${x.warranty / 12} year`], ["SKU", x.variants[0].sku]].filter(([k]) => !x.specs.some(([a]) => a === k))];
const specTable = (x) => `<table class="spec"><tbody>${specRows(x).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</tbody></table>`;
const descr = (x) => `<div class="tx">${x.desc.map((t) => `<p>${t}</p>`).join("")}<p class="box-l"><b>In the box:</b> the phone, USB-C cable, SIM tool and paperwork.</p></div>`;
const delivP = `<div class="two"><div>${deliv()}</div><div class="wr2">${warr}<ul class="chk"><li>${ic("check", 15, 2.4)} Inspect before you pay on pickup</li><li>${ic("check", 15, 2.4)} Swap your old device towards it</li><li>${ic("check", 15, 2.4)} Receipt and warranty card with every order</li><li>${ic("check", 15, 2.4)} Call or WhatsApp 057 227 3425</li></ul></div></div>`;
const reviewsP = `<div class="empty">${stars}<p><b>No reviews yet</b></p><p class="mut">Bought this? Tell other shoppers what you think.</p><button class="btn-o">Write a review</button></div>`;
const TABS = [["desc", "Description"], ["spec", "Specification"], ["del", "Delivery & warranty"], ["rev", "Reviews (0)"]];
const tabsBlock = (x) => `<section class="tabbed" id="info"><div class="tabs" role="tablist">${TABS.map(([k, t], i) => `<button role="tab" data-tab="${k}" aria-selected="${i === 0}">${t}</button>`).join("")}</div><div class="tp" data-panel="desc">${descr(x)}</div><div class="tp" data-panel="spec" hidden>${specTable(x)}</div><div class="tp" data-panel="del" hidden>${delivP}</div><div class="tp" data-panel="rev" hidden>${reviewsP}</div></section>`;
const sections = (x, ids = true) => `<section class="secs">${[["Description", descr(x), "desc"], ["Specification", specTable(x), "spec"], ["Delivery & warranty", delivP, "del"], ["Reviews", reviewsP, "reviews"]].map(([t, b, id]) => `<div class="sec"${ids ? ` id="${id}"` : ""}><h2 class="sh2">${t}</h2>${b}</div>`).join("")}</section>`;
const accordion = (x) => `<section class="acc">${[["Description", descr(x), true], ["Specification", specTable(x), true], ["Delivery & warranty", delivP, false], ["Reviews (0)", reviewsP, false]].map(([t, b, o]) => `<details${o ? " open" : ""}><summary>${t}${ic("down", 18)}</summary><div>${b}</div></details>`).join("")}</section>`;
const stickyBar = (x, v = x.variants[0]) => `<div class="sb"><img src="${x.card}" alt=""><div><small>${x.name}</small><b class="js-price">${ghs(v.price)}</b></div><button class="add-b">${ic("cart", 17)} Add to bag</button></div>`;
const help = `<div class="help"><span class="hi">${ic("chat", 22)}</span><div><b>Not sure this is the right one?</b><p>Chat with us on WhatsApp. Mon – Sat, 9am – 7pm.</p></div><button class="wa">${ic("chat", 15)} 057 227 3425</button></div>`;

/* ---------- round 2 pieces: 01's layout, 04's colours and Buy / Swap choice, 07's bundle ---------- */
// Buy it now / Swap & save. Swap opens the swap window straight away; when it is finished the swap pane
// shows what was added. Closing the window early leaves Buy it now selected.
const pathBox = (x) => `<div class="seg2" role="group" aria-label="Buy it or swap for it"><button type="button" class="on" data-pane="buy" aria-pressed="true">${ic("cart", 17)} Buy it now<small class="js-price">${ghs(x.variants[0].price)}</small></button><button type="button" data-pane="swap" data-swap-pop aria-pressed="false">${ic("swap", 17)} Swap &amp; save<small class="js-swtag">Trade in your old phone</small></button></div><div class="pane" data-p-for="buy">${cta(x)}</div><div class="pane" data-p-for="swap" hidden><div class="sws"><span class="ok2">${ic("check", 18, 2.4)}</span><div><b>Swap added to your bag</b><p>Your <b class="js-swdev"></b>: <b class="g">− <span class="js-swval"></span></b></p><p>You pay about <b class="js-swpay"></b> after a quick check at the branch.</p></div><button type="button" class="lnk" data-swap-pop>Change</button></div><button class="add-b">${ic("cart", 18)} View bag &amp; checkout</button></div>`;
const fbtRow = (x) => `<section class="fbt" data-fbt><h2 class="sh2">Frequently bought together</h2><div class="fbr"><div class="fi main"><img src="${x.card}" alt=""><small>This phone</small></div>${ACC.map((a, i) => `<span class="pl">${ic("plus", 18, 2)}</span><label class="fi"><input type="checkbox" data-a="${a.price}" ${i < 2 ? "checked" : ""}><img src="${a.img}" alt=""><b>${ACC_SHORT[i]}</b><small>${ghs(a.price)}</small></label>`).join("")}<div class="fs"><small>Bundle total</small><b class="fbt-t">${ghs(x.variants[0].price + ACC[0].price + ACC[1].price)}</b><p class="mut fbt-n">Phone + 2 items</p><button class="btn">${ic("cart", 16)} Add bundle to bag</button></div></div></section>`;
const fbtList = (x, { side = false } = {}) => `<div class="fbc${side ? " side2" : ""}" data-fbt><p class="fbh">Frequently bought together</p>${ACC.map((a, i) => `<label class="fbl"><input type="checkbox" data-a="${a.price}" ${i < 1 ? "checked" : ""}><img src="${a.img}" alt=""><span><b>${ACC_SHORT[i]}</b><em>+ ${ghs(a.price)}</em></span></label>`).join("")}<div class="fbs"><span><small class="fbt-n">Phone + 1 item</small><b class="fbt-t">${ghs(x.variants[0].price + ACC[0].price)}</b></span><button class="btn">${ic("cart", 15)} Add ${side ? "bundle" : "all"} to bag</button></div></div>`;
const fbtCards = `<section class="fbk"><h2 class="sh2">Frequently bought together</h2><div class="row">${ACC.map((a, i) => `<article><img src="${a.img}" alt=""><b>${ACC_SHORT[i]}</b><span class="pz">${ghs(a.price)}</span><button type="button" aria-pressed="false">${ic("plus", 15, 2.2)} <span>Add</span></button></article>`).join("")}</div><p class="mut">Ticked items go in your bag with the phone.</p></section>`;
const howSwap = `<section class="steps"><h2 class="sh2">How a swap works</h2><ol>${[["Tell us your phone", "Tap Swap &amp; save. Pick the model and answer six quick questions. You see a price straight away."], ["Bring it to a branch", "Accra (UPSA) or Kumasi (KNUST), or we pick it up in Accra. We check it in about 10 minutes."], ["Pay the difference", "The value comes off the price. MoMo, card or bank, and a 1 year warranty on your new phone."]].map(([t, s], i) => `<li><i>${i + 1}</i><div><b>${t}</b><p>${s}</p></div></li>`).join("")}</ol></section>`;
const buyInfo = (x, { sum = true, fbt = "" } = {}) => `<div class="info">${head(x)}${price(x)}${sum ? `<p class="sum">${x.summary}</p>` : ""}${vchips(x)}${cchips(x, { swatch: true })}${pathBox(x)}${fbt}${utils}`;

/* ---------- the designs ---------- */
const D = [
  { id: "current", name: "Today's product page", refs: "the live /product/iphone-17-pro-max at localhost:3000 (screenshots taken 6 Dec 2026)", baseline: true,
    why: "The page as it is now, for comparison." },
  { id: "classic", name: "Classic + Bundle Row", refs: "your pick, 01 Classic Store, with the colour swatches and Buy / Swap choice from 04 and the bundle row from 07",
    why: "Exactly what you asked for, put together. 01's layout, with round colour swatches that change the photo. Under them, Buy it now and Swap &amp; save. Swap opens the swap window straight away, with no drop-down first. The bundle row from 07 sits full width under the photo and details.",
    body: () => `${crumb(X)}<div class="w1"><section class="hero c2">${gallery(X)}${buyInfo(X)}${deliv(true)}${payRow}</div></section>${trust}${fbtRow(X)}${tabsBlock(X)}${related("You may also like", 5)}</div>${stickyBar(X)}`,
    notes: ["Tap <b>Swap &amp; save</b>: the swap window opens straight away. Finish it and the box changes to 'Swap added to your bag' with what you pay. Tap Change to redo it.", "Tick or untick the accessories in the bundle row; the total follows the storage you pick."] },
  { id: "inbox", name: "Bundle Inside the Buy Box", refs: "Best Buy and Currys ('add accessories' under the buy button), Apple Store (add-ons next to the price)",
    why: "The add-ons sit in the right column, straight under Buy and Swap, so the buyer ticks a charger or case without scrolling. Delivery and pickup move under the photo, so the right column stays short: price, options, buy or swap, add-ons.",
    body: () => `${crumb(X)}<div class="w1"><section class="hero c2"><div class="gcol">${gallery(X)}${deliv(true)}</div>${buyInfo(X, { sum: false, fbt: fbtList(X) })}${payRow}</div></section>${trust}${tabsBlock(X)}${related("You may also like", 5)}</div>${stickyBar(X)}`,
    notes: ["The add-ons list keeps its own total, and 'Add all to bag' adds the phone with the ticked items.", "On phones the add-ons come straight after the Buy / Swap buttons, and delivery comes after the photos."] },
  { id: "cards", name: "Side Thumbnails + Add-on Cards", refs: "04 Swap Calculator (side photo strip, how a swap works), Amazon and Jumia add-on cards",
    why: "Closest to 04's look: photos in a strip down the left, swatches and the Buy / Swap choice on the right. The bundle becomes four cards, each with its own Add button, which is quicker on a phone than ticking boxes. The 'How a swap works' band from 04 stays, since swapping is what sets techassure apart.",
    body: () => `${crumb(X)}<div class="w1"><section class="hero c2">${gallery(X, { thumbs: "side" })}${buyInfo(X)}${deliv(true)}</div></section>${fbtCards}${howSwap}${tabsBlock(X)}${related("You may also like", 5)}</div>${stickyBar(X)}`,
    notes: ["Tap Add on any card; it turns to Added.", "The swap steps explain the window that opens from Swap &amp; save."] },
  { id: "beside", name: "Bundle Beside the Details", refs: "Amazon (bundle box next to the description) and Samsung.com (summary that stays in view)",
    why: "The top of the page is 01 with 04's swatches and Buy / Swap. Further down, the description tabs take the left and the bundle sits in a box on the right that stays in view while the buyer reads. The top stays clean, and the bundle is on screen while they read the details.",
    body: () => `${crumb(X)}<div class="w1"><section class="hero c2">${gallery(X)}${buyInfo(X)}${deliv(true)}${payRow}</div></section>${trust}<div class="tabfbt">${tabsBlock(X)}<aside>${fbtList(X, { side: true })}</aside></div>${related("You may also like", 5)}</div>${stickyBar(X)}`,
    notes: ["On desktop the bundle box stays in view while you scroll the description and specs.", "On phones it comes after the tabs."] },
];

/* ---------- round 2 brief ---------- */
const research = `<article class="doc">
<p class="kick">Product page, round 2</p>
<h1>Your picks, put together</h1>
<p class="lead">You chose 01 Classic Store as the base, with 04's colour options and Buy it / Swap it buttons, and 07's Frequently bought together. Here are four ways to combine them. The swap window opens straight away when you tap Swap &amp; save, and the 'Get new stock &amp; flash deals first' sign-up no longer shows on this page.</p>
<h2>Every option has</h2>
<ol class="rules">
<li><b>01's layout:</b> breadcrumb, gallery, details beside it, delivery and pickup near the button, trust strip, tabs, 'You may also like'.</li>
<li><b>04's colour swatches:</b> round colour chips that change the photo (try Burgundy, then Black).</li>
<li><b>Buy it now / Swap &amp; save:</b> Buy shows quantity, Add to bag and Buy now. <b>Swap opens the swap window at once</b>, with no drop-down first. When the swap is finished, the box shows 'Swap added to your bag' with what you pay.</li>
<li><b>07's Frequently bought together:</b> the real charger, MagSafe, case and glass from your catalogue, with a total.</li>
<li><b>No sign-up band:</b> 'Get new stock &amp; flash deals first' is now on the home page only. I've made that change in the site too.</li>
</ol>
<h2>How the four differ</h2>
<div class="tw"><table>
<thead><tr><th>Option</th><th>Photos</th><th>Bundle</th><th>Also</th></tr></thead>
<tbody>
<tr><td><b>01 Classic + Bundle Row</b></td><td>Thumbnails below</td><td>Full-width row under the top section, like 07</td><td>Closest to what you asked for</td></tr>
<tr><td><b>02 Bundle Inside the Buy Box</b></td><td>Thumbnails below, delivery under the photo</td><td>Tick list right under Buy / Swap</td><td>Add-ons seen without scrolling</td></tr>
<tr><td><b>03 Side Thumbnails + Add-on Cards</b></td><td>Strip down the left, like 04</td><td>Four cards, each with Add</td><td>'How a swap works' band from 04</td></tr>
<tr><td><b>04 Bundle Beside the Details</b></td><td>Thumbnails below</td><td>Box beside the tabs that stays in view</td><td>Cleanest top section</td></tr>
</tbody></table></div>
<p class="src">Patterns from Best Buy and Currys (accessories under the buy button), Amazon (Frequently bought together, bundle beside the details), Apple Trade In and Back Market (the trade-in opens as its own step). The first eight options are still here: <a href="round1.html">round 1</a>.</p>
<p class="next">Use the picker at the top or the arrow keys. Everything is clickable: swatches, storage, Buy / Swap, the swap window, the bundle ticks and the tabs.</p>
</article>`;

/* ---------- assets ---------- */
im("/images/products/apple-usbc-cable.png");
const S = path.join(root, "design/shop-concepts/img");
for (const f of ["desk-header.jpg", "desk-footer.jpg", "phone-header.jpg", "phone-footer.jpg", "warranty-1-year.png"]) copyFileSync(path.join(S, f), path.join(here, "img", f));
for (const f of used) copyFileSync(path.join(root, "public/images/products", f), path.join(here, "img", f));

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  if (d.baseline) return `<img class="ctx" src="img/${k}-current.jpg" alt="Today's live product page">`;
  return `<img class="ctx" src="img/${k}-header.jpg" alt="Live site header"><div class="pdp" data-now="${(d.id === "used" ? U : X).variants[0].price}" data-base="${(d.id === "used" ? U : X).variants[0].price}">${d.body()}</div><div class="ftc ftc-${k}"><img class="ctx" src="img/${k}-footer.jpg" alt="Live site footer"></div>`;
};
const PAGES = [{ id: "research", name: "Research" }, ...D];

/* Shared look (picker, briefs, frames, research document): taken from the approved shop-concepts page. */
const shopSrc = readFileSync(path.join(root, "design/shop-concepts/build.mjs"), "utf8");
const baseCss = shopSrc.slice(shopSrc.indexOf("const css = `") + 13, shopSrc.indexOf("/* ===== shop page pieces"));
const pageCss = `
/* ===== product page pieces (inside .frame) ===== */
.frame .ctx{display:block;width:100%;height:auto}
/* footer screenshot without the sign-up band above it (now on the home page only): margin % is of the width */
.frame .ftc{overflow:hidden}.frame .ftc-desk img{margin-top:-21.32%}.frame .ftc-phone img{margin-top:-96.67%}
.frame a{color:inherit;text-decoration:none}.frame p,.frame h1,.frame h2,.frame h3,.frame dl,.frame dd{margin:0}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame ul,.frame ol{list-style:none;margin:0;padding:0}
.pdp{--ocean:#0e7fc0;--cyan:#07bff5;--ink:#0d1324;--navy:#04192c;--mute:#5f6880;--line:#e3e7ee;--soft:#f4f7fb;--sky:#c6e5f8;padding-bottom:40px;position:relative}
.pdp button{font:inherit}.pdp .mut{color:var(--mute);font-size:14px}.pdp small{font-size:12.5px;color:var(--mute)}
.pdp .cr{max-width:1400px;margin:0 auto;padding:16px 36px 6px;display:flex;gap:6px;align-items:center;font-size:13.5px;color:var(--mute)}.pdp .cr span{color:var(--ocean);font-weight:600}.pdp .cr a{display:inline-flex;gap:5px;align-items:center}
.pdp .w1{max-width:1400px;margin:0 auto;padding:0 36px}
.pdp .hero{display:grid;gap:36px;align-items:start;margin:10px 0 22px}
.pdp .c2{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.pdp .c3{grid-template-columns:minmax(0,440px) minmax(0,1fr) 320px;gap:28px}
.pdp .sh2{font-size:21px;font-weight:800;letter-spacing:-.01em;margin:0 0 14px}
.pdp .card{border:1px solid var(--line);border-radius:16px;padding:20px 22px;background:#fff;margin-bottom:18px}
.pdp .two{display:grid;grid-template-columns:1fr 1fr;gap:22px}.pdp .two.b{gap:18px;margin-bottom:0}.pdp .two.b>.card{margin:0 0 18px}
/* gallery */
.pdp .gal{display:grid;gap:12px}.pdp .gal.side{grid-template-columns:76px minmax(0,1fr)}.pdp .gal.side .th{order:-1;flex-direction:column;overflow:visible}
.pdp .gm{position:relative;aspect-ratio:1;border-radius:22px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3);overflow:hidden}.pdp .gal.tall .gm{aspect-ratio:.95}
.pdp .gm>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:7%;filter:drop-shadow(0 18px 18px #04192c33)}
.pdp .gm .wb{position:absolute;left:14px;bottom:14px;width:58px}
.pdp .gm .tag{position:absolute;left:14px;top:14px;z-index:2}.pdp .gm .fav{top:12px;right:12px;width:36px;height:36px}
.pdp .dots{display:none;position:absolute;bottom:12px;left:50%;translate:-50% 0;gap:6px}.pdp .dots b{width:7px;height:7px;border-radius:50%;background:#04192c40}.pdp .dots b.on{background:var(--navy)}
.pdp .th{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none}.pdp .th button{flex:none;width:76px;height:76px;border-radius:14px;border:2px solid transparent;background:linear-gradient(180deg,#d3ecfb,#b9e0f6);padding:4px;cursor:pointer}.pdp .th button.on{border-color:var(--ocean)}.pdp .th img{width:100%;height:100%;object-fit:contain}
.pdp .tag{justify-self:start;display:inline-block;background:var(--ocean);color:#fff;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 8px;border-radius:4px}.pdp .tag.d{background:var(--ink)}
.pdp .fav{position:absolute;right:10px;top:10px;z-index:2;width:30px;height:30px;border-radius:50%;border:0;background:#fff;display:grid;place-items:center;color:var(--mute)}
/* info */
.pdp .info{display:grid;gap:14px;align-content:start}.pdp .info.dense{gap:10px}
.pdp .hd{display:grid;gap:8px}.pdp h1{font-size:30px;line-height:1.15;font-weight:800;letter-spacing:-.02em}.pdp h1.xl{font-size:40px}
.pdp .rt{display:flex;gap:8px;align-items:center;font-size:13.5px;color:var(--mute)}.pdp .stars{display:inline-flex;color:#cfd6e1}.pdp .rt a{color:var(--ocean);font-weight:600}
.pdp .meta{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px;font-size:14px}.pdp .meta div{display:flex;gap:8px}.pdp .meta dt{color:var(--mute)}.pdp .meta dd{font-weight:700}.pdp .meta .ok{color:#127a45}
.pdp .pr{display:flex;gap:12px;align-items:baseline;flex-wrap:wrap}.pdp .pr b{font-size:26px;font-weight:900;letter-spacing:-.02em}.pdp .pr.big b{font-size:36px;color:var(--ocean)}.pdp .pr s{color:var(--mute);font-size:17px}
.pdp .off{background:#e5484d;color:#fff;font-size:12px;font-weight:800;border-radius:6px;padding:3px 8px;align-self:center}.pdp .save{font-size:14px;font-weight:700;color:#127a45;margin-top:-6px}
.pdp .sum{font-size:15px;color:#3a4258;max-width:60ch}.pdp .stk{display:flex;gap:6px;align-items:center;color:#b45309;font-weight:700;font-size:13.5px}
.pdp .kick{font-size:13px;font-weight:700;color:var(--ocean);text-transform:uppercase;letter-spacing:.06em}
.pdp .kf{display:grid;gap:3px;font-size:13.5px;color:#3a4258}.pdp .kf li::before{content:"•";color:var(--ocean);margin-right:7px}
/* options */
.pdp .opt{display:grid;gap:8px}.pdp .ol{font-size:14px;color:var(--mute)}.pdp .ol b{color:var(--ink)}
.pdp .chips{display:flex;flex-wrap:wrap;gap:10px}
.pdp .vc,.pdp .cc{border:1.5px solid #cfd6e1;background:#fff;border-radius:12px;padding:9px 16px;text-align:left;cursor:pointer;color:var(--ink)}.pdp .vc{display:grid;gap:1px}.pdp .vc b{font-size:14px}.pdp .vc small{font-size:12.5px}
.pdp .vc.on,.pdp .cc.on{border-color:var(--ocean);background:#eaf5fd;box-shadow:0 0 0 3px #0e7fc022}
.pdp .cc{font-size:14px;font-weight:600;padding:8px 15px;display:inline-flex;gap:8px;align-items:center}
.pdp .chips.sw .cc{padding:6px 14px 6px 7px;border-radius:999px}.pdp .chips.sw .cc i{width:24px;height:24px;border-radius:50%;border:1px solid #0003}
.pdp .cta{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:stretch}
.pdp .qty{display:inline-flex;align-items:center;border:1.5px solid #cfd6e1;border-radius:12px;background:#fff}.pdp .qty button{border:0;background:none;width:40px;height:100%;display:grid;place-items:center;cursor:pointer;color:var(--mute)}.pdp .qty output{min-width:28px;text-align:center;font-weight:700}
.pdp .add-b{display:inline-flex;gap:9px;align-items:center;justify-content:center;border:0;border-radius:12px;background:linear-gradient(90deg,#0e7fc0,#07bff5);color:#fff;font-weight:800;font-size:15px;letter-spacing:.04em;text-transform:uppercase;padding:15px 18px;cursor:pointer}
.pdp .buy-b{border:1.5px solid var(--ocean);background:#fff;color:var(--ocean);border-radius:12px;font-weight:800;font-size:14px;letter-spacing:.04em;text-transform:uppercase;padding:0 22px;cursor:pointer}
.pdp .ut{display:flex;flex-wrap:wrap;gap:6px 18px}.pdp .ut button{display:inline-flex;gap:7px;align-items:center;border:0;background:none;font-size:14px;color:#3a4258;cursor:pointer;padding:4px 0}.pdp .ut .wa-l{color:#128c4a;font-weight:700}
.pdp .btn,.pdp .btn-o{display:inline-flex;gap:7px;align-items:center;justify-content:center;border-radius:10px;padding:11px 18px;font-weight:700;font-size:14px;border:0;background:var(--ink);color:#fff;cursor:pointer}.pdp .btn-o{background:#fff;color:var(--ink);border:1.5px solid var(--ink)}
.pdp .wa{display:inline-flex;gap:6px;align-items:center;border:0;border-radius:10px;background:#25d366;color:#05301a;font-weight:800;padding:10px 16px;cursor:pointer}.pdp .wa.wide{width:100%;justify-content:center;margin-top:10px}
/* swap */
.pdp .swl{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,#0d1324,#16436b);color:#fff}.pdp .swl>span{width:38px;height:38px;border-radius:50%;background:#ffffff1f;display:grid;place-items:center;color:var(--cyan)}.pdp .swl div{flex:1}.pdp .swl b{display:block;font-size:15px}.pdp .swl small{color:#ffffffc0}
.pdp .swb{display:grid;gap:10px;padding:16px;border-radius:16px;background:#eaf5fd;border:1px solid #b9dcf3}.pdp .swb.big{padding:20px;gap:14px;background:linear-gradient(180deg,#e7f4fd,#d3ecfb)}
.pdp .swt{display:flex;gap:12px;align-items:center}.pdp .swt .ic{color:var(--ocean)}.pdp .swt b{display:block;font-size:16px}
.pdp .swb label{display:grid;gap:4px;font-size:13px;color:var(--mute);font-weight:600}.pdp .swb select{font:inherit;font-weight:700;color:var(--ink);border:1px solid #b9dcf3;border-radius:10px;padding:9px 10px;background:#fff}
.pdp .sw-c{display:flex;gap:8px}.pdp .sw-c button{flex:1;border:1.5px solid #b9dcf3;background:#fff;border-radius:10px;padding:8px;font-weight:700;font-size:13.5px;cursor:pointer}.pdp .sw-c button.on{background:var(--ocean);color:#fff;border-color:var(--ocean)}
.pdp .sw-r{display:grid;gap:2px;padding:10px 12px;border-radius:12px;background:#fff}.pdp .sw-r p{font-size:14px;color:#3a4258}.pdp .sw-v{color:#127a45;font-size:19px}.pdp .sw-pay b{font-size:22px;font-weight:900;color:var(--ocean)}
.pdp .fine{font-size:12px}
/* delivery */
.pdp .dl{display:grid;gap:10px;padding:16px 18px;border:1px solid var(--line);border-radius:16px;background:#fff}.pdp .dh{display:flex;gap:8px;align-items:center;font-weight:800;font-size:15px}.pdp .dh .ic{color:var(--ocean)}
.pdp .dl ul{display:grid;gap:8px;font-size:14px;color:#3a4258}.pdp .dl li{display:flex;gap:10px;align-items:flex-start}.pdp .dl li .ic{color:var(--ocean);margin-top:2px}.pdp .dl li b{color:var(--ink)}
.pdp .pays{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12.5px;color:var(--mute)}.pdp .pays i{font-style:normal;border:1px solid var(--line);background:var(--soft);border-radius:6px;padding:3px 8px;font-weight:600;color:#3a4258}
.pdp .wr{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:12px;background:#eaf5fd;font-size:14px}.pdp .wr .ic{color:var(--ocean)}
.pdp .chk{display:grid;gap:8px;margin-top:12px;font-size:14.5px}.pdp .chk li{display:flex;gap:8px;align-items:center}.pdp .chk .ic{color:#127a45}.pdp .chk.big{font-size:15.5px;gap:12px}
.pdp .trust{display:flex;gap:28px;padding:12px 18px;border-radius:12px;background:var(--soft);font-size:14px;font-weight:600;margin-bottom:26px}.pdp .trust li{display:flex;gap:8px;align-items:center}.pdp .trust .ic{color:var(--ocean)}
/* tabs, sections */
.pdp .tabs{display:flex;gap:4px;border-bottom:1px solid var(--line);margin-bottom:20px;overflow-x:auto;scrollbar-width:none}.pdp .tabs button{flex:none;border:0;background:none;padding:14px 22px;font-weight:700;font-size:14.5px;color:var(--mute);border-bottom:3px solid transparent;cursor:pointer;text-transform:uppercase;letter-spacing:.03em}.pdp .tabs button[aria-selected=true]{color:var(--ocean);border-color:var(--ocean)}
.pdp .tabbed{margin-bottom:30px}.pdp .tp[hidden]{display:none}
.pdp .tx{display:grid;gap:12px;font-size:15.5px;color:#3a4258;max-width:80ch}
.pdp .spec{width:100%;border-collapse:collapse;font-size:14.5px;max-width:880px}.pdp .spec th,.pdp .spec td{text-align:left;padding:11px 14px;border-bottom:1px solid var(--line);vertical-align:top}.pdp .spec th{width:34%;color:var(--mute);font-weight:600;background:var(--soft)}
.pdp .empty{display:grid;justify-items:start;gap:6px;padding:24px;border:1px dashed #cfd6e1;border-radius:14px;max-width:520px}.pdp .empty .stars{color:#cfd6e1}
.pdp .secs .sec{padding:26px 0;border-top:1px solid var(--line)}
.pdp .rel{margin:10px 0 0}
.pdp .acc details{border:1px solid var(--line);border-radius:14px;margin-bottom:10px;background:#fff}.pdp .acc summary{list-style:none;display:flex;justify-content:space-between;align-items:center;padding:16px 20px;font-weight:800;font-size:17px;cursor:pointer}.pdp .acc summary::-webkit-details-marker{display:none}.pdp .acc details[open] summary .ic{transform:rotate(180deg)}.pdp .acc details>div{padding:0 20px 20px}
/* flyer tile */
.pdp .g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}.pdp .g.g6{grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
.pdp .t{position:relative;display:grid;justify-items:center;align-content:start;text-align:center;padding:14px 12px 16px;border-radius:20px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}
.pdp .t .ph{position:relative;width:100%;aspect-ratio:1.05}.pdp .t .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:4% 6% 8%;filter:drop-shadow(0 12px 12px #04192c33)}
.pdp .t .wb{position:absolute;left:0;bottom:4px;width:18.7%;max-width:45px}
.pdp .t h3{width:100%;margin:6px 0 8px;padding:7px 2px;border-block:1px solid #0d132473;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;min-height:calc(2.6em + 16px);display:grid;place-items:center;line-height:1.3}
.pdp .fp{display:grid;line-height:1.1}.pdp .fp small{font-size:12px;font-weight:600;color:#3a5470}.pdp .fp s{font-size:12px;color:#3a5470}.pdp .fp b{font-size:23px;font-weight:900;letter-spacing:-.02em}
.pdp .add{margin-top:12px;display:inline-flex;gap:6px;align-items:center;border:0;border-radius:10px;background:var(--ink);color:#fff;font-weight:700;font-size:13px;padding:9px 16px;cursor:pointer}
.pdp .g6 .t{padding:10px 8px 12px;border-radius:16px}.pdp .g6 .t h3{font-size:11.5px}.pdp .g6 .fp b{font-size:19px}
.pdp .help{display:flex;gap:14px;align-items:center;padding:14px 18px;border-radius:16px;border:1px solid var(--line)}.pdp .help div{flex:1}.pdp .hi{width:44px;height:44px;border-radius:50%;background:#25d36622;color:#128c4a;display:grid;place-items:center}
/* phone sticky bar (hidden on desktop) */
.pdp .sb{display:none}
/* 02 marketplace */
.pdp .side{display:grid;gap:14px;align-content:start}.pdp .sbx{display:grid;gap:10px;border:1px solid var(--line);border-radius:14px;padding:16px;background:#fff}.pdp .sbx label{display:grid;gap:4px;font-size:13px;color:var(--mute);font-weight:600}.pdp .sbx select{font:inherit;font-weight:700;border:1px solid var(--line);border-radius:10px;padding:9px;background:#fff}
.pdp .sbx .dl{border:0;padding:0}.pdp .ret{display:flex;gap:10px;align-items:center;font-size:13.5px;padding-top:10px;border-top:1px solid var(--line)}.pdp .ret .ic{color:var(--ocean)}
.pdp .info.dense .cta{grid-template-columns:auto 1fr}.pdp .info.dense .buy-b{display:none}
/* 03 steps */
.pdp .ap .stick{position:sticky;top:12px}.pdp .stp{display:grid;gap:10px;padding:18px 0;border-top:1px solid var(--line)}.pdp .sn{display:flex;gap:10px;align-items:center;font-size:19px;font-weight:800}.pdp .sn i{font-style:normal;width:28px;height:28px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font-size:14px}.pdp .sn span{color:var(--mute);font-weight:500;font-size:15px}
.pdp .rc{display:grid;gap:10px}.pdp .rc.two{grid-template-columns:1fr 1fr}.pdp .vc.big{padding:14px 18px;position:relative;gap:2px}.pdp .vc.big b{font-size:16px}.pdp .vc.big em{font-style:normal;font-weight:900;font-size:17px;margin-top:2px}.pdp .vc.big s{font-size:12.5px;color:var(--mute)}.pdp .vi{color:var(--ocean)}
.pdp .from{font-size:17px;color:#3a4258;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.pdp .from b{font-size:26px;font-weight:900;color:var(--ocean)}.pdp .from s{color:var(--mute)}
.pdp .tot{display:grid;gap:14px;padding:18px;border-radius:16px;background:var(--soft)}.pdp .tot>div:first-child b{font-size:30px;font-weight:900;display:block}
.pdp .feat{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:30px 0}.pdp .feat>div{display:grid;gap:6px;padding:24px;border-radius:18px;background:var(--soft)}.pdp .feat .ic{color:var(--ocean)}.pdp .feat b{font-size:17px}.pdp .feat p{color:var(--mute);font-size:14.5px}
/* 04 */
.pdp .seg2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pdp .seg2 button{display:grid;gap:2px;justify-items:start;border:1.5px solid #cfd6e1;background:#fff;border-radius:14px;padding:12px 16px;font-weight:800;font-size:15px;cursor:pointer;color:var(--ink)}.pdp .seg2 button .ic{display:none}.pdp .seg2 button.on{border-color:var(--ocean);background:#eaf5fd;box-shadow:inset 0 -3px 0 var(--ocean)}.pdp .seg2 small{font-weight:600}
.pdp .pane[hidden]{display:none}.pdp .pane{display:grid;gap:12px}
.pdp .steps{margin:8px 0 30px;padding:26px;border-radius:20px;background:linear-gradient(135deg,#0d1324,#16436b);color:#fff}.pdp .steps .sh2{color:#fff}.pdp .steps ol{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}.pdp .steps li{display:flex;gap:14px}.pdp .steps li i{font-style:normal;flex:none;width:34px;height:34px;border-radius:50%;background:var(--cyan);color:var(--navy);font-weight:900;display:grid;place-items:center}.pdp .steps p{color:#ffffffc0;font-size:14.5px;margin-top:3px}
/* 05 used */
.pdp .bat{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:#e9f8ef;border:1px solid #bfe8cf}.pdp .bat>span{color:#127a45}.pdp .bat b{display:block}
.pdp .grades{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.pdp .gr{display:grid;gap:4px;text-align:left;border:1.5px solid #cfd6e1;border-radius:12px;background:#fff;padding:12px;cursor:pointer;color:var(--ink);align-content:start}.pdp .gr b{font-size:14px}.pdp .gr em{font-style:normal;color:var(--ocean)}.pdp .gr small{font-size:12.5px}.pdp .gr i{font-style:normal;font-size:11px;color:#8a5a00}.pdp .gr.on{border-color:var(--ocean);background:#eaf5fd;box-shadow:0 0 0 3px #0e7fc022}.pdp .gr.on i{color:#127a45}
.pdp .tested{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:26px;padding:24px;border-radius:20px;background:var(--soft);margin:6px 0 28px;align-items:start}.pdp .tested .dl{background:#fff}
.pdp .inb{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px}.pdp .inb div{display:grid;justify-items:center;gap:6px;padding:12px;border-radius:14px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}.pdp .inb img{width:100%;aspect-ratio:1.2;object-fit:contain}
/* 06 sticky */
.pdp .stk2{grid-template-columns:minmax(0,1fr) 440px;gap:40px}.pdp .col-l{display:grid;gap:18px}.pdp .stack{display:grid;grid-template-columns:1fr 1fr;gap:14px}.pdp .stack figure{position:relative;margin:0;aspect-ratio:1;border-radius:20px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}.pdp .stack figure.wide{grid-column:1/-1;aspect-ratio:1.5}.pdp .stack img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:6%;filter:drop-shadow(0 18px 18px #04192c33)}.pdp .stack .wb{position:absolute;left:14px;bottom:14px;width:58px}
.pdp .anc{display:flex;gap:6px;position:sticky;top:0;background:#fff;border-bottom:1px solid var(--line);z-index:5}.pdp .anc a{padding:14px 16px;font-weight:700;font-size:14px;color:var(--mute);border-bottom:3px solid transparent}.pdp .anc a.on{color:var(--ocean);border-color:var(--ocean)}
.pdp .buy{position:sticky;top:12px;display:grid;gap:14px;padding:22px;border:1px solid var(--line);border-radius:20px;background:#fff;box-shadow:0 20px 40px -30px #04192c66}.pdp .av2{display:flex;gap:8px;align-items:center;font-size:14px;color:#127a45;padding:10px 12px;border-radius:10px;background:#e9f8ef}.pdp .av2 .ic{color:#127a45}
.pdp .buy h1{font-size:25px}.pdp .buy .meta{grid-template-columns:1fr}
/* 07 bundle */
.pdp .fbt{padding:22px 24px;border:1px solid var(--line);border-radius:20px;margin:0 0 26px}.pdp .fbr{display:flex;gap:10px;align-items:center}.pdp .fi{position:relative;display:grid;justify-items:center;gap:4px;width:150px;padding:12px 10px;border-radius:16px;background:linear-gradient(180deg,#d3ecfb,#b9e0f6);text-align:center;cursor:pointer;flex:none}.pdp .fi img{width:100%;aspect-ratio:1.1;object-fit:contain}.pdp .fi b{font-size:13px;line-height:1.2}.pdp .fi input{position:absolute;left:10px;top:10px;width:18px;height:18px;accent-color:var(--ocean)}.pdp .fi.main{width:170px}
.pdp .pl{color:var(--mute);flex:none}.pdp .fs{margin-left:auto;display:grid;gap:4px;justify-items:start;padding-left:24px;border-left:1px solid var(--line)}.pdp .fs>b{font-size:28px;font-weight:900;color:var(--ocean)}
/* 08 table */
.pdp .sm .gal{grid-template-columns:1fr}.pdp .vt2{display:grid;border:1px solid var(--line);border-radius:14px;overflow:hidden}.pdp .vh,.pdp .vr{display:grid;grid-template-columns:minmax(0,1.5fr) 80px minmax(0,1.2fr);gap:10px;align-items:center;padding:12px 16px}.pdp .vh{background:var(--soft);font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--mute)}
.pdp .vr{border:0;border-top:1px solid var(--line);border-radius:0;background:#fff;box-shadow:none;text-align:left;font-size:14.5px;cursor:pointer}.pdp .vr.on{background:#eaf5fd;box-shadow:inset 3px 0 0 var(--ocean);border-color:var(--line)}.pdp .vr>span:first-child{display:flex;gap:10px;align-items:center}.pdp .vr i{width:16px;height:16px;border-radius:50%;border:2px solid #9aa5b8;flex:none}.pdp .vr.on i{border:5px solid var(--ocean)}.pdp .stt{color:#b45309;font-weight:600;font-size:13px}.pdp .pp{text-align:right}.pdp .pp s{font-size:12.5px;color:var(--mute)}.pdp .pp b{font-size:17px}
.pdp .brs{display:grid;gap:6px}.pdp .brs>div{display:flex;gap:18px;flex-wrap:wrap;font-size:14px}.pdp .brs span{display:inline-flex;gap:7px;align-items:center}.pdp .brs i{width:8px;height:8px;border-radius:50%;background:#1fa463}

/* round 2 */
.pdp .seg2 button[data-pane=swap].on{box-shadow:inset 0 -3px 0 #127a45;border-color:#127a45;background:#e9f8ef}
.pdp .sws{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:14px;background:#e9f8ef;border:1px solid #bfe8cf}.pdp .sws>div{flex:1;display:grid;gap:3px;font-size:14px;color:#3a4258}.pdp .sws>div>b{font-size:15.5px;color:var(--ink)}.pdp .sws .g{color:#127a45}.pdp .ok2{color:#127a45;margin-top:1px}
.pdp .lnk{border:0;background:none;color:var(--ocean);font-weight:700;font-size:14px;cursor:pointer;text-decoration:underline;padding:2px}
.pdp .gcol{display:grid;gap:16px;align-content:start}
.pdp .fbc{display:grid;gap:10px;padding:14px 16px;border:1px solid var(--line);border-radius:16px;background:#fff}.pdp .fbh{font-weight:800;font-size:15px}
.pdp .fbl{display:flex;gap:12px;align-items:center;font-size:14px;cursor:pointer}.pdp .fbl input{width:18px;height:18px;accent-color:var(--ocean);flex:none}.pdp .fbl img{width:46px;height:46px;object-fit:contain;border-radius:10px;background:linear-gradient(180deg,#d3ecfb,#b9e0f6);padding:3px;flex:none}.pdp .fbl span{flex:1;display:flex;justify-content:space-between;gap:8px}.pdp .fbl em{font-style:normal;color:var(--mute);font-weight:600;white-space:nowrap}
.pdp .fbs{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid var(--line);padding-top:12px}.pdp .fbs span{display:grid}.pdp .fbs b{font-size:21px;font-weight:900;color:var(--ocean)}
.pdp .fbk{margin:0 0 26px}.pdp .fbk .row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-bottom:10px}.pdp .fbk article{display:grid;justify-items:center;gap:6px;padding:14px 12px 16px;border-radius:18px;background:linear-gradient(180deg,#d3ecfb,#b9e0f6);text-align:center}.pdp .fbk img{width:100%;aspect-ratio:1.3;object-fit:contain}.pdp .fbk .pz{font-weight:900;font-size:18px}
.pdp .fbk button{display:inline-flex;gap:6px;align-items:center;border:1.5px solid var(--ink);background:#fff;color:var(--ink);border-radius:10px;padding:8px 16px;font-weight:700;font-size:13.5px;cursor:pointer}.pdp .fbk button.on{background:#127a45;border-color:#127a45;color:#fff}
.pdp .tabfbt{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:32px;align-items:start}.pdp .tabfbt aside{position:sticky;top:12px;margin-top:6px}.pdp .fbc.side2 .fbs{flex-direction:column;align-items:stretch}.pdp .fbc.side2 .btn{width:100%}

/* ===== phone (390px) ===== */
@container (max-width:700px){
  .pdp .cr{padding:12px 14px 2px;font-size:12.5px;flex-wrap:wrap}.pdp .w1{padding:0 14px}
  .pdp .hero,.pdp .c2,.pdp .c3,.pdp .stk2{grid-template-columns:1fr;gap:18px}.pdp .side{order:3}
  .pdp h1,.pdp h1.xl{font-size:23px}.pdp .pr.big b{font-size:30px}.pdp .sh2{font-size:19px}
  .pdp .gal.side{grid-template-columns:1fr}.pdp .gal.side .th{order:2;flex-direction:row}.pdp .gm{border-radius:18px}.pdp .gm>img:not(.wb){padding:5%}.pdp .th button{width:60px;height:60px}.pdp .dots{display:flex}.pdp .gm .wb{width:44px}
  .pdp .meta{grid-template-columns:1fr 1fr;font-size:13px}.pdp .meta div{display:grid;gap:0}
  .pdp .cta,.pdp .info.dense .cta{grid-template-columns:auto 1fr}.pdp .cta .buy-b{grid-column:1/-1;padding:14px}.pdp .info.dense .buy-b{display:block}
  .pdp .ut{display:grid}.pdp .trust{gap:16px;overflow-x:auto;white-space:nowrap;scrollbar-width:none;font-size:12.5px}.pdp .trust li{flex:none}
  .pdp .tabs button{padding:12px 14px;font-size:13px}.pdp .two,.pdp .two.b{grid-template-columns:1fr}.pdp .card{padding:16px}
  .pdp .g,.pdp .g6{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.pdp .t{padding:10px 8px 12px;border-radius:16px}.pdp .t h3{font-size:11.5px;letter-spacing:.03em}.pdp .fp b{font-size:19px}.pdp .add{padding:8px 11px;font-size:12px}
  .pdp .g .t:nth-child(n+5){display:none}
  .pdp .feat,.pdp .steps ol,.pdp .tested{grid-template-columns:1fr}.pdp .feat{margin:18px 0}.pdp .steps{padding:18px}
  .pdp .rc.two{grid-template-columns:1fr}.pdp .ap .stick{position:static}
  .pdp .grades{grid-template-columns:1fr}.pdp .tested{padding:16px}
  .pdp .stack{grid-template-columns:1fr 1fr;gap:8px}.pdp .anc{overflow-x:auto;scrollbar-width:none}.pdp .anc a{flex:none;padding:12px 12px}.pdp .buy{position:static;order:-1;padding:16px;border-radius:16px}.pdp .col-l{order:2}
  .pdp .fbr{flex-wrap:wrap;gap:6px}.pdp .fi,.pdp .fi.main{width:calc(50% - 20px)}.pdp .pl{display:none}.pdp .fs{margin:0;width:100%;padding:14px 0 0;border:0;border-top:1px solid var(--line)}.pdp .fs .btn{width:100%}.pdp .fbt{padding:16px}
  .pdp .vh,.pdp .vr{grid-template-columns:minmax(0,1.4fr) 56px minmax(0,1fr);padding:11px 12px;gap:6px}.pdp .vr{font-size:13px}.pdp .pp b{font-size:15px}.pdp .vr>span:first-child{gap:7px}
  .pdp .fbk .row{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.pdp .tabfbt{grid-template-columns:1fr;gap:0}.pdp .tabfbt aside{position:static;margin:0 0 24px}.pdp .seg2 button{padding:10px 12px;font-size:14px}
  .pdp .help{display:none}.pdp .swb.big{padding:16px}
  .pdp .sb{display:flex;gap:10px;align-items:center;position:sticky;bottom:0;z-index:20;margin:20px -0px 0;padding:10px 14px;background:#fff;border-top:1px solid var(--line);box-shadow:0 -8px 20px -14px #0004}.pdp .sb img{width:44px;height:44px;object-fit:contain;border-radius:10px;background:var(--sky);flex:none}.pdp .sb div{flex:1;display:grid;line-height:1.15}.pdp .sb small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11.5px}.pdp .sb b{font-size:18px;font-weight:900}.pdp .sb .add-b{padding:12px 16px;font-size:13px;flex:none}
}
`;
const css = baseCss + pageCss + "@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}";

const pickLabel = (p, i) => (p.id === "research" ? `<a href="#research" data-id="research"><b>★</b>Brief</a>` : `<a href="#${p.id}" data-id="${p.id}"><b>${p.baseline ? "00" : String(i).padStart(2, "0")}</b>${p.name}</a>`);
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure product page: round 2</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>${css}${swapCss}</style>
</head>
<body>
<nav class="pick" aria-label="Choose a page"><div class="in"><strong>techassure <span>· product page</span></strong>${PAGES.map((p, i) => pickLabel(p, i - 1)).join("")}</div></nav>
<section class="design" data-for="research" aria-label="Research">${research}</section>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="${d.name}" hidden>
  <div class="brief"><div class="no">${String(i).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide, between the live header and footer${d.baseline ? " (full-page screenshot of today's product page)" : d.product ? ` (shown with ${d.product})` : " (shown with the iPhone 18 Pro Max)"}</p>
  <div class="stagebox"><div class="fit"><div class="frame">${view(d, false)}</div></div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone, 390px${d.baseline ? "" : ": scroll inside the phone"}</p><div class="phone"><div class="frame">${view(d, true)}</div></div></div>
  <div class="notes"><h2>Notes</h2><ul>${d.baseline ? `<li><b>Phone:</b> Add to bag is 1,250px down and there is no sticky bar.</li><li><b>Desktop:</b> one photo, blue price with no saving, delivery hidden in a tab, 'You may also like' in one narrow column.</li>` : `<li><b>Shared by all four:</b> 01's layout, 04's colour swatches, Buy it now / Swap &amp; save (Swap opens the window straight away), 07's bundle, no sign-up band.</li><li><b>Live data:</b> ${(d.id === "used" ? U : X).name}, ${(d.id === "used" ? U : X).variants.length} versions, ${(d.id === "used" ? U : X).colors.length} colours, prices, SKUs and specs from your database (${stockOf(d.id === "used" ? U : X)} in stock).</li>${d.mock ? `<li><b>Illustration:</b> ${d.mock}</li>` : ""}${(d.notes ?? []).map((n) => `<li>${n}</li>`).join("")}`}</ul></div></div>
</section>`).join("\n")}
${swapTpl}
<script>
{
  const ids = ${JSON.stringify(PAGES.map((p) => p.id))};
  const money = (n) => "GH₵" + Math.round(n).toLocaleString("en-GH");
  const fit = () => document.querySelectorAll(".design:not([hidden]) .fit").forEach((f) => f.style.setProperty("--z", f.clientWidth / 1440));
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    fit();
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { const s = f.querySelector(".pdp"); f.scrollTop = s ? s.offsetTop : 0; });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  // Recompute everything that depends on the chosen version: swap boxes, bundle total.
  const recalc = (pdp) => {
    const now = Number(pdp.dataset.now);
    pdp.querySelectorAll("[data-swap]").forEach((b) => {
      const v = Number(b.querySelector(".sw-d").value) * Number(b.querySelector(".sw-c .on").dataset.m);
      b.querySelector(".sw-v").textContent = money(Math.round(v / 10) * 10); b.querySelector(".sw-p").textContent = money(Math.max(0, now - Math.round(v / 10) * 10));
    });
    pdp.querySelectorAll(".js-swpay").forEach((x) => (x.textContent = money(Math.max(0, now - Number(pdp.dataset.swv || 0)))));
    pdp.querySelectorAll("[data-fbt]").forEach((f) => {
      const ticks = [...f.querySelectorAll("input:checked")]; const t = now + ticks.reduce((s, i) => s + Number(i.dataset.a), 0);
      f.querySelector(".fbt-t").textContent = money(t); f.querySelector(".fbt-n").textContent = "Phone + " + ticks.length + " item" + (ticks.length === 1 ? "" : "s");
    });
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    if (e.target.closest(".frame a, .frame .swl")) e.preventDefault();
    const pdp = e.target.closest(".pdp"); if (!pdp) return;
    const vc = e.target.closest(".vc[data-p]");
    if (vc) {
      vc.parentElement.querySelectorAll(".vc").forEach((x) => { x.classList.toggle("on", x === vc); x.setAttribute("aria-checked", String(x === vc)); });
      const p = Number(vc.dataset.p), w = Number(vc.dataset.w) || 0; pdp.dataset.now = p;
      pdp.querySelectorAll(".js-price").forEach((x) => (x.textContent = money(p)));
      pdp.querySelectorAll(".js-was").forEach((x) => (x.textContent = w ? money(w) : ""));
      pdp.querySelectorAll(".js-off").forEach((x) => (x.textContent = vc.dataset.off + "% OFF"));
      pdp.querySelectorAll(".js-save").forEach((x) => (x.textContent = w ? "You save " + money(w - p) : ""));
      pdp.querySelectorAll(".js-sku").forEach((x) => (x.textContent = vc.dataset.sku)); recalc(pdp);
    }
    const cc = e.target.closest(".cc");
    if (cc) {
      cc.parentElement.querySelectorAll(".cc").forEach((x) => { x.classList.toggle("on", x === cc); x.setAttribute("aria-checked", String(x === cc)); });
      pdp.querySelectorAll(".js-col").forEach((x) => (x.textContent = cc.dataset.col));
      const imgs = ${JSON.stringify(X.imgs)}; if (cc.dataset.i && pdp.querySelector(".gm img")) { pdp.querySelectorAll(".gm>img:not(.wb)").forEach((g) => (g.src = imgs[cc.dataset.i])); pdp.querySelectorAll(".th button").forEach((t, i) => t.classList.toggle("on", i === Number(cc.dataset.i))); }
    }
    const th = e.target.closest(".th button[data-src]");
    if (th) { th.closest(".gal").querySelector(".gm>img:not(.wb)").src = th.dataset.src; th.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === th)); }
    const q = e.target.closest("[data-q]"); if (q) { const o = q.parentElement.querySelector("output"); o.textContent = Math.max(1, Number(o.textContent) + Number(q.dataset.q)); }
    const tab = e.target.closest("[data-tab]");
    if (tab) { const t = tab.closest(".tabbed"); t.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === tab))); t.querySelectorAll(".tp").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab)); }
    const pane = e.target.closest("[data-pane]");
    if (pane) { pane.parentElement.querySelectorAll("button").forEach((x) => { x.classList.toggle("on", x === pane); x.setAttribute("aria-pressed", String(x === pane)); }); pdp.querySelectorAll("[data-p-for]").forEach((p) => (p.hidden = p.dataset.pFor !== pane.dataset.pane)); }
    const sw = e.target.closest(".sw-c button"); if (sw) { sw.parentElement.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === sw)); recalc(pdp); }
    const st = e.target.closest(".stp .vc:not([data-p]), .grades .gr"); if (st) st.parentElement.querySelectorAll(".vc,.gr").forEach((x) => x.classList.toggle("on", x === st));
    const fa = e.target.closest(".fbk button"); if (fa) { const on = !fa.classList.contains("on"); fa.classList.toggle("on", on); fa.setAttribute("aria-pressed", String(on)); fa.querySelector("span").textContent = on ? "Added" : "Add"; }
    const an = e.target.closest(".anc a"); if (an) an.parentElement.querySelectorAll("a").forEach((x) => x.classList.toggle("on", x === an));
  });
  document.addEventListener("change", (e) => { const pdp = e.target.closest(".pdp"); if (pdp && e.target.matches(".sw-d, [data-fbt] input")) recalc(pdp); });
  document.addEventListener("keydown", (e) => { if (e.target.closest("input,select")) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  window.addEventListener("resize", fit);
${swapJs}
  document.querySelectorAll(".pdp").forEach(recalc);
  show(location.hash.slice(1), false);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: research + ${D.length - 1} designs + baseline, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, ${used.size} product photos`);
