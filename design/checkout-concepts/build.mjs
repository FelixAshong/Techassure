// Builds index.html: checkout research brief, a rebuild of today's checkout, and 6 checkout layouts.
// Each sits between real screenshots of the live header and footer, at a true 1440px desktop (scaled to
// fit) and a 390px phone. Cart lines, prices, delivery fees and branches come from the live mock DB.
// Everything works: pickup/delivery, regions and fees, payment choice, MoMo network from the number,
// steps, the accordion, and Place order (with the "approve on your phone" wait for MoMo).
// Run: node design/checkout-concepts/build.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic } from "../homepage-concepts/ui.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
mkdirSync(path.join(here, "img"), { recursive: true });
const ghs = (n) => `GH₵${Math.round(n).toLocaleString("en-GH")}`;
const bySlug = (s) => db.products.find((p) => p.slug === s);
const used = new Set();
const im = (u) => { const f = u.split("/").pop(); used.add(f); return `img/${f}`; };

/* ---------- real data ---------- */
const line = (slug, match, color) => {
  const p = bySlug(slug);
  const v = p.variants.find((x) => x.label.includes(match)) ?? p.variants[0];
  const shot = color ? p.images.find((s) => s.includes(`-${color.toLowerCase().replace(/\s+/g, "-")}`)) : null;
  return { name: p.name, label: [v.label, color].filter(Boolean).join(" · "), price: v.price, img: im(shot ?? p.cardImage ?? p.images[0]) };
};
const LINES = [line("iphone-13", "128GB · Unlocked", "Midnight"), line("apple-20w-usb-c-power-adapter", "20W")];
const SUB = LINES.reduce((s, l) => s + l.price, 0);
const DLV = db.settings.delivery; // { pickupFee, freeThreshold, fees: { "Greater Accra", default } }
const REGIONS = {
  "Greater Accra": ["Accra", "Madina", "East Legon", "Tema", "Adenta", "Spintex", "Kasoa", "Dansoman"],
  Ashanti: ["Kumasi", "Obuasi", "Ejisu"], Western: ["Takoradi", "Sekondi", "Tarkwa"], Eastern: ["Koforidua", "Nkawkaw"],
  Central: ["Cape Coast", "Winneba"], Northern: ["Tamale", "Yendi"], Volta: ["Ho", "Hohoe"], "Upper East": ["Bolgatanga"], "Upper West": ["Wa"], Bono: ["Sunyani"],
}; // src/lib/store-info.ts GHANA_REGIONS
const BRANCHES = [
  { id: "accra", city: "Accra", place: "Opposite Sel Filling Station, UPSA", note: "UPSA, Madina" },
  { id: "kumasi", city: "Kumasi", place: "Ayeduase Gate, KNUST", note: "Adjacent the new Victory Towers hostel" },
];
const HOURS = "Mon – Sat, 9am – 7pm";
const NETS = [
  { id: "mtn", name: "MTN MoMo", logo: "img/mtn-momo.webp" },
  { id: "telecel", name: "Telecel Cash", logo: "img/telecel-cash.webp" },
  { id: "at", name: "AT Money", logo: "img/at-money.webp" },
];

/* ---------- shared pieces ---------- */
const field = (label, input, opt = "") => `<label class="f"><span>${label}${opt ? ` <em>${opt}</em>` : ""}</span>${input}</label>`;
const contact = (o = {}) => `<div class="row">${field("Full name", `<input name="name" autocomplete="name" placeholder="Ama Mensah">`)}${o.noPhone ? "" : field("Phone number", `<input name="phone" class="js-phone" type="tel" inputmode="tel" placeholder="024 123 4567">`)}</div>${field("Email", `<input type="email" placeholder="ama@example.com">`, "(optional, for your receipt)")}`;
const regionSel = `<select class="js-region">${Object.keys(REGIONS).map((r) => `<option>${r}</option>`).join("")}</select>`;
const citySel = `<select class="js-city">${REGIONS["Greater Accra"].map((c) => `<option>${c}</option>`).join("")}</select>`;
const address = `<div class="row">${field("Region", regionSel)}${field("City / area", citySel)}</div>${field("Address, GhanaPost GPS or landmark", `<input placeholder="e.g. GA-183-8164, near Madina Zongo Junction">`)}<p class="nudge js-free"></p>`;
const branchCard = (b, i, big = false) => `<button type="button" class="opt${big ? " big" : ""}" data-ful="pickup-${b.id}" aria-pressed="${i === 0}">${ic("store", big ? 26 : 22, 1.6)}<span><b>Collect in ${b.city}</b><small>${b.place}</small>${big ? `<small>${HOURS} · We call when it's ready</small>` : ""}</span><i>Free</i></button>`;
const fulOpts = (big = false) => `<div class="opts${big ? " opts3" : ""}" role="group" aria-label="Pickup or delivery">${BRANCHES.map((b, i) => branchCard(b, i, big)).join("")}<button type="button" class="opt${big ? " big" : ""}" data-ful="delivery" aria-pressed="false">${ic("truck", big ? 26 : 22, 1.6)}<span><b>Deliver to me</b><small>${ghs(DLV.fees["Greater Accra"])} in Greater Accra, free over ${ghs(DLV.freeThreshold)} · ${ghs(DLV.fees.default)} elsewhere</small></span><i class="js-dfee">${ghs(DLV.fees["Greater Accra"])}</i></button></div>`;
const pickupNote = `<p class="note" data-when="ful:pickup">${ic("clock", 16)} Open ${HOURS}. We'll call you when it's ready. Bring your order number.</p>`;
const ful = (big = false) => `${fulOpts(big)}${pickupNote}<div data-when="ful:delivery" hidden>${address}</div>`;
const netLogos = `<span class="nets">${NETS.map((n) => `<img src="${n.logo}" alt="${n.name}">`).join("")}</span>`;
const PAYS = [
  { id: "momo", label: "Mobile money", sub: "MTN MoMo, Telecel Cash, AT Money", icon: netLogos },
  { id: "card", label: "Debit or credit card", sub: "On our payment partner's secure page", icon: ic("wallet", 22, 1.6) },
  { id: "cod", label: "Pay on pickup or delivery", sub: "Cash or MoMo when you get it", icon: ic("store", 22, 1.6) },
  { id: "bank", label: "Bank transfer", sub: "We text our bank details", icon: ic("home", 22, 1.6) },
];
const momoBox = (o = {}) => `<div class="momo" data-when="pay:momo">${o.number ? field("Mobile money number", `<input class="js-phone js-momo" type="tel" inputmode="tel" placeholder="024 123 4567">`) : ""}<div class="netpick" role="group" aria-label="Network">${NETS.map((n, i) => `<button type="button" data-net="${n.id}" aria-pressed="${i === 0}"><img src="${n.logo}" alt="">${n.name}</button>`).join("")}</div><p class="note js-netnote">${ic("phone", 16)} You'll get a prompt on <b class="js-num">your phone</b> to approve the payment with your PIN.</p></div>`;
const payNotes = `<p class="note" data-when="pay:card" hidden>${ic("shield", 16)} You'll enter your card on our payment partner's secure page. We never see or store card numbers.</p><p class="note" data-when="pay:cod" hidden>${ic("wallet", 16)} Pay with cash or MoMo when you collect or when your order arrives.</p><p class="note" data-when="pay:bank" hidden>${ic("send", 16)} We'll text our bank details. Your order is confirmed once the transfer lands.</p>`;
const payOpts = (o = {}) => `<div class="opts" role="group" aria-label="Payment method">${PAYS.filter((p) => !o.skip?.includes(p.id)).map((p, i) => `<button type="button" class="opt pay" data-pay="${p.id}" aria-pressed="${i === 0}">${p.icon}<span><b>${p.label}</b><small>${p.sub}</small></span></button>`).join("")}</div>${momoBox(o)}${payNotes}`;
const notesField = `<details class="more"><summary>Add a note for us <em>(optional)</em></summary><textarea rows="3" placeholder="Delivery time, who's collecting, etc."></textarea></details>`;
const items = `<ul class="items">${LINES.map((l) => `<li><span class="th"><img src="${l.img}" alt=""><i>1</i></span><span><b>${l.name}</b><small>${l.label}</small></span><em>${ghs(l.price)}</em></li>`).join("")}</ul>`;
const totals = `<dl class="tot"><div><dt>Subtotal</dt><dd>${ghs(SUB)}</dd></div><div><dt class="js-dlabel">Pickup</dt><dd class="js-dline">Free</dd></div></dl><div class="grand"><span>Total</span><b class="js-total">${ghs(SUB)}</b></div>`;
const coupon = `<details class="more cp"><summary>Have a discount code?</summary><div class="cprow"><input placeholder="Code"><button type="button">Apply</button></div></details>`;
const placeBtn = (label = "Place order") => `<button type="button" class="place" data-place>${label} · <span class="js-total">${ghs(SUB)}</span></button>`;
const trust = `<ul class="trust"><li>${ic("shield", 16)} 1 year warranty on new devices</li><li>${ic("check", 16)} Check your device before you pay at pickup</li><li>${ic("chat", 16)} Help on WhatsApp: 057 227 3425</li></ul>`;
const summary = (o = {}) => `<aside class="sum${o.dark ? " dark" : ""}"><h2>Order summary</h2>${items}${o.noCoupon ? "" : coupon}${totals}${o.button ? placeBtn() : ""}${o.trust === false ? "" : trust}</aside>`;
/* Phone: Shopify-style "Show order summary" bar at the top, sticky Place order bar at the bottom. */
const mobileTop = `<details class="msum"><summary><span>${ic("cart", 18)} Show order summary</span><b class="js-total">${ghs(SUB)}</b></summary>${items}${totals}</details>`;
const mobileBar = `<div class="mbar"><span><small>Total</small><b class="js-total">${ghs(SUB)}</b></span><button type="button" class="place" data-place>Place order</button></div>`;
const sec = (n, title, body, o = {}) => `<section class="blk${o.cls ? " " + o.cls : ""}"${o.attr ?? ""}><h2>${n ? `<i>${n}</i>` : ""}${title}</h2>${body}</section>`;

/* ---------- the 7 layouts ---------- */
const D = [
  {
    id: "today", baseline: true, name: "Today's checkout",
    refs: "your live checkout, rebuilt from its code so you can compare like for like",
    why: "Four boxed cards (contact, pickup or delivery, payment, notes) and the order summary on the right. It works, but pickup lists one branch only, the payment boxes are icon tiles with no detail, and on phones the Place order button is at the very bottom after every field.",
    notes: ["<b>Pickup:</b> only the Accra branch is offered; Kumasi customers can't choose their branch.", "<b>Phone:</b> no total until you scroll past the whole form.", "<b>MoMo:</b> network is a drop-down even though the number already tells us the network."],
    body: () => `<div class="co today"><nav class="cr"><a href="#">${ic("home", 14)} Home</a>${ic("right", 12)}<a href="#">Shopping Cart</a>${ic("right", 12)}<span>Checkout</span></nav><div class="lay">
<div class="main">
${sec("", "Contact details", contact(), { cls: "card" })}
${sec("", "Pickup or delivery", `<div class="opts tiles">
<button type="button" class="opt" data-ful="pickup-accra" aria-pressed="true">${ic("store", 26, 1.5)}<span><b>Pick up in store — Free</b></span></button>
<button type="button" class="opt" data-ful="delivery" aria-pressed="false">${ic("truck", 26, 1.5)}<span><b>Deliver to me</b></span></button></div>
<p class="note" data-when="ful:pickup">Collect from Sel Filling Station, UPSA, Accra · Mon – Sat · 9:00am – 7:00pm. We'll call you when it's ready.</p><div data-when="ful:delivery" hidden>${address}</div>`, { cls: "card" })}
${sec("", "Payment", `<div class="opts tiles four">${PAYS.map((p, i) => `<button type="button" class="opt" data-pay="${p.id}" aria-pressed="${i === 0}">${p.id === "momo" ? `<span class="mm">MoMo</span>` : p.icon}<span><b>${["Mobile Money", "Debit / Credit Card", "Pay on Delivery / Pickup", "Bank Transfer"][i]}</b></span></button>`).join("")}</div>
<div data-when="pay:momo">${field("Network", `<select class="js-netsel">${NETS.map((n) => `<option>${n.name}</option>`).join("")}</select>`)}<p class="note">You'll get a prompt on the phone number above to approve the payment.</p></div>${payNotes}`, { cls: "card" })}
${sec("", "Additional information", field("Order notes", `<textarea rows="3" placeholder="Preferred colour, delivery time, etc."></textarea>`, "(Optional)"), { cls: "card" })}
</div>
<aside class="sum card"><h2>Order summary</h2>${items}${totals}<button type="button" class="place old" data-place>Place order ${ic("arrow", 20)}</button></aside>
</div></div>`,
  },
  {
    id: "onepage", name: "One calm page",
    refs: "Shopify's one-page checkout, Baymard's checkout research (one column, guest by default, few fields)",
    why: "Everything on one page in a single numbered column: 1 your details, 2 pickup or delivery, 3 payment. Both branches are offered, payment options say what happens next, and the summary on the right keeps the total and Place order in view. On phones the summary folds into a bar at the top and the total sticks to the bottom.",
    notes: ["<b>Fewest clicks:</b> no steps, nothing hidden.", "<b>Both branches</b> plus delivery, with the fee shown on the option itself.", "<b>Phone:</b> 'Show order summary' at the top, total and Place order always on screen."],
    body: () => `<div class="co one">${mobileTop}<div class="lay"><div class="main">
<h1 class="pt">Checkout</h1><p class="sub">No account needed. ${ic("shield", 14)} Your details are only used for this order.</p>
${sec(1, "Your details", contact())}
${sec(2, "Pickup or delivery", ful())}
${sec(3, "Payment", payOpts())}
${notesField}
<div class="ponly">${placeBtn()}</div>
</div>${summary({ button: true })}</div>${mobileBar}</div>`,
  },
  {
    id: "steps", name: "Step by step",
    refs: "Jumia (address → delivery → payment), Shopify's three-page checkout, Apple Store",
    why: "Three short steps with a progress bar: Details, Pickup or delivery, Payment. Each step is one small screen with a Continue button, and finished steps show as a one-line summary you can change. Good on phones, where one long form feels like a lot.",
    notes: ["<b>Feels short:</b> only a few fields on screen at once.", "<b>Review built in:</b> finished steps stay visible as one line with Change.", "One more tap per step than the one-page layout."],
    body: () => `<div class="co steps">${mobileTop}<div class="lay"><div class="main">
<ol class="prog" aria-label="Checkout steps"><li data-pstep="1" class="on"><i>1</i>Details</li><li data-pstep="2"><i>2</i>Pickup or delivery</li><li data-pstep="3"><i>3</i>Payment</li></ol>
<section class="stp" data-stp="1"><h2>Your details</h2>${contact()}<button type="button" class="cont" data-goto="2">Continue to pickup or delivery ${ic("arrow", 16)}</button></section>
<div class="done1" data-done="1" hidden><span>${ic("check", 16)} <b>Details:</b> <span class="js-who">Ama Mensah · 024 123 4567</span></span><button type="button" data-goto="1">Change</button></div>
<section class="stp" data-stp="2" hidden><h2>Pickup or delivery</h2>${ful()}<button type="button" class="cont" data-goto="3">Continue to payment ${ic("arrow", 16)}</button></section>
<div class="done1" data-done="2" hidden><span>${ic("check", 16)} <b>Getting it:</b> <span class="js-how">Collect in Accra</span></span><button type="button" data-goto="2">Change</button></div>
<section class="stp" data-stp="3" hidden><h2>Payment</h2>${payOpts()}${notesField}${placeBtn()}</section>
</div>${summary()}</div></div>`,
  },
  {
    id: "accordion", name: "Fold-away sections",
    refs: "Currys and Argos checkouts, Apple Store's order review",
    why: "One page, but only the section you're on is open. Finish it and it folds into a tick with your answer and a Change link, and the next one opens. Keeps the page short without moving to new pages.",
    notes: ["<b>Middle ground</b> between one page and steps: always one page, never a long form.", "Finished sections read like a receipt before you pay.", "Total and Place order on the right, and stuck to the bottom on phones."],
    body: () => `<div class="co acc">${mobileTop}<div class="lay"><div class="main"><h1 class="pt">Checkout</h1>
<section class="ac open" data-ac="1"><button type="button" class="ach" data-open="1"><i>1</i><b>Your details</b><span class="js-sum1"></span><em>Change</em></button><div class="acb">${contact()}<button type="button" class="cont" data-next="2">Continue ${ic("arrow", 16)}</button></div></section>
<section class="ac" data-ac="2"><button type="button" class="ach" data-open="2"><i>2</i><b>Pickup or delivery</b><span class="js-sum2"></span><em>Change</em></button><div class="acb">${ful()}<button type="button" class="cont" data-next="3">Continue ${ic("arrow", 16)}</button></div></section>
<section class="ac" data-ac="3"><button type="button" class="ach" data-open="3"><i>3</i><b>Payment</b><span class="js-sum3"></span><em>Change</em></button><div class="acb">${payOpts()}${notesField}</div></section>
</div>${summary({ button: true })}</div>${mobileBar}</div>`,
  },
  {
    id: "branch", name: "Branch first",
    refs: "Apple Store ('How would you like to get your order?' comes first), Jumia pickup stations",
    why: "Opens with the question most of your customers answer first: which branch, or delivery? Two big branch cards with address and hours, and a delivery card with the fee. Then your details, then payment. Many people collect so they can check the phone before paying, so pickup gets the most space.",
    notes: ["<b>Built around your two branches:</b> Accra and Kumasi side by side.", "<b>Hours and same-day pickup</b> shown on each branch card.", "Needs one small change in the site: orders would record which branch."],
    body: () => `<div class="co branch">${mobileTop}<div class="lay"><div class="main"><h1 class="pt">How would you like to get it?</h1>
${fulOpts(true)}<div data-when="ful:delivery" hidden class="dbox">${address}</div>
${sec(1, "Your details", contact())}
${sec(2, "Payment", payOpts())}
${notesField}<div class="ponly">${placeBtn()}</div>
</div>${summary({ button: true })}</div>${mobileBar}</div>`,
  },
  {
    id: "momo", name: "Mobile money first",
    refs: "Paystack and Hubtel checkouts (number → network → approve on your phone)",
    why: "Puts the way most Ghanaians pay at the top. Type your MoMo number and the network is picked for you from the first digits. Place order then shows a 'check your phone' screen with the amount, the number and a timer, the same flow as Paystack. Other ways to pay sit underneath.",
    notes: ["<b>Network from the number:</b> try 024 (MTN), 020 (Telecel) or 027 (AT).", "<b>The wait screen</b> tells people what to do while the prompt arrives, instead of a spinning button.", "One number for contact and payment: fewer fields."],
    body: () => `<div class="co momo1">${mobileTop}<div class="lay"><div class="main"><h1 class="pt">Checkout</h1>
<section class="blk hero1"><h2>${netLogos} Pay with mobile money</h2>${field("Mobile money number", `<input class="js-phone js-momo big" type="tel" inputmode="tel" placeholder="024 123 4567">`)}<div class="netpick" role="group" aria-label="Network">${NETS.map((n, i) => `<button type="button" data-net="${n.id}" aria-pressed="${i === 0}"><img src="${n.logo}" alt="">${n.name}</button>`).join("")}</div><p class="note js-netnote">${ic("phone", 16)} Type your number and we'll pick the network.</p>${field("Full name", `<input placeholder="Ama Mensah" autocomplete="name">`)}</section>
${sec("", "Pickup or delivery", ful())}
<details class="more other"><summary>Pay another way: card, on pickup or bank transfer</summary>${payOpts({ skip: ["momo"] })}</details>
${notesField}<div class="ponly">${placeBtn("Pay with MoMo")}</div>
</div>${summary({ button: true })}</div>${mobileBar}</div>`,
  },
  {
    id: "split", name: "Night summary split",
    refs: "Stripe Checkout and Apple Pay sheets (order on one side, form on the other)",
    why: "The page splits in two: your order on a night-blue panel with a big total on the left, a clean white form on the right. Feels like a payment page you can trust, and the total never leaves the screen. On phones the night panel becomes a compact header.",
    notes: ["<b>Most distinctive look</b>, uses the night blue from your header strip.", "Total is always big and visible.", "Same sections as One calm page."],
    body: () => `<div class="co split"><div class="sp"><aside class="night"><a href="#" class="back">${ic("left", 16)} Back to cart</a><p class="lbl">You're paying techassure</p><b class="big js-total">${ghs(SUB)}</b>${items}${totals}${trust}</aside><div class="form"><h1 class="pt">Checkout</h1>
${sec(1, "Your details", contact())}
${sec(2, "Pickup or delivery", ful())}
${sec(3, "Payment", payOpts())}
${notesField}${placeBtn()}
</div></div></div>`,
  },
];

/* ---------- research brief ---------- */
const research = `<article class="doc">
<p class="kick">Checkout page</p>
<h1>What the research says, and what changes</h1>
<p class="lead">Your checkout already does the basics right: no account needed, short form, summary beside it. These options fix what's missing for a Ghana phone shop with two branches, and try different ways to lay it out.</p>
<h2>Every option except Today has</h2>
<ol class="rules">
<li><b>Both branches:</b> Collect in Accra or Kumasi, or delivery with the fee shown on the option. Today only Accra can be chosen.</li>
<li><b>Payment that explains itself:</b> each way to pay says what happens next. Mobile money shows the three network logos.</li>
<li><b>MoMo network from the number:</b> 024/054/055/059 is MTN, 020/050 Telecel, 026/027/056/057 AT. You can still change it.</li>
<li><b>Total on screen on phones:</b> 'Show order summary' bar at the top and a sticky Place order bar at the bottom.</li>
<li><b>A real wait screen for MoMo:</b> after Place order, 'Approve GH₵… on your phone' with a timer and 'Resend prompt', instead of a spinning button.</li>
<li><b>Trust lines by the button:</b> warranty, check before you pay at pickup, WhatsApp help.</li>
<li><b>Notes and discount code folded away</b> so they don't slow everyone down.</li>
</ol>
<h2>Why</h2>
<div class="tw"><table>
<thead><tr><th>Finding</th><th>Source</th></tr></thead>
<tbody>
<tr><td>About 70% of carts are abandoned; checkouts average 11 form fields and 5 steps, and many sites ask for more than they need. Yours asks for 4 to 7, keep it that way.</td><td><a href="https://baymard.com/blog/current-state-of-checkout-ux">Baymard: state of checkout UX</a></td></tr>
<tr><td>19% of shoppers abandoned an order because they didn't want to create an account. Guest checkout should be the default (yours is).</td><td><a href="https://baymard.com/blog/checkout-flow-ux-optimization">Baymard: checkout UX guide</a></td></tr>
<tr><td>One page vs steps: tests are mixed. One apparel shop converted 4.2% better with three pages; a supplement shop saw no difference. Worth choosing on feel, then measuring.</td><td><a href="https://shoplift.ai/post/shopify-checkout-comparison-single-page-vs-three-page---which-is-better">Shoplift test</a>, <a href="https://help.shopify.com/en/manual/checkout-settings/customize-checkout-configurations/one-page-checkout">Shopify one-page checkout</a></td></tr>
<tr><td>MoMo payments in Ghana: number, network, then the customer approves a prompt on their phone with their PIN.</td><td><a href="https://paystack.com/docs/v2/gh/payments/channels/mobile-money">Paystack Ghana mobile money</a></td></tr>
<tr><td>Ghanaian shoppers rely on pickup points and cash or MoMo on delivery; Jumia picks a pickup station at checkout.</td><td><a href="https://www.myjoyonline.com/cash-on-delivery-service-driving-growth-on-jumia/">MyJoyOnline on Jumia COD</a></td></tr>
</tbody></table></div>
<h2>The options</h2>
<div class="tw"><table>
<thead><tr><th>Option</th><th>Layout</th><th>Best for</th></tr></thead>
<tbody>
<tr><td><b>01 One calm page</b></td><td>One numbered column, summary on the right</td><td>Fewest clicks</td></tr>
<tr><td><b>02 Step by step</b></td><td>Three short steps with a progress bar</td><td>Phones, first-time buyers</td></tr>
<tr><td><b>03 Fold-away sections</b></td><td>One page, one open section at a time</td><td>Short page without new pages</td></tr>
<tr><td><b>04 Branch first</b></td><td>Accra / Kumasi / delivery cards at the top</td><td>Most orders being collected</td></tr>
<tr><td><b>05 Mobile money first</b></td><td>MoMo number and network up top</td><td>Most orders paid by MoMo</td></tr>
<tr><td><b>06 Night summary split</b></td><td>Night-blue order panel beside a white form</td><td>A distinctive, 'secure payment' feel</td></tr>
</tbody></table></div>
<p class="next">Use the picker at the top or the arrow keys. Everything works: pickup or delivery, regions and fees, payment choice, the network from your number, steps, folding sections and Place order. Cart: ${LINES.map((l) => `${l.name} (${l.label})`).join(" and ")}, ${ghs(SUB)}, so delivery in Accra shows the 'free over ${ghs(DLV.freeThreshold)}' nudge.</p>
</article>`;

/* ---------- assets ---------- */
const S = path.join(root, "design/shop-concepts/img");
for (const f of ["desk-header.jpg", "desk-footer.jpg", "phone-header.jpg", "phone-footer.jpg"]) copyFileSync(path.join(S, f), path.join(here, "img", f));
for (const f of used) copyFileSync(path.join(root, "public/images/products", f), path.join(here, "img", f));
for (const f of ["mtn-momo.webp", "telecel-cash.webp", "at-money.webp"]) copyFileSync(path.join(root, "public/images/payments", f), path.join(here, "img", f));

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  return `<img class="ctx" src="img/${k}-header.jpg" alt="Live site header">${d.body()}<div class="ftc ftc-${k}"><img class="ctx" src="img/${k}-footer.jpg" alt="Live site footer"></div><div class="ov" hidden></div>`;
};
const PAGES = [{ id: "research", name: "Research" }, ...D];

/* Shared look (picker, briefs, frames, research document): from the approved shop-concepts page. */
const shopSrc = readFileSync(path.join(root, "design/shop-concepts/build.mjs"), "utf8");
const baseCss = shopSrc.slice(shopSrc.indexOf("const css = `") + 13, shopSrc.indexOf("/* ===== shop page pieces"));
const css = `${baseCss}
/* ===== checkout pieces (inside .frame) ===== */
.frame .ctx{display:block;width:100%;height:auto}
.frame .ftc{overflow:hidden}.frame .ftc-desk img{margin-top:-21.32%}.frame .ftc-phone img{margin-top:-96.67%}
.frame a{color:inherit;text-decoration:none}.frame p,.frame h1,.frame h2,.frame dl,.frame dd,.frame dt{margin:0}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame ul,.frame ol{list-style:none;margin:0;padding:0}
.frame{position:relative}
.co{--ocean:#0e7fc0;--cyan:#07bff5;--ink:#0d1324;--navy:#04192c;--mute:#5f6880;--line:#e3e7ee;--soft:#f4f7fb;--ok:#0f7b53;position:relative;padding:0 0 48px;background:#fff;color:var(--ink);font-size:15px}
.co button{font:inherit;color:inherit;cursor:pointer}.co small{font-size:12.5px;color:var(--mute)}.co em{font-style:normal;color:var(--mute);font-weight:400}
.co .cr{max-width:1400px;margin:0 auto;padding:16px 36px 8px;display:flex;gap:6px;align-items:center;font-size:13.5px;color:var(--mute)}.co .cr span{color:var(--ink);font-weight:600}.co .cr a{display:inline-flex;gap:5px;align-items:center}
.co .lay{max-width:1240px;margin:0 auto;padding:22px 36px 0;display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:40px;align-items:start}
.co .pt{font-size:30px;font-weight:800;letter-spacing:-.02em}.co .sub{margin:4px 0 6px;color:var(--mute);font-size:14px;display:flex;gap:6px;align-items:center}
.co .main{display:grid;gap:26px}
.co .blk{display:grid;gap:14px}.co .blk>h2{display:flex;align-items:center;gap:10px;font-size:19px;font-weight:800}
.co .blk>h2>i{width:28px;height:28px;border-radius:50%;background:var(--ink);color:#fff;font-style:normal;font-size:14px;display:grid;place-items:center}
.co .row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.co .f{display:grid;gap:6px;font-size:13.5px;font-weight:700;color:#3a4258}
.co .f input,.co .f select,.co .f textarea,.co .more textarea,.co .cprow input{width:100%;font:inherit;font-weight:500;font-size:16px;color:var(--ink);border:1.5px solid #d5dbe5;border-radius:12px;padding:12px 14px;background:#fff;outline:none}
.co .f input:focus,.co .f select:focus,.co textarea:focus{border-color:var(--ocean);box-shadow:0 0 0 3px #0e7fc022}
.co .f input.big{font-size:22px;font-weight:700;letter-spacing:.02em;padding:14px 16px}
.co .opts{display:grid;gap:10px}
.co .opt{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center;text-align:left;border:1.5px solid #d5dbe5;border-radius:14px;padding:14px 16px;background:#fff;color:var(--ocean)}
.co .opt span{display:grid;gap:2px;color:var(--ink)}.co .opt b{font-size:15px}.co .opt>i{font-style:normal;font-weight:800;color:var(--ink);font-size:14px}
.co .opt[aria-pressed=true]{border-color:var(--ocean);box-shadow:inset 0 0 0 1px var(--ocean);background:#f1f9fe}
.co .opts3{grid-template-columns:repeat(3,minmax(0,1fr))}.co .opt.big{grid-template-columns:1fr;align-content:start;gap:8px;padding:18px}.co .opt.big>i{color:var(--ok)}
.co .nets{display:inline-flex;gap:4px}.co .nets img{width:30px;height:30px;border-radius:7px;object-fit:cover}
.co .note{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;color:#3a4258;background:var(--soft);border-radius:12px;padding:11px 13px}.co .note .ic{margin-top:2px;color:var(--ocean)}
.co .nudge{font-size:13.5px;font-weight:600;color:var(--ok)}.co .nudge:empty{display:none}
.co .momo{display:grid;gap:12px}
.co .netpick{display:flex;flex-wrap:wrap;gap:8px}.co .netpick button{display:flex;align-items:center;gap:8px;border:1.5px solid #d5dbe5;border-radius:12px;padding:7px 12px 7px 7px;background:#fff;font-weight:700;font-size:13.5px}
.co .netpick img{width:26px;height:26px;border-radius:6px}.co .netpick button[aria-pressed=true]{border-color:var(--ocean);box-shadow:inset 0 0 0 1px var(--ocean);background:#f1f9fe}
.co .more{border:1.5px dashed #d5dbe5;border-radius:12px;padding:12px 14px}.co .more summary{cursor:pointer;font-weight:700;font-size:14px}.co .more[open] summary{margin-bottom:10px}
.co .cprow{display:flex;gap:8px}.co .cprow button{border:0;border-radius:12px;padding:0 18px;background:var(--ink);color:#fff;font-weight:700}
.co .place{display:flex;justify-content:center;align-items:center;gap:6px;width:100%;border:0;border-radius:14px;padding:16px;background:var(--ocean);color:#fff;font-weight:800;font-size:17px}.co .place:hover{background:#0b6aa1}
.co .ponly{display:none}
.co .sum{position:sticky;top:12px;display:grid;gap:16px;border:1px solid var(--line);border-radius:20px;padding:22px;background:#fff}.co .sum h2{font-size:18px;font-weight:800}
.co .items{display:grid;gap:12px}.co .items li{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:center}
.co .items .th{position:relative;width:64px;height:64px;border-radius:12px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}.co .items .th img{width:100%;height:100%;object-fit:contain;padding:6px}
.co .items .th i{position:absolute;right:-6px;top:-6px;min-width:20px;height:20px;border-radius:10px;background:var(--mute);color:#fff;font-size:11px;font-style:normal;font-weight:700;display:grid;place-items:center}
.co .items b{display:block;font-size:14px}.co .items em{font-weight:700;color:var(--ink)}
.co .tot{display:grid;gap:8px;border-top:1px solid var(--line);padding-top:14px;font-size:14.5px}.co .tot div{display:flex;justify-content:space-between}.co .tot dt{color:#3a4258}.co .tot dd{font-weight:700}
.co .grand{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:14px}.co .grand span{font-weight:700}.co .grand b{font-size:26px;font-weight:900}
.co .trust{display:grid;gap:8px;font-size:13px;color:#3a4258}.co .trust li{display:flex;gap:8px;align-items:center}.co .trust .ic{color:var(--ok)}
.co .msum,.co .mbar{display:none}
/* today */
.co [hidden]{display:none!important}
.co .opt .nets{display:inline-flex;gap:3px}.co .opt .nets img{width:24px;height:24px;border-radius:6px}
.co.today{background:#f7f8fc}.co.today .lay{max-width:1400px;grid-template-columns:minmax(0,1fr) 424px;gap:24px}.co.today .main{gap:24px}
.co.today .card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:0 0 22px;gap:18px}.co.today .card>h2{font-size:18px;padding:16px 24px;border-bottom:1px solid var(--line)}
.co.today .card>*:not(h2){margin-inline:24px}.co.today .sum{border-radius:12px;position:static}
.co.today .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.co.today .tiles.four{grid-template-columns:repeat(4,minmax(0,1fr))}
.co.today .tiles .opt{grid-template-columns:1fr;justify-items:center;text-align:center;padding:18px 10px;border-radius:8px}.co.today .tiles .opt b{font-weight:500;font-size:14px}
.co.today .mm{font:900 12px/1 sans-serif;background:#ffcc00;color:#000;border-radius:6px;padding:8px 6px}
.co.today .place.old{border-radius:4px;background:#ffcc00;color:#000;justify-content:center}
/* steps */
.co .prog{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;counter-reset:s}.co .prog li{display:grid;gap:8px;font-size:13.5px;font-weight:700;color:var(--mute);padding-top:10px;border-top:4px solid var(--line)}
.co .prog li i{display:none}.co .prog li.on,.co .prog li.did{color:var(--ink);border-top-color:var(--ocean)}
.co .stp{display:grid;gap:14px}.co .stp>h2{font-size:21px;font-weight:800}
.co .cont{display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:14px;padding:14px;background:var(--ink);color:#fff;font-weight:800}
.co .done1{display:flex;justify-content:space-between;align-items:center;gap:10px;border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:14px;background:var(--soft)}.co .done1 .ic{color:var(--ok)}.co .done1 button{border:0;background:none;color:var(--ocean);font-weight:700}
/* accordion */
.co .ac{border:1.5px solid var(--line);border-radius:16px;overflow:hidden}.co .ach{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;border:0;background:#fff;padding:16px 18px;text-align:left}
.co .ach i{width:28px;height:28px;border-radius:50%;background:var(--line);font-style:normal;font-weight:800;font-size:14px;display:grid;place-items:center}.co .ach b{font-size:17px}
.co .ach span{color:var(--mute);font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.co .ach em{color:var(--ocean);font-weight:700;font-size:13.5px;visibility:hidden}
.co .ac.did .ach i{background:var(--ok);color:#fff}.co .ac.did:not(.open) .ach em{visibility:visible}.co .ac.open{border-color:var(--ocean)}.co .ac.open .ach i{background:var(--ink);color:#fff}
.co .acb{display:none;gap:14px;padding:0 18px 18px}.co .ac.open .acb{display:grid}
/* branch */
.co .dbox{display:grid;gap:14px}
/* momo first */
.co .hero1{border-radius:18px;padding:20px;background:linear-gradient(160deg,#fff8d6,#fff);border:1.5px solid #f2dc72}.co .hero1>h2{font-size:20px}
.co .other summary{color:var(--ink)}.co .other[open]{display:grid;gap:12px}
/* split */
.co.split{padding:0}.co .sp{display:grid;grid-template-columns:minmax(0,46%) minmax(0,1fr);min-height:900px}
.co .night{background:var(--navy);color:#fff;padding:40px max(40px,calc((100% - 520px)))  40px 56px;display:grid;align-content:start;gap:18px;justify-items:stretch}
.co .night .back{display:inline-flex;gap:6px;align-items:center;color:#9fc4e2;font-size:14px;font-weight:600}.co .night .lbl{color:#9fc4e2;font-size:15px}
.co .night .big{font-size:52px;font-weight:900;letter-spacing:-.02em;line-height:1}
.co .night .items b,.co .night .items em,.co .night .tot dd,.co .night .grand b,.co .night .grand span{color:#fff}.co .night small,.co .night .tot dt{color:#9fc4e2}
.co .night .tot,.co .night .grand{border-color:#ffffff22}.co .night .trust{color:#cfe3f3}.co .night .trust .ic{color:#5fd4a0}
.co .split .form{padding:40px 56px;display:grid;gap:26px;align-content:start;max-width:720px}
/* overlay after Place order */
.frame .ov{position:absolute;inset:0;z-index:40;background:#04192ca6;display:grid;place-items:start center;padding-top:220px}
.frame .ov[hidden]{display:none}
.ovb{width:440px;max-width:calc(100% - 28px);background:#fff;color:#0d1324;border-radius:22px;padding:26px;display:grid;gap:12px;text-align:center;position:sticky;top:40px}
.ovb h3{margin:0;font-size:22px}.ovb p{margin:0;color:#3a4258;font-size:15px}.ovb .amt{font-size:34px;font-weight:900}
.ovb .ring{width:64px;height:64px;margin:0 auto;border-radius:50%;border:6px solid #e3e7ee;border-top-color:#0e7fc0;animation:spin 1s linear infinite}
.ovb .okk{width:64px;height:64px;margin:0 auto;border-radius:50%;background:#e9f8ef;color:#0f7b53;display:grid;place-items:center}
.ovb .tm{font-variant-numeric:tabular-nums;font-weight:700}.ovb .row2b{display:flex;gap:8px;justify-content:center}.ovb .row2b button{border:1.5px solid #d5dbe5;background:#fff;border-radius:12px;padding:10px 14px;font:inherit;font-weight:700;cursor:pointer}
.ovb .row2b button.pri{border-color:#0e7fc0;background:#0e7fc0;color:#fff}
@keyframes spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.ovb .ring{animation:none}}
/* phone */
@container (max-width:700px){
  .co .cr{padding:12px 16px 4px}.co .lay{grid-template-columns:1fr;padding:12px 16px 0;gap:20px}.co .pt{font-size:24px}
  .co .row{grid-template-columns:1fr}.co .opts3{grid-template-columns:1fr}.co .opt.big{grid-template-columns:auto minmax(0,1fr) auto;padding:14px}
  .co .sum{display:none}.co.today .sum{display:grid;position:static}
  .co .ponly{display:block}.co .mbar .place{width:auto;padding:13px 22px;font-size:15px}
  .co .msum{display:block;background:var(--soft);border-bottom:1px solid var(--line);padding:12px 16px}.co .msum summary{display:flex;justify-content:space-between;align-items:center;cursor:pointer;color:var(--ocean);font-weight:700;font-size:14px;list-style:none}
  .co .msum summary span{display:flex;gap:6px;align-items:center}.co .msum summary b{color:var(--ink);font-size:17px}.co .msum[open]{display:grid;gap:12px}.co .msum .items{margin-top:12px}
  .co .mbar{display:flex;position:sticky;bottom:0;z-index:5;justify-content:space-between;align-items:center;gap:10px;margin-top:24px;padding:12px 16px;background:#fff;border-top:1px solid var(--line);box-shadow:0 -10px 24px -18px #04192c80}
  .co .mbar span{display:grid}.co .mbar b{font-size:20px;font-weight:900}
  .co .mbar~*{}.co .ponly .place{display:none}
  .co.today .tiles.four{grid-template-columns:1fr 1fr}.co.today .lay{padding-inline:12px}.co.today .card>*:not(h2){margin-inline:16px}
  .co .sp{grid-template-columns:1fr;min-height:0}.co .night{padding:18px 16px;gap:10px}.co .night .big{font-size:36px}.co .night .items,.co .night .tot,.co .night .trust{display:none}.co .night .grand{display:none}.co .split .form{padding:20px 16px}
  .co .ach{grid-template-columns:auto minmax(0,1fr) auto}.co .ach span{grid-column:2;grid-row:2}.co .ach em{grid-row:1/3;grid-column:3}
  .frame .ov{padding-top:120px}
}
`;

const pickLabel = (p, i) => (p.id === "research" ? `<a href="#research" data-id="research"><b>★</b>Brief</a>` : `<a href="#${p.id}" data-id="${p.id}"><b>${p.baseline ? "00" : String(i).padStart(2, "0")}</b>${p.name}</a>`);
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure checkout page options</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>${css}</style>
</head>
<body>
<nav class="pick" aria-label="Choose a page"><div class="in"><strong>techassure <span>· checkout</span></strong>${PAGES.map((p, i) => pickLabel(p, i - 1)).join("")}</div></nav>
<section class="design" data-for="research" aria-label="Research">${research}</section>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="${d.name}" hidden>
  <div class="brief"><div class="no">${String(i).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide, between the live header and footer. Try the options, then Place order.</p>
  <div class="stagebox"><div class="fit"><div class="frame">${view(d, false)}</div></div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone, 390px: scroll inside the phone</p><div class="phone"><div class="frame">${view(d, true)}</div></div></div>
  <div class="notes"><h2>Notes</h2><ul>${d.notes.map((n) => `<li>${n}</li>`).join("")}<li><b>Live data:</b> your real cart items, prices, delivery fees (${ghs(DLV.fees["Greater Accra"])} Accra, ${ghs(DLV.fees.default)} elsewhere, free in Accra over ${ghs(DLV.freeThreshold)}) and branches.</li></ul></div></div>
</section>`).join("\n")}
<script>
{
  const ids = ${JSON.stringify(PAGES.map((p) => p.id))};
  const SUB = ${SUB}, DLV = ${JSON.stringify(DLV)}, REGIONS = ${JSON.stringify(REGIONS)}, BRANCHES = ${JSON.stringify(BRANCHES)};
  const NETS = ${JSON.stringify(NETS)};
  const PREFIX = { mtn: ["024", "054", "055", "059", "025", "053"], telecel: ["020", "050"], at: ["026", "027", "056", "057"] };
  const money = (n) => "GH₵" + Math.round(n).toLocaleString("en-GH");
  const fit = () => document.querySelectorAll(".design:not([hidden]) .fit").forEach((f) => f.style.setProperty("--z", f.clientWidth / 1440));
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    fit();
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { const s = f.querySelector(".co"); f.scrollTop = s ? s.offsetTop : 0; });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };

  /* checkout state lives on each .co: data-ful, data-pay, data-net */
  const st = (co) => ({ ful: co.dataset.ful || "pickup-accra", pay: co.dataset.pay || (co.classList.contains("momo1") ? "momo" : co.querySelector("[data-pay][aria-pressed=true]")?.dataset.pay || "momo") });
  const fee = (co) => {
    const { ful } = st(co);
    if (ful !== "delivery") return 0;
    const r = co.querySelector(".js-region")?.value || "Greater Accra";
    if (r === "Greater Accra" && SUB >= DLV.freeThreshold) return 0;
    return DLV.fees[r] ?? DLV.fees.default;
  };
  const render = (co) => {
    const { ful, pay } = st(co);
    co.querySelectorAll("[data-when]").forEach((el) => {
      const [k, v] = el.dataset.when.split(":");
      el.hidden = !(k === "ful" ? (v === "pickup" ? ful.startsWith("pickup") : ful === v) : pay === v);
    });
    const f = fee(co), r = co.querySelector(".js-region")?.value || "Greater Accra";
    co.querySelectorAll(".js-dlabel").forEach((x) => (x.textContent = ful === "delivery" ? "Delivery (" + r + ")" : "Pickup (" + (ful === "pickup-kumasi" ? "Kumasi" : "Accra") + ")"));
    co.querySelectorAll(".js-dline").forEach((x) => (x.textContent = f ? money(f) : "Free"));
    co.querySelectorAll(".js-total").forEach((x) => (x.textContent = money(SUB + f)));
    co.querySelectorAll(".js-dfee").forEach((x) => (x.textContent = money(DLV.fees[r] ?? DLV.fees.default)));
    co.querySelectorAll(".js-free").forEach((x) => (x.textContent = ful === "delivery" && r === "Greater Accra" && SUB < DLV.freeThreshold ? "Add " + money(DLV.freeThreshold - SUB) + " more for free delivery in Greater Accra." : ""));
    const how = ful === "delivery" ? "Delivery to " + (co.querySelector(".js-city")?.value || "") + ", " + r : "Collect in " + (ful === "pickup-kumasi" ? "Kumasi" : "Accra") + " (free)";
    co.querySelectorAll(".js-how,.js-sum2").forEach((x) => (x.textContent = how));
    const p = co.querySelector("[data-pay][aria-pressed=true] b"); co.querySelectorAll(".js-sum3").forEach((x) => (x.textContent = p ? p.textContent : ""));
  };
  const who = (co) => { const n = co.querySelector("input[name=name]")?.value || "Ama Mensah"; const ph = co.querySelector("input[name=phone]")?.value || "024 123 4567"; return n + " · " + ph; };
  const press = (btn, attr) => btn.parentElement.querySelectorAll("[" + attr + "]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  const netFor = (num) => { const d = num.replace(/\\D/g, "").replace(/^233/, "0"); const p3 = d.slice(0, 3); return Object.keys(PREFIX).find((k) => PREFIX[k].includes(p3)); };

  document.querySelectorAll(".co").forEach(render);

  document.addEventListener("input", (e) => {
    const co = e.target.closest(".co"); if (!co) return;
    if (e.target.matches(".js-phone")) {
      const net = netFor(e.target.value); const num = e.target.value.trim();
      co.querySelectorAll(".js-num").forEach((x) => (x.textContent = num || "your phone"));
      if (net) { co.querySelectorAll("[data-net]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.net === net))); co.querySelectorAll(".js-netnote").forEach((x) => (x.innerHTML = "✓ <b>" + NETS.find((n) => n.id === net).name + "</b> number. You'll get a prompt on " + num + " to approve with your PIN.")); }
    }
    co.querySelectorAll(".js-who").forEach((x) => (x.textContent = who(co)));
  });
  document.addEventListener("change", (e) => {
    const co = e.target.closest(".co"); if (!co) return;
    if (e.target.matches(".js-region")) { const c = co.querySelector(".js-city"); if (c) c.innerHTML = (REGIONS[e.target.value] || []).map((x) => "<option>" + x + "</option>").join(""); }
    render(co);
  });

  let timer;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    if (e.target.closest(".frame a")) e.preventDefault();
    const frame = e.target.closest(".frame"); if (!frame) return;
    const ov = frame.querySelector(".ov");
    if (e.target.closest("[data-ovclose]")) { ov.hidden = true; clearInterval(timer); return; }
    const co = e.target.closest(".co"); if (!co) return;
    const fb = e.target.closest("[data-ful]"); if (fb) { press(fb, "data-ful"); co.dataset.ful = fb.dataset.ful; render(co); }
    const pb = e.target.closest("[data-pay]"); if (pb) { press(pb, "data-pay"); co.dataset.pay = pb.dataset.pay; render(co); }
    const nb = e.target.closest("[data-net]"); if (nb) press(nb, "data-net");
    const g = e.target.closest("[data-goto]");
    if (g) {
      const n = Number(g.dataset.goto);
      co.querySelectorAll(".stp").forEach((s) => (s.hidden = Number(s.dataset.stp) !== n));
      co.querySelectorAll("[data-done]").forEach((d) => (d.hidden = Number(d.dataset.done) >= n));
      co.querySelectorAll("[data-pstep]").forEach((li) => { const k = Number(li.dataset.pstep); li.classList.toggle("on", k === n); li.classList.toggle("did", k < n); });
      co.querySelectorAll(".js-who").forEach((x) => (x.textContent = who(co))); render(co);
    }
    const nx = e.target.closest("[data-next]");
    const op = e.target.closest("[data-open]");
    if (nx || op) {
      const n = Number((nx || op).dataset.next || (nx || op).dataset.open);
      co.querySelectorAll(".ac").forEach((a) => { const k = Number(a.dataset.ac); a.classList.toggle("open", k === n); if (nx && k < n) a.classList.add("did"); });
      co.querySelectorAll(".js-sum1").forEach((x) => (x.textContent = co.querySelector('.ac[data-ac="1"]').classList.contains("did") ? who(co) : ""));
      render(co);
    }
    if (e.target.closest("[data-place]")) {
      const { pay } = st(co); const total = money(SUB + fee(co));
      const num = co.querySelector(".js-momo")?.value || co.querySelector("input[name=phone]")?.value || "024 123 4567";
      const sel = co.querySelector(".js-netsel"); const net = sel ? NETS[sel.selectedIndex] : NETS.find((n) => n.id === (co.querySelector("[data-net][aria-pressed=true]")?.dataset.net || "mtn"));
      const done = (title, text) => '<div class="ovb"><span class="okk">✓</span><h3>' + title + "</h3><p>" + text + '</p><p><b>Order TA-10482</b></p><div class="row2b"><button type="button" class="pri" data-ovclose>Done</button></div></div>';
      if (pay === "momo") {
        let left = 60;
        ov.innerHTML = '<div class="ovb"><span class="ring" aria-hidden="true"></span><h3>Check your phone</h3><p>Approve the payment with your ' + net.name + " PIN on <b>" + num + '</b></p><p class="amt">' + total + '</p><p>Prompt expires in <span class="tm">1:00</span></p><div class="row2b"><button type="button" data-ovclose>Change number</button><button type="button" data-resend>Resend prompt</button></div><div class="row2b"><button type="button" class="pri" data-paid>Simulate: I approved it</button></div></div>';
        clearInterval(timer); timer = setInterval(() => { left = Math.max(0, left - 1); const t = ov.querySelector(".tm"); if (t) t.textContent = "0:" + String(left).padStart(2, "0"); if (!left) clearInterval(timer); }, 1000);
        ov.onclick = (ev) => {
          if (ev.target.closest("[data-resend]")) { left = 60; }
          if (ev.target.closest("[data-paid]")) { clearInterval(timer); ov.innerHTML = done("Paid. Thank you!", total + " received from " + num + ". We'll text you when it's ready."); }
        };
      } else {
        ov.innerHTML = pay === "card" ? '<div class="ovb"><span class="ring" aria-hidden="true"></span><h3>Opening secure card page…</h3><p>You\\'d now pay ' + total + ' on our payment partner\\'s page.</p><div class="row2b"><button type="button" data-ovclose>Close</button></div></div>'
          : pay === "bank" ? done("Order placed", "We've texted our bank details to " + num + ". Your order is confirmed once " + total + " lands.")
          : done("Order placed", "Pay " + total + " when you collect or when it arrives. We'll call " + num + " when it's ready.");
      }
      ov.hidden = false;
      const frameEl = frame; if (frameEl.closest(".phone")) frameEl.scrollTop = Math.max(0, co.offsetTop);
    }
  });
  document.addEventListener("keydown", (e) => { if (e.target.closest("input,textarea,select")) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  window.addEventListener("resize", fit);
  show(location.hash.slice(1), false);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: ${D.length} layouts (incl. today), ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, ${used.size} product photos`);
