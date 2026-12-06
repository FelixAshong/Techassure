// Builds index.html: the shop page research write-up, a baseline of today's /shop, and 10 shop page
// layouts. Each layout sits between real screenshots of the live header and footer, at a true 1440px
// desktop (scaled to fit) and a 390px phone. Products, prices, counts and facets come from the mock DB.
// Run: node design/shop-concepts/build.mjs
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ic } from "../homepage-concepts/ui.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "../..");
const db = JSON.parse(readFileSync(path.join(root, ".data/db.json"), "utf8"));
mkdirSync(path.join(here, "img"), { recursive: true });
const ghs = (n) => `GH₵${n.toLocaleString("en-GH")}`;
const COND = { new: "Brand New", "uk-used": "UK Used", "open-box": "Open Box", refurbished: "Refurbished" };
const CATS = [["phones", "Smartphones"], ["laptops", "Laptops & Computers"], ["tablets", "iPads & Tablets"], ["audio", "Sounds"], ["wearables", "Smartwatches"], ["accessories", "Accessories"], ["gaming", "Gaming"], ["televisions", "Televisions"], ["air-conditioners", "Air Conditioners"]];
const CAT_IC = { phones: "phone", laptops: "laptop", tablets: "tablet", audio: "headphones", wearables: "watch", accessories: "plug", gaming: "gamepad", televisions: "grid", "air-conditioners": "zap" };

const stock = (p) => p.variants.reduce((n, v) => n + v.stock, 0);
const minPrice = (p) => Math.min(...p.variants.map((v) => v.price));
const all = db.products.filter((p) => p.status === "active");
const live = all.filter((p) => stock(p) > 0);
const sold = new Map();
for (const o of db.orders) if (o.status !== "cancelled") for (const l of o.lines) sold.set(l.productId, (sold.get(l.productId) ?? 0) + l.quantity);
const used = new Set();
const card = (p) => {
  const vs = p.variants.filter((v) => v.stock > 0);
  const v = [...(vs.length ? vs : p.variants)].sort((a, b) => a.price - b.price)[0];
  const file = (p.cardImage ?? p.images[0]).split("/").pop();
  used.add(file);
  return {
    name: p.name, brand: p.brand, cat: p.category, cond: COND[p.condition], isUsed: p.condition === "uk-used", price: v.price, was: v.compareAtPrice,
    save: v.compareAtPrice ? v.compareAtPrice - v.price : 0, off: v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0,
    img: `img/${file}`, sold: sold.get(p.id) ?? 0, stock: stock(p), spec: v.label, specs: Object.entries(p.specs ?? {}).slice(0, 3), colors: p.colors ?? [],
    sizes: [...new Set(vs.map((x) => x.label))].slice(0, 3), warranty: p.warrantyMonths,
  };
};
// "Featured" order, as the live shop sorts it: featured first, then newest.
const featured = [...all].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.createdAt.localeCompare(a.createdAt));
const mixed = []; // one of each category first so the grid shows the range, then the rest
for (const [slug] of CATS) { const p = featured.find((x) => x.category === slug && stock(x) > 0); if (p) mixed.push(p); }
for (const p of featured) if (!mixed.includes(p) && stock(p) > 0) mixed.push(p);
const ITEMS = mixed.slice(0, 20).map(card);
const DEALS = live.filter((p) => p.variants.some((v) => v.compareAtPrice)).map(card).sort((a, b) => b.off - a.off);
const USED = live.filter((p) => p.condition === "uk-used").map(card);
const TOTAL = all.length;
const catImg = (slug) => { const p = featured.find((x) => x.category === slug); const f = (p.cardImage ?? p.images[0]).split("/").pop(); used.add(f); return `img/${f}`; };
const APPLE_MID = live.filter((p) => p.brand === "Apple" && minPrice(p) >= 10000 && minPrice(p) < 20000).map(card);

/* Facets with real counts */
const count = (f) => all.filter(f).length;
const F = {
  cats: CATS.map(([slug, name]) => ({ slug, name, n: count((p) => p.category === slug), img: catImg(slug) })),
  cond: Object.entries(COND).map(([k, name]) => ({ name, n: count((p) => p.condition === k) })).filter((x) => x.n),
  brands: Object.entries(all.reduce((m, p) => ((m[p.brand] = (m[p.brand] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n })),
  price: [["Under GH₵1,000", 0, 1000], ["GH₵1,000 – 5,000", 1000, 5000], ["GH₵5,000 – 10,000", 5000, 10000], ["GH₵10,000 – 20,000", 10000, 20000], ["GH₵20,000 and up", 20000, 1e9]].map(([name, lo, hi]) => ({ name, n: count((p) => minPrice(p) >= lo && minPrice(p) < hi) })),
  sale: count((p) => p.variants.some((v) => v.compareAtPrice)),
  inStock: live.length,
};
const LOGOS = { Apple: "apple-2026.png", Samsung: "samsung-2026.png", HP: "hp-2026.png", Dell: "dell-2026.png", Lenovo: "lenovo.png", Sony: "sony.png", JBL: "jbl-orange.png", LG: "lg-2026.png", Bose: "bose.png", PlayStation: "playstation-2026.png", Xbox: "xbox-2026.png", Tecno: "tecno.png", Belkin: "belkin.png", Canon: "canon.png" };

/* ---------- shared pieces ---------- */
const warrantyBadge = (c) => (c.warranty === 12 ? `<img class="wb" src="img/warranty-1-year.png" alt="1 year warranty">` : "");
const heart = `<button type="button" class="fav" aria-label="Save">${ic("heart", 16, 2)}</button>`;
// The live home tile (design 07 flyer card), reused on the shop page so the site matches.
const tile = (c) => `<article class="t"><span class="tag${c.off ? " d" : ""}">${c.off ? "Mega sales" : c.isUsed ? "UK used" : "New"}</span>${heart}<div class="ph"><img src="${c.img}" alt="">${warrantyBadge(c)}</div><h3>${c.name}</h3><p class="fp"><small>${c.spec}</small>${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b></p><button class="add">${ic("cart", 15)} Add to bag</button></article>`;
const tileDeal = (c) => `<article class="t"><span class="tag d">-${c.off}%</span>${heart}<div class="ph"><img src="${c.img}" alt="">${warrantyBadge(c)}</div><h3>${c.name}</h3><p class="fp"><s>${ghs(c.was)}</s><b>${ghs(c.price)}</b></p><p class="save">You save ${ghs(c.save)}</p>${c.sold ? `<div class="bar"><i style="width:${Math.min(92, 30 + c.sold * 9)}%"></i></div><p class="sold">${c.sold} sold</p>` : ""}<button class="add">${ic("cart", 15)} Add to bag</button></article>`;
const grid = (items, cls = "") => `<div class="g ${cls}">${items.map(tile).join("")}</div>`;
const box = (label, n, on = false, f = "", v = label) => `<label class="ck"><input type="checkbox" data-f="${f}" data-v="${v}"${on ? " checked" : ""}><span>${label}</span><em>${n}</em></label>`;
const group = (title, body, open = true) => `<details class="fg"${open ? " open" : ""}><summary>${title}${ic("down", 16)}</summary><div class="fb">${body}</div></details>`;
const facets = ({ cats = true, brandSearch = true, extra = "" } = {}) => [
  cats ? group("Category", F.cats.map((c) => box(c.name, c.n, false, "cat")).join("")) : "",
  group("Condition", F.cond.map((c) => box(c.name, c.n, false, "cond")).join("") + box("On sale", F.sale, false, "sale")),
  group("Price (GH₵)", `<div class="mm"><input placeholder="Min" inputmode="numeric"><span>–</span><input placeholder="Max" inputmode="numeric"><button>Go</button></div>${F.price.map((p, i) => box(p.name, p.n, false, "price", i)).join("")}`),
  group("Brand", `${brandSearch ? `<div class="bs">${ic("search", 15)}<input placeholder="Search brands"></div>` : ""}${F.brands.slice(0, 8).map((b) => box(b.name, b.n, false, "brand")).join("")}<button class="more-l">+ ${F.brands.length - 8} more</button>`),
  group("Availability", box("In stock", F.inStock, true, "stock") + box("Include sold out", TOTAL - F.inStock, false, "soldout")),
  extra,
].join("");
const side = (o) => `<aside class="sd"><p class="sdh">Filters</p>${facets(o)}</aside>`;
const crumb = (last = "All products") => `<nav class="cr"><a href="#">${ic("home", 14)} Home</a>${ic("right", 14)}<span>${last}</span></nav>`;
const h1 = (title = "All products", n = TOTAL, sub = "") => `<div class="h1r"><h1>${title}</h1><span class="cnt">${n} items</span>${sub}</div>`;
const applied = (list = ["In stock"]) => `<div class="ap">${list.map((x) => `<button class="pill">${x} ${ic("x", 12, 2.4)}</button>`).join("")}<button class="clr">Clear all</button></div>`;
const sortSel = `<label class="so">Sort by <select><option>Featured</option><option>Newest</option><option>Price: low to high</option><option>Price: high to low</option><option>Biggest saving</option></select></label>`;
const viewT = (list = false) => `<span class="vt"><button aria-pressed="${!list}" aria-label="Grid">${ic("grid", 16)}</button><button aria-pressed="${list}" aria-label="List">${ic("menu", 16)}</button></span>`;
const toolbar = (left = "", list = false) => `<div class="tb">${left}<span class="sp"></span>${sortSel}${viewT(list)}</div>`;
const loadMore = (shown, total = TOTAL) => `<div class="lm"><p>Showing <b>${shown}</b> of ${total} items</p><div class="pb"><i style="width:${Math.round((shown / total) * 100)}%"></i></div><button class="btn-o">Load ${Math.min(16, total - shown)} more</button></div>`;
// Phone: sticky Sort | Filter bar and a bottom sheet with the same filters.
const mbar = (n = TOTAL) => `<div class="mb"><button data-sheet>${ic("menu", 16)} Filter <span class="dot">1</span></button><button>${ic("down", 16)} Sort: Featured</button></div>`;
const sheet = (o) => `<div class="sh" role="dialog" aria-modal="true" aria-label="Filters"><div class="shc"><div class="shh"><i class="grab" aria-hidden="true"></i><b>Filters</b><button data-close aria-label="Close">${ic("x", 18)}</button></div><div class="shb">${facets(o)}</div><div class="shf"><button class="btn-o" data-clear>Clear all</button><button class="btn" data-apply>Show ${F.inStock} results</button></div></div></div>`;
// The sheet sits over the phone screen (or the desktop frame, as a side drawer), outside the scrolling page.
const sheetLayer = `<div class="frame sl"><div class="shop">${sheet()}</div></div>`;
// Per product: category, condition, brand, lowest price, on sale, in stock. Lets the sheet count matches.
const PD = all.map((p) => [CATS.find(([c]) => c === p.category)[1], COND[p.condition], p.brand, minPrice(p), p.variants.some((v) => v.compareAtPrice) ? 1 : 0, stock(p) > 0 ? 1 : 0]);
const PR = F.price.map((_, i) => [[0, 1000], [1000, 5000], [5000, 10000], [10000, 20000], [20000, 1e9]][i]);
const help = `<div class="help"><span class="hi">${ic("chat", 22)}</span><div><b>Not sure which one?</b><p>Chat with us on WhatsApp. Mon – Sat, 9am – 7pm.</p></div><button class="wa">${ic("chat", 15)} 057 227 3425</button></div>`;
const swapTile = `<article class="promo">${ic("swap", 30, 1.6)}<b>Swap your old phone</b><p>Trade in towards any phone here. Get a price in 1 minute.</p><button class="btn-w">Get my swap value</button></article>`;

/* ---------- the designs ---------- */
const D = [
  {
    id: "current", name: "Today's shop page", refs: "the live /shop at localhost:3000 (screenshots taken 5 Dec 2026)",
    why: "The page as it is now, shown first so you can compare. On a phone the filters fill the first 1,215px, so the first product only shows after about two screens of scrolling.",
    baseline: true,
  },
  {
    id: "classic", name: "Classic Sidebar", refs: "Jumia Ghana (phones), Best Buy (laptops): filters down the left with counts, a brand search box, sort on the right",
    why: "The layout most Ghanaian shoppers already know from Jumia. Every filter shows how many items it has, so nobody clicks into an empty result. On phones the filters move into a sheet behind one Filter button, so products show straight away.",
    body: () => `${crumb()}<div class="lay">${side()}<main class="mn">${h1()}${applied()}${toolbar()}${grid(ITEMS.slice(0, 16))}${loadMore(16)}</main></div>`,
  },
  {
    id: "bar", name: "Filter Bar on Top", refs: "Back Market (iPhone listing): trust strip, a row of filter buttons across the top, a promo tile inside the grid",
    why: "No sidebar, so the grid gets the full width (5 across). The filters people use most sit in one row of buttons; 'All filters' opens the full list. A swap tile inside the grid reminds people they can trade in.",
    body: () => `${crumb()}<div class="w1">${h1()}<ul class="trust">${[["shield", "Tested, with warranty"], ["truck", "Delivery across Ghana"], ["swap", "Swap & save"], ["store", "Accra & Kumasi branches"]].map(([i, t]) => `<li>${ic(i, 18)} ${t}</li>`).join("")}</ul><div class="fbar"><button class="fbtn all" data-sheet>${ic("menu", 16)} All filters</button>${["Category", "Condition", "Price", "Brand", "Storage"].map((x) => `<button class="fbtn">${x} ${ic("down", 14)}</button>`).join("")}<button class="fbtn on">In stock ${ic("x", 12, 2.4)}</button><span class="sp"></span>${sortSel}</div><div class="g g5">${ITEMS.slice(0, 7).map(tile).join("")}${swapTile}${ITEMS.slice(7, 14).map(tile).join("")}</div>${loadMore(14)}</div>`,
  },
  {
    id: "tiles", name: "Category Tiles + Sidebar", refs: "Best Buy ('Shop by' tiles above the grid) and Currys (quick filter chips)",
    why: "Category circles at the top let people jump to phones or laptops with one tap, like the home page. Quick chips (On sale, UK used, Under GH₵5,000) cover the most common filters without opening anything.",
    body: () => `${crumb()}<div class="w1">${h1()}<ul class="cc">${F.cats.map((c, i) => `<li${i === 0 ? ' class="on"' : ""}><span class="ci"><img src="${c.img}" alt=""></span><b>${c.name}</b><small>${c.n} items</small></li>`).join("")}</ul></div><div class="lay">${side({ cats: false })}<main class="mn"><div class="qc">${["On sale", "UK used", "Under GH₵5,000", "Apple", "Samsung", "1 year warranty"].map((x, i) => `<button class="chip${i === 0 ? " on" : ""}">${x}</button>`).join("")}</div>${toolbar(`<span class="muted">${TOTAL} items</span>`)}${grid(ITEMS.slice(0, 12))}${loadMore(12)}</main></div>`,
  },
  {
    id: "list", name: "List View with Details", mock: "'In stock · Accra & Kumasi' is an example label; stock isn't recorded per branch yet.", refs: "Currys (laptops, list view by default) and Back Market's phone list: specs, stock and trade-in on each row",
    why: "For laptops and phones people compare specs. Each row shows the key specs, storage options, branch stock and the swap saving, so customers decide without opening ten pages. A Grid button switches back to tiles.",
    body: () => `${crumb()}<div class="lay">${side()}<main class="mn">${h1()}${applied()}${toolbar("", true)}<div class="ls">${ITEMS.slice(0, 7).map((c) => `<article class="lr"><div class="ph">${c.off ? `<span class="tag d">-${c.off}%</span>` : ""}<img src="${c.img}" alt="">${warrantyBadge(c)}</div><div class="lx"><p class="mut">${c.cond} · ${c.brand}</p><h3>${c.name}</h3>${c.specs.length ? `<ul class="sp2">${c.specs.map(([k, v]) => `<li><b>${k}:</b> ${v}</li>`).join("")}</ul>` : ""}${c.sizes.length > 1 ? `<p class="szs">${c.sizes.map((s) => `<span>${s}</span>`).join("")}</p>` : ""}</div><div class="lp">${c.was ? `<s>${ghs(c.was)}</s>` : ""}<b>${ghs(c.price)}</b>${c.save ? `<p class="save">Save ${ghs(c.save)}</p>` : ""}<p class="st"><i></i>In stock · Accra &amp; Kumasi</p><p class="sw">${ic("swap", 14)} Swap your old device towards it</p><button class="btn">${ic("cart", 15)} Add to bag</button><button class="btn-o">${ic("chat", 15)} Ask on WhatsApp</button></div></article>`).join("")}</div>${loadMore(7)}</main></div>`,
  },
  {
    id: "condition", name: "New / UK Used Tabs", refs: "Back Market and Swappa: condition is the first choice, with a plain explanation of what 'used' means",
    why: "Many techassure buyers come for UK used. Three big tabs (All, Brand new, UK used) make that the first decision, and a short note explains the testing and warranty, which answers the question people DM about most.",
    body: () => `${crumb()}<div class="w1">${h1()}<div class="tabs3">${[["All products", TOTAL], ["Brand new", F.cond[0].n], ["UK used", F.cond[1]?.n ?? 0]].map(([t, n], i) => `<button aria-selected="${i === 2}"><b>${t}</b><small>${n} items</small></button>`).join("")}</div><div class="note">${ic("shield", 22)}<p><b>Every UK used device is tested in our shop.</b> 20-point check, battery health shown, 1 year warranty, and you can swap your old phone towards it.</p><a href="#">How we test ${ic("arrow", 14)}</a></div></div><div class="lay">${side({ cats: true })}<main class="mn">${toolbar(`<span class="muted">${USED.length} UK used items</span>`)}${grid(USED.slice(0, 12))}${loadMore(Math.min(12, USED.length), USED.length)}</main></div>`,
  },
  {
    id: "deals", name: "Deals First", mock: "the countdown is an example; it would count down to the end date you set for a deal.", refs: "Jumia Flash Sales: a deals rail with a countdown and a sold bar at the top of the listing",
    why: "Puts the price drops where everyone sees them before the full list. The countdown and 'sold' bars create urgency, as on Jumia. Below it is the normal sidebar and grid, with 'Biggest saving' as a sort.",
    body: () => `${crumb()}<div class="w1">${h1()}<section class="flash"><div class="flh"><b>${ic("zap", 20)} Flash deals</b><span class="cd">Ends in <i>05</i>:<i>42</i>:<i>18</i></span><a href="#">See all ${DEALS.length} deals ${ic("arrow", 14)}</a></div><div class="g g5">${DEALS.slice(0, 5).map(tileDeal).join("")}</div></section></div><div class="lay">${side()}<main class="mn">${toolbar(`<span class="muted">${TOTAL} items</span>`)}${grid(ITEMS.slice(0, 12))}${loadMore(12)}</main></div>`,
  },
  {
    id: "branch", name: "Collect at a Branch", mock: "your database has one stock number per product, not one per branch, so the Accra / Kumasi labels here are examples. This design needs stock recorded per branch.", refs: "Currys ('Check stock in your area', 'Hide out of stock') and Franko Trading's Accra/Kumasi delivery strip",
    why: "Shoppers choose their branch once and every card then says whether they can collect today or get it delivered. 'Hide out of stock' is on by default. This answers 'is it available?' before anyone has to call.",
    body: () => `${crumb()}<div class="w1">${h1()}<div class="br"><span>${ic("pin", 18)} Showing stock for</span><div class="seg"><button aria-pressed="true">Accra · UPSA</button><button aria-pressed="false">Kumasi</button></div><label class="tg"><input type="checkbox" checked><i></i> Hide out of stock</label><span class="sp"></span><span class="muted">${ic("truck", 16)} Free delivery in Accra over GH₵5,000</span></div></div><div class="lay">${side()}<main class="mn">${toolbar(`<span class="muted">${F.inStock} in stock</span>`)}<div class="g">${ITEMS.slice(0, 12).map((c, i) => tile(c).replace("</p><button", `</p><p class="av${i % 5 === 3 ? " k" : ""}"><i></i>${i % 5 === 3 ? "Kumasi only · deliver in 1–2 days" : "Collect today in Accra"}</p><button`)).join("")}</div>${loadMore(12)}</main></div>`,
  },
  {
    id: "brands", name: "Brand Logos + Price Chips", refs: "Jiji Ghana (brand logo row, price chips) and Franko Trading (related brands pills)",
    why: "Many people shop by brand first ('show me Samsung'). A row of real brand logos works as a filter, and price chips in cedis sit right under it. The sidebar keeps only the remaining filters, so it is short.",
    body: () => `${crumb()}<div class="w1">${h1()}<ul class="bl">${F.brands.filter((b) => LOGOS[b.name]).slice(0, 10).map((b, i) => `<li${i === 0 ? ' class="on"' : ""}><img src="img/${LOGOS[b.name]}" alt="${b.name}"><small>${b.n}</small></li>`).join("")}</ul><div class="qc">${F.price.map((p, i) => `<button class="chip${i === 3 ? " on" : ""}">${p.name}</button>`).join("")}</div></div><div class="lay">${side({ cats: true, brandSearch: false })}<main class="mn">${applied(["Apple", "GH₵10,000 – 20,000"])}${toolbar(`<span class="muted">${count((p) => p.brand === "Apple" && minPrice(p) >= 10000 && minPrice(p) < 20000)} items</span>`)}${grid(APPLE_MID.slice(0, 12))}${loadMore(Math.min(12, APPLE_MID.length), APPLE_MID.length)}</main></div>`,
  },
  {
    id: "dense", name: "Dense Grid", refs: "Jumia and Amazon: a narrow filter column and 5 smaller cards per row, 24 at a time",
    why: "Shows the most products per screen: 20 on a laptop without scrolling far. Good for people who browse the whole range. Cards are the same flyer tiles, just smaller, with the button across the full width.",
    body: () => `${crumb()}<div class="lay nar">${side()}<main class="mn">${h1()}${applied()}${toolbar()}<div class="g g5 sm">${ITEMS.concat(ITEMS).slice(0, 20).map(tile).join("")}</div>${loadMore(20)}</main></div>`,
  },
  {
    id: "finder", name: "Help Me Choose", refs: "Apple 'Help me choose' and Back Market's guided filters, plus the WhatsApp help Ghanaian shops rely on",
    why: "For people who don't know what to filter by. Three plain questions (what, budget, new or used) narrow the list, and a WhatsApp card offers a person if they're still unsure. On phones it shrinks to one row of category chips so products still show on the first screen.",
    body: () => `${crumb()}<div class="w1">${h1()}<section class="fd"><div class="q"><b>1. What are you looking for?</b><div class="qc">${F.cats.slice(0, 6).map((c, i) => `<button class="chip${i === 0 ? " on" : ""}">${ic(CAT_IC[c.slug], 15)} ${c.name}</button>`).join("")}</div></div><div class="q"><b>2. Your budget</b><div class="rg"><input type="range" min="0" max="30000" value="15000"><p><span>GH₵0</span><output>Up to GH₵15,000</output><span>GH₵30,000+</span></p></div></div><div class="q"><b>3. New or UK used?</b><div class="seg"><button aria-pressed="false">Brand new</button><button aria-pressed="false">UK used</button><button aria-pressed="true">Either</button></div></div><button class="btn big">Show ${count((p) => p.category === "phones" && minPrice(p) <= 15000)} matches</button></section>${help}</div><div class="w1">${toolbar(`<button class="fbtn" data-sheet>${ic("menu", 16)} All filters</button><span class="muted">${TOTAL} items</span>`)}${grid(ITEMS.slice(0, 15), "g5")}${loadMore(15)}</div>`,
  },
];

/* ---------- research write-up ---------- */
const research = `<article class="doc">
<p class="kick">Shop page · research before design</p>
<h1>How the shop page should work</h1>
<p class="lead">I looked at how six real electronics shops lay out their product listings on desktop and phone, checked the usability research from Baymard Institute and Nielsen Norman Group, and measured today's techassure /shop against both. The 10 designs that follow all keep the rules at the bottom of this page; they differ in layout and emphasis.</p>

<h2>1. What real shops do</h2>
<div class="tw"><table>
<thead><tr><th>Shop</th><th>Filters on desktop</th><th>Filters on phone</th><th>Cards</th><th>Paging</th><th>Worth copying</th></tr></thead>
<tbody>
<tr><td><b>Jumia Ghana</b><br><small>phones</small></td><td>Left sidebar: category tree, brand with a search box, memory, price; counts on every option</td><td>Sticky Brand / Price chips, Sort and Filter buttons</td><td>Deal label, photo, 2-line name, GH₵ price, struck old price, green −% badge, Express tag</td><td>40 per page, numbered</td><td>The layout Ghanaian buyers know; counts next to each filter</td></tr>
<tr><td><b>Best Buy</b><br><small>laptops</small></td><td>Left sidebar: "get it fast" pickup/shipping first, then category, processor, brand</td><td>Filter button opens a full-screen sheet</td><td>Brand in bold, name, rating, full-width Add to cart, Compare tick</td><td>Numbered</td><td>Pickup and delivery as the first filter; "Shop by" tiles; quick chips (On sale, Open-box)</td></tr>
<tr><td><b>Currys</b><br><small>laptops</small></td><td>"Check stock in your area", "Hide out of stock" toggle, price min/max plus presets with counts</td><td>Postcode box, Sort + Filters side by side</td><td>List view by default: spec bullets, "Save £200", monthly price, trade-in estimate, delivery/collection</td><td>Choose per page</td><td>Stock by location; specs and trade-in right on the listing</td></tr>
<tr><td><b>Back Market</b><br><small>iPhone</small></td><td>One row of filter buttons across the top (Price, Model, Storage…) and "All filters"</td><td>Horizontally scrolling chips, 1 product per row with the photo on the left</td><td>Colour dots, rating, "Starting at" price, struck new price</td><td>Numbered</td><td>Trust strip (warranty, delivery, returns); a promo tile inside the grid; trade-in chip</td></tr>
<tr><td><b>Franko Trading</b><br><small>Ghana, iPhones</small></td><td>Left: sort, GH₵ min/max, "Discounted only" toggle, related-brand pills</td><td>Stacked above the grid</td><td>Photo, name with storage, price, full-width red Add to cart</td><td>"3 products found"</td><td>Free delivery in Accra &amp; Kumasi stated up top; local price points (iPhone 18 Pro 256GB at GH₵17,650)</td></tr>
<tr><td><b>Jiji Ghana</b></td><td>Sidebar with condition, price chips, brand logo row</td><td>Filter sheet</td><td>Photo-led, price large, location</td><td>Endless scroll</td><td>Brand logos as a filter; price chips in cedis</td></tr>
</tbody></table></div>

<h2>2. What the research says</h2>
<ul class="find">
<li><b>Sidebar on desktop, a sheet on phones.</b> Baymard found a horizontal filter bar works for shops with few filter types (about 6–8 at most); electronics usually have more, so a left sidebar is the safer default. On phones, filters belong behind one button, never stacked above the products.</li>
<li><b>Show the filters that are on.</b> 28–32% of large shops don't show the applied filters as a row of removable chips, and shoppers lose track of why results are missing. A "Clear all" belongs next to them.</li>
<li><b>Filter by what the card shows.</b> 38% of shops show details on the card (condition, storage, brand) that you can't filter by. Every fact on the card should also be a filter.</li>
<li><b>"Load more" beats numbered pages and endless scroll.</b> Baymard's testing favours a Load more button: people keep their place, the footer stays reachable, and on phones you load about 15–30 at a time. NN/g adds: say "Showing 24 of 96" so people know how far they are, and keep the scroll position when they come back from a product.</li>
<li><b>Default sort matters.</b> Most people never change it, so "Featured" should mean the products you want sold, in stock first.</li>
<li><b>Clear labels with counts.</b> NN/g: plain filter names, with the number of results next to each option, stop people clicking into empty pages.</li>
</ul>
<p class="src">Sources: Baymard Institute, "Horizontal filtering" and product-list studies (figures from their public summaries; the full reports are paid); Nielsen Norman Group, "Filters vs. facets", "Infinite scrolling" and "Load more" articles; the six shops above, visited 5 Dec 2026.</p>

<h2>3. Today's techassure /shop, measured</h2>
<div class="aud">
<div class="ok"><b>Already right</b><ul><li>Left sidebar on desktop with counts on categories</li><li>Applied filters shown as chips</li><li>Sort with sensible options, grid/list toggle</li><li>Condition (New / UK used) and On sale filters</li></ul></div>
<div class="bad"><b>To fix</b><ul><li><b>Phones:</b> all filters stack above the products. The first product starts 1,795px down, about two full screens. No Filter button, no sheet.</li><li>No page title (H1). The breadcrumb is the only heading.</li><li>A second search box in the toolbar, next to the one in the header.</li><li>12 per page with numbered pages 01–08: lots of clicking, and no "Showing X of 96".</li><li>Cards differ from the home page (the home uses the flyer tile).</li><li>No branch stock or collection info, no "Hide out of stock".</li><li>No brand counts, no price min/max box.</li><li>No WhatsApp or trade-in cue anywhere on the listing.</li></ul></div>
</div>

<h2>4. Rules every design follows</h2>
<ol class="rules">
<li><b>Phone first:</b> products show on the first screen. Filters live behind a sticky <b>Filter | Sort</b> bar. Filter slides a panel up from the bottom (swipe it down, tap outside or × to close) with a live "Show 23 results" button.</li>
<li><b>Page title with a count</b> ("All products · 96 items", "Smartphones · 25 items").</li>
<li><b>Applied filters as chips</b> with × on each and "Clear all".</li>
<li><b>Counts on every filter option</b>; price as GH₵ presets plus a min/max box.</li>
<li><b>Load more</b> with "Showing 16 of 96" and a progress bar, instead of numbered pages; scroll position kept on Back.</li>
<li><b>One card across the site:</b> the flyer tile from the home page, with Add to bag.</li>
<li><b>One search box</b> (the header's); the toolbar keeps only Sort and the view toggle.</li>
<li><b>Real stock:</b> "In stock" on by default, with sold-out items one tick away.</li>
<li><b>Local trust cues</b> where they help: warranty badge, swap &amp; save, WhatsApp help.</li>
<li><b>No stars yet:</b> products have no reviews, so ratings stay hidden until they do.</li>
</ol>
<p class="next">Next: the baseline (today's page), then 10 designs. Use the picker at the top or the arrow keys. In each phone frame, tap <b>Filter</b> to open the sheet.</p>
</article>`;

/* ---------- copy assets ---------- */
for (const f of used) copyFileSync(path.join(root, "public/images/products", f), path.join(here, "img", f));
copyFileSync(path.join(root, "public/images/badges/warranty-1-year.png"), path.join(here, "img/warranty-1-year.png"));
for (const f of Object.values(LOGOS)) copyFileSync(path.join(root, "public/images/brands", f), path.join(here, "img", f));

const view = (d, phone) => {
  const k = phone ? "phone" : "desk";
  if (d.baseline) return `<img class="ctx" src="img/${k}-current.jpg" alt="Today's live shop page">`;
  return `<img class="ctx" src="img/${k}-header.jpg" alt="Live site header"><div class="shop">${d.body()}${mbar()}</div><img class="ctx" src="img/${k}-footer.jpg" alt="Live site footer">`;
};
const PAGES = [{ id: "research", name: "Research" }, ...D];

const css = `
:root{color-scheme:light dark;--bg:light-dark(#eef1f5,#0f1218);--card:light-dark(#fff,#181c24);--fg:light-dark(#12141c,#eceef4);--mute:light-dark(#5d6475,#9aa2b6);--line:light-dark(#dfe2ea,#2a2f3b);--acc:light-dark(#0e7fc0,#4fc3f0)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 "DM Sans",system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;cursor:pointer}
.pick{position:sticky;top:0;z-index:40;background:var(--card);border-bottom:1px solid var(--line)}
.pick .in{display:flex;gap:10px;align-items:center;padding:10px max(16px,3vw);overflow-x:auto;scrollbar-width:thin}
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
.frame{color-scheme:light;container-type:inline-size;position:relative;background:#fff;color:#0d1324;font-family:"DM Sans",system-ui,sans-serif}
.fit .frame{width:1440px;zoom:var(--z,1)}
.row2{max-width:1320px;margin:0 auto;padding:10px max(16px,3vw) 60px;display:grid;grid-template-columns:410px minmax(0,1fr);gap:28px;align-items:start}
.phone{width:410px;max-width:100%;border:10px solid #111;border-radius:42px;overflow:hidden;background:#fff;box-shadow:0 24px 50px -30px #000c;position:relative}
.phone .frame{width:390px;height:780px;overflow-y:auto;scrollbar-width:none}
.notes{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 22px}.notes h2{font-size:17px;margin:0 0 8px}.notes ul{margin:0;padding-left:18px;color:var(--mute)}.notes li{margin:4px 0}.notes b{color:var(--fg)}
.design[hidden]{display:none}
/* research document */
.doc{max-width:980px;margin:0 auto;padding:30px max(16px,3vw) 80px}
.doc .kick{margin:0;color:var(--acc);font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:.06em}
.doc h1{font-size:36px;line-height:1.1;margin:6px 0 10px}.doc .lead{font-size:18px;color:var(--mute);max-width:70ch}
.doc h2{font-size:22px;margin:38px 0 12px}
.tw{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.doc table{border-collapse:collapse;font-size:13.5px;min-width:900px}.doc th,.doc td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--line)}.doc th{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mute)}.doc td small{color:var(--mute)}
.doc tr:last-child td{border-bottom:0}
.find li,.rules li{margin:8px 0}.find,.rules{padding-left:20px}.src{font-size:13px;color:var(--mute)}
.aud{display:grid;grid-template-columns:1fr 1.4fr;gap:14px}.aud>div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px}.aud ul{margin:6px 0 0;padding-left:18px}.aud li{margin:5px 0}
.aud .ok>b{color:#1fa463}.aud .bad>b{color:#e5484d}
.rules{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px 16px 38px}
.next{margin-top:24px;font-weight:600}
@media (max-width:760px){.aud{grid-template-columns:1fr}.doc h1{font-size:28px}}

/* ===== shop page pieces (inside .frame) ===== */
.frame .ctx{display:block;width:100%;height:auto}
.frame a{color:inherit;text-decoration:none}.frame p,.frame h3,.frame h1{margin:0}.frame h3{line-height:1.3}.frame .ic{flex:none;display:inline-block;vertical-align:middle}
.frame ul{list-style:none;margin:0;padding:0}
.shop{--ocean:#0e7fc0;--ink:#0d1324;--mute:#5f6880;--line:#e3e7ee;--soft:#f4f7fb;padding-bottom:56px}
.shop .muted{color:var(--mute);font-size:14px;display:inline-flex;gap:6px;align-items:center}
.shop .sp{flex:1}
.shop .cr{max-width:1400px;margin:0 auto;padding:16px 36px 4px;display:flex;gap:6px;align-items:center;font-size:13.5px;color:var(--mute)}.shop .cr span{color:var(--ocean);font-weight:600}.shop .cr a{display:inline-flex;gap:5px;align-items:center}
.shop .w1{max-width:1400px;margin:0 auto;padding:0 36px}
.shop .lay{max-width:1400px;margin:0 auto;padding:0 36px;display:grid;grid-template-columns:264px minmax(0,1fr);gap:28px;align-items:start}
.shop .lay.nar{grid-template-columns:220px minmax(0,1fr);gap:22px}
.shop .h1r{display:flex;align-items:baseline;gap:12px;margin:10px 0 14px}.shop h1{font-size:30px;font-weight:800;letter-spacing:-.02em}.shop .cnt{color:var(--mute);font-size:15px}
/* sidebar */
.shop .sd{position:sticky;top:12px;border:1px solid var(--line);border-radius:16px;padding:6px 16px 10px;margin-top:12px;background:#fff}
.shop .sdh{font-weight:800;font-size:15px;padding:10px 0 4px}
.shop .fg{border-top:1px solid var(--line);padding:4px 0}.shop .fg:first-of-type{border-top:0}
.shop .fg summary{list-style:none;display:flex;justify-content:space-between;align-items:center;padding:9px 0;font-weight:700;font-size:14px;cursor:pointer}.shop .fg summary::-webkit-details-marker{display:none}
.shop .fg[open] summary .ic{transform:rotate(180deg)}
.shop .fb{display:grid;gap:2px;padding-bottom:8px}
.shop .ck{display:flex;align-items:center;gap:9px;padding:4px 0;font-size:14px;cursor:pointer}.shop .ck input{width:17px;height:17px;accent-color:var(--ocean);margin:0}.shop .ck span{flex:1}.shop .ck em{font-style:normal;color:var(--mute);font-size:12.5px}
.shop .mm{display:grid;grid-template-columns:1fr auto 1fr auto;gap:6px;align-items:center;margin-bottom:6px}.shop .mm input,.shop .bs input{width:100%;border:1px solid var(--line);border-radius:8px;padding:7px 9px;font:inherit;font-size:13px}.shop .mm button{border:0;border-radius:8px;background:var(--ink);color:#fff;padding:7px 10px;font-weight:700;font-size:13px}
.shop .bs{position:relative;margin-bottom:4px}.shop .bs .ic{position:absolute;left:9px;top:50%;translate:0 -50%;color:var(--mute)}.shop .bs input{padding-left:30px}
.shop .more-l{border:0;background:none;color:var(--ocean);font-weight:700;font-size:13px;padding:4px 0;text-align:left}
/* toolbar, chips */
.shop .ap{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}
.shop .pill{display:inline-flex;gap:6px;align-items:center;border:1px solid #b9dcf3;background:#eaf5fd;color:#0b5f91;border-radius:999px;padding:5px 11px;font-size:13px;font-weight:600}
.shop .clr{border:0;background:none;color:var(--ocean);font-weight:700;font-size:13px;text-decoration:underline}
.shop .tb{display:flex;align-items:center;gap:12px;padding:10px 0;margin-bottom:14px;border-bottom:1px solid var(--line)}
.shop .so{display:inline-flex;gap:8px;align-items:center;font-size:14px;color:var(--mute)}.shop .so select{font:inherit;font-weight:700;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:#fff}
.shop .vt{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}.shop .vt button{border:0;background:#fff;width:38px;height:36px;display:grid;place-items:center;color:var(--mute)}.shop .vt button[aria-pressed=true]{background:var(--ink);color:#fff}
.shop .chip{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 14px;font-size:13.5px;font-weight:600;display:inline-flex;gap:6px;align-items:center;white-space:nowrap}.shop .chip.on{background:var(--ink);border-color:var(--ink);color:#fff}
.shop .qc{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}
.shop .btn,.shop .btn-o,.shop .btn-w{display:inline-flex;gap:7px;align-items:center;justify-content:center;border-radius:10px;padding:10px 16px;font-weight:700;font-size:14px;border:0;background:var(--ink);color:#fff}
.shop .btn-o{background:#fff;color:var(--ink);border:1.5px solid var(--ink)}.shop .btn-w{background:#fff;color:var(--ink)}
/* grid + flyer tile (as on the home page) */
.shop .g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.shop .g.g5{grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
.shop .t{position:relative;display:grid;justify-items:center;align-content:start;text-align:center;padding:14px 12px 16px;border-radius:20px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}
.shop .tag{justify-self:start;background:var(--ocean);color:#fff;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:4px 8px;border-radius:4px}.shop .tag.d{background:var(--ink)}
.shop .fav{position:absolute;right:10px;top:10px;z-index:2;width:30px;height:30px;border-radius:50%;border:0;background:#fff;display:grid;place-items:center;color:var(--mute)}
.shop .t .ph{position:relative;width:100%;aspect-ratio:1.05}.shop .t .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:4% 6% 8%;filter:drop-shadow(0 12px 12px #04192c33)}
.shop .wb{position:absolute;left:0;bottom:4px;width:18.7%;max-width:45px;filter:drop-shadow(0 3px 4px #04192c40)}
.shop .t h3{width:100%;margin:6px 0 8px;padding:7px 2px;border-block:1px solid #0d132473;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;min-height:calc(2.6em + 16px);display:grid;place-items:center}
.shop .fp{display:grid;line-height:1.1}.shop .fp small{font-size:12px;font-weight:600;color:#3a5470}.shop .fp s{font-size:12px;color:#3a5470}.shop .fp b{font-size:23px;font-weight:900;letter-spacing:-.02em}
.shop .add{margin-top:12px;display:inline-flex;gap:6px;align-items:center;border:0;border-radius:10px;background:var(--ink);color:#fff;font-weight:700;font-size:13px;padding:9px 16px}
.shop .save{font-size:12.5px;font-weight:700;color:#127a45;margin-top:2px}
.shop .bar{width:80%;height:6px;border-radius:6px;background:#ffffffa0;overflow:hidden;margin-top:6px}.shop .bar i{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#e5484d)}.shop .sold{font-size:11.5px;color:#3a5470}
.shop .av{display:flex;gap:6px;align-items:center;font-size:12px;font-weight:600;color:#127a45;margin-top:8px}.shop .av i{width:7px;height:7px;border-radius:50%;background:#1fa463}.shop .av.k{color:#8a5a00}.shop .av.k i{background:#f59e0b}
.shop .g.sm{gap:12px}.shop .g.sm .t{padding:10px 8px 12px;border-radius:16px}.shop .g.sm .t h3{font-size:11.5px;letter-spacing:.03em}.shop .g.sm .fp b{font-size:19px}.shop .g.sm .add{width:100%;justify-content:center;padding:8px}
/* promo tile inside the grid */
.shop .promo{display:grid;align-content:center;justify-items:start;gap:8px;padding:22px;border-radius:20px;background:radial-gradient(120% 120% at 80% 10%,#1c5a8a,#0d1324 70%);color:#fff}.shop .promo b{font-size:20px;line-height:1.2}.shop .promo p{color:#ffffffc0;font-size:14px}.shop .promo .ic{color:#07bff5}
/* load more */
.shop .lm{display:grid;justify-items:center;gap:10px;margin:32px auto 0;max-width:340px;text-align:center}.shop .lm p{font-size:14px;color:var(--mute)}.shop .lm b{color:var(--ink)}
.shop .pb{width:100%;height:5px;background:#e6ebf2;border-radius:5px;overflow:hidden}.shop .pb i{display:block;height:100%;background:var(--ocean)}.shop .lm .btn-o{width:100%}
/* phone bar + sheet (hidden on desktop) */
.shop .mb{display:none}
.fit{position:relative}.frame.sl{position:absolute!important;inset:0;width:auto!important;height:auto!important;zoom:1!important;overflow:hidden!important;background:transparent!important;pointer-events:none;z-index:40}.sl .shop{padding:0;height:100%}
.shop .sh{position:absolute;inset:0;z-index:30;background:#0d132400;visibility:hidden;pointer-events:none;transition:background .3s,visibility 0s .34s}
.shop .sh.open{background:#0d13246b;visibility:visible;pointer-events:auto;transition:background .3s,visibility 0s}
.shop .grab{display:none}.shop .shc.drag{transition:none}.shop .btn[disabled]{opacity:.45;cursor:not-allowed}
@media (prefers-reduced-motion:reduce){.shop .sh,.shop .shc{transition:none!important}}
.shop .shc{position:absolute;top:0;right:0;bottom:0;width:400px;display:grid;grid-template-rows:auto 1fr auto;background:#fff;overflow:hidden;box-shadow:-20px 0 40px -20px #0006;transform:translateX(100%);transition:transform .34s cubic-bezier(.2,.8,.2,1)}.shop .sh.open .shc{transform:none}
.shop .shh{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line);font-size:17px}.shop .shh button{border:0;background:none}
.shop .shb{overflow-y:auto;padding:0 18px}.shop .shf{display:grid;grid-template-columns:1fr 1.6fr;gap:10px;padding:12px 18px 18px;border-top:1px solid var(--line)}
/* design-specific */
.shop .trust{display:flex;gap:28px;padding:10px 16px;border-radius:12px;background:var(--soft);font-size:14px;font-weight:600;margin-bottom:14px}.shop .trust li{display:flex;gap:8px;align-items:center}.shop .trust .ic{color:var(--ocean)}
.shop .fbar{display:flex;gap:8px;align-items:center;padding:4px 0 16px;flex-wrap:wrap}
.shop .fbtn{display:inline-flex;gap:6px;align-items:center;border:1px solid #cfd6e1;background:#fff;border-radius:10px;padding:8px 13px;font-weight:600;font-size:14px;white-space:nowrap}.shop .fbtn.all{background:var(--ink);color:#fff;border-color:var(--ink)}.shop .fbtn.on{background:#eaf5fd;border-color:#b9dcf3;color:#0b5f91}
.shop .cc{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:12px;margin:4px 0 18px}.shop .cc li{display:grid;justify-items:center;gap:4px;text-align:center;padding:12px 6px;border-radius:14px;border:1.5px solid transparent;cursor:pointer}.shop .cc li.on{border-color:var(--ocean);background:#f2f9fe}
.shop .ci{width:72px;height:72px;border-radius:50%;background:#b4ddf8;display:grid;place-items:center;overflow:hidden}.shop .ci img{width:82%;height:82%;object-fit:contain}.shop .cc b{font-size:13px;line-height:1.2}.shop .cc small{font-size:12px;color:var(--mute)}
.shop .ls{display:grid;gap:14px}.shop .lr{display:grid;grid-template-columns:210px minmax(0,1fr) 240px;gap:22px;padding:16px;border:1px solid var(--line);border-radius:18px;background:#fff}
.shop .lr .ph{position:relative;aspect-ratio:1;border-radius:14px;background:linear-gradient(180deg,#c6e5f8,#a9d7f3)}.shop .lr .ph>img:not(.wb){position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:10%}.shop .lr .tag{position:absolute;left:8px;top:8px}.shop .lr .wb{left:8px;bottom:8px}
.shop .lx{display:grid;align-content:start;gap:6px}.shop .lx .mut{font-size:12.5px;color:var(--mute)}.shop .lx h3{font-size:19px;font-weight:800}
.shop .sp2{display:grid;gap:3px;font-size:13.5px;color:#3a4258}.shop .sp2 li::before{content:"•";color:var(--ocean);margin-right:6px}
.shop .szs{display:flex;gap:6px}.shop .szs span{border:1px solid #cfd6e1;border-radius:8px;padding:3px 9px;font-size:12.5px;font-weight:700}
.shop .lp{display:grid;align-content:start;gap:4px;border-left:1px solid var(--line);padding-left:20px}.shop .lp s{font-size:13px;color:var(--mute)}.shop .lp>b{font-size:26px;font-weight:900;letter-spacing:-.02em}
.shop .st{display:flex;gap:6px;align-items:center;font-size:12.5px;color:#127a45;font-weight:600}.shop .st i{width:7px;height:7px;border-radius:50%;background:#1fa463}.shop .sw{display:flex;gap:6px;align-items:center;font-size:12.5px;color:#0b5f91;font-weight:600;margin-bottom:6px}.shop .lp .btn,.shop .lp .btn-o{width:100%;padding:9px}
.shop .tabs3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:12px}.shop .tabs3 button{display:grid;justify-items:start;border:1.5px solid var(--line);background:#fff;border-radius:14px;padding:14px 18px;text-align:left}.shop .tabs3 b{font-size:18px}.shop .tabs3 small{color:var(--mute)}.shop .tabs3 button[aria-selected=true]{border-color:var(--ocean);background:#eaf5fd;box-shadow:inset 0 -3px 0 var(--ocean)}
.shop .note{display:flex;gap:12px;align-items:center;padding:12px 16px;border-radius:12px;background:#0d1324;color:#fff;font-size:14px}.shop .note .ic{color:#07bff5}.shop .note p{flex:1}.shop .note a{display:inline-flex;gap:6px;align-items:center;color:#07bff5;font-weight:700;white-space:nowrap}
.shop .flash{border-radius:20px;background:linear-gradient(135deg,#0d1324,#1b2a55);padding:18px;margin-bottom:8px}.shop .flh{display:flex;gap:16px;align-items:center;color:#fff;margin-bottom:14px}.shop .flh>b{display:inline-flex;gap:8px;align-items:center;font-size:20px}.shop .flh>b .ic{color:#ffb020}
.shop .cd{font-size:14px;color:#ffffffc0}.shop .cd i{font-style:normal;display:inline-block;background:#e5484d;color:#fff;font-weight:800;border-radius:6px;padding:2px 7px;margin:0 2px}.shop .flh a{margin-left:auto;display:inline-flex;gap:6px;align-items:center;color:#07bff5;font-weight:700;font-size:14px}
.shop .br{display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:12px 16px;border-radius:14px;background:var(--soft);margin-bottom:4px}.shop .br>span:first-child{display:inline-flex;gap:6px;align-items:center;font-weight:700}
.shop .seg{display:inline-flex;border:1px solid #cfd6e1;border-radius:10px;overflow:hidden;background:#fff}.shop .seg button{border:0;background:#fff;padding:8px 14px;font-weight:600;font-size:14px}.shop .seg button[aria-pressed=true]{background:var(--ocean);color:#fff}
.shop .tg{display:inline-flex;gap:8px;align-items:center;font-weight:600;font-size:14px;cursor:pointer}.shop .tg input{display:none}.shop .tg i{width:38px;height:22px;border-radius:22px;background:#cfd6e1;position:relative}.shop .tg i::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:.2s}.shop .tg input:checked+i{background:#1fa463}.shop .tg input:checked+i::after{left:19px}
.shop .bl{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:10px;margin:4px 0 6px}.shop .bl li{position:relative;display:grid;place-items:center;height:64px;border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:10px 14px;cursor:pointer}.shop .bl li.on{border-color:var(--ocean);box-shadow:0 0 0 3px #0e7fc022}.shop .bl img{max-width:100%;max-height:30px;object-fit:contain}.shop .bl small{position:absolute;right:6px;top:3px;font-size:11px;color:var(--mute)}
.shop .fd{display:grid;grid-template-columns:1.5fr 1fr 1fr auto;gap:22px;align-items:end;padding:20px 22px;border-radius:20px;background:linear-gradient(135deg,#eaf5fd,#d6ecfb);margin-bottom:14px}.shop .fd .q{display:grid;gap:10px;justify-items:start}.shop .fd .qc{margin:0}
.shop .rg input{width:100%;accent-color:var(--ocean)}.shop .rg p{display:flex;justify-content:space-between;font-size:12px;color:var(--mute)}.shop .rg output{font-weight:800;color:var(--ink);font-size:14px}.shop .btn.big{padding:14px 22px;font-size:15px}
.shop .help{display:flex;gap:14px;align-items:center;padding:14px 18px;border-radius:16px;border:1px solid var(--line);margin-bottom:6px}.shop .help div{flex:1}.shop .help p{font-size:14px;color:var(--mute)}.shop .hi{width:44px;height:44px;border-radius:50%;background:#25d36622;color:#128c4a;display:grid;place-items:center}.shop .wa{display:inline-flex;gap:6px;align-items:center;border:0;border-radius:10px;background:#25d366;color:#05301a;font-weight:800;padding:10px 16px}

/* ===== phone (390px) ===== */
@container (max-width:700px){
  .shop .cr,.shop .w1,.shop .lay{padding-inline:14px}.shop .lay,.shop .lay.nar{grid-template-columns:1fr;gap:0}
  .shop .sd{display:none}.shop h1{font-size:23px}.shop .h1r{margin:6px 0 10px}
  .shop .mb{display:grid;grid-template-columns:1fr 1fr;position:sticky;bottom:0;z-index:20;background:#fff;border-top:1px solid var(--line);box-shadow:0 -8px 20px -14px #0004}
  .shop .mb button{display:flex;gap:7px;align-items:center;justify-content:center;border:0;background:#fff;padding:14px;font-weight:700;font-size:15px}.shop .mb button+button{border-left:1px solid var(--line)}
  .shop .dot{background:var(--ocean);color:#fff;border-radius:999px;font-size:11px;padding:1px 7px}
  .shop .tb .so,.shop .tb .vt{display:none}.shop .tb{padding:4px 0;margin-bottom:10px;border:0}
  .shop .g,.shop .g.g5{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .shop .t{padding:10px 8px 12px;border-radius:16px}.shop .t h3{font-size:11.5px;letter-spacing:.03em}.shop .fp b{font-size:19px}.shop .add{padding:8px 11px;font-size:12px}
  .shop .tag{font-size:9.5px;letter-spacing:.04em;padding:3px 6px}
  .shop .trust{gap:16px;overflow-x:auto;font-size:12.5px;white-space:nowrap;scrollbar-width:none}
  .shop .fbar{flex-wrap:nowrap;overflow-x:auto;margin-inline:-14px;padding-inline:14px;scrollbar-width:none}.shop .fbar .so{display:none}
  .shop .cc{display:flex;overflow-x:auto;margin-inline:-14px;padding-inline:14px;scrollbar-width:none}.shop .cc li{flex:none;width:84px;padding:6px 2px}.shop .ci{width:56px;height:56px}.shop .cc b{font-size:11.5px}
  .shop .qc{flex-wrap:nowrap;overflow-x:auto;margin-inline:-14px;padding-inline:14px;scrollbar-width:none}
  .shop .lr{grid-template-columns:110px minmax(0,1fr);gap:12px;padding:10px;border-radius:14px}.shop .lr .lp{grid-column:1/-1;border:0;padding:0;grid-template-columns:1fr 1fr;column-gap:10px}.shop .lr .lp>*{grid-column:1/-1}.shop .lr .lp .btn,.shop .lr .lp .btn-o{grid-column:auto}.shop .lx h3{font-size:15px}.shop .sp2{font-size:12px}.shop .lp>b{font-size:21px}
  .shop .tabs3{gap:6px}.shop .tabs3 button{padding:10px}.shop .tabs3 b{font-size:14px}.shop .note{flex-wrap:wrap;font-size:13px}
  .shop .flash{padding:12px;margin-inline:-4px}.shop .flh{flex-wrap:wrap;gap:8px}.shop .flh a{margin-left:0}.shop .flash .g{display:flex;overflow-x:auto;scrollbar-width:none}.shop .flash .t{flex:none;width:44%}
  .shop .br{gap:10px;padding:10px 12px}.shop .br .muted{display:none}
  .shop .bl{display:flex;overflow-x:auto;margin-inline:-14px;padding-inline:14px;scrollbar-width:none}.shop .bl li{flex:none;width:92px;height:54px}
  .shop .fd{grid-template-columns:1fr;gap:12px;padding:16px}
  .shop .g.sm .t h3{font-size:11px}.shop .promo{grid-column:1/-1}
  .shop .shc{left:0;top:auto;width:auto;height:88%;border-radius:20px 20px 0 0;box-shadow:0 -12px 30px -12px #0005;transform:translateY(100%)}
  .shop .grab{display:block;position:absolute;left:50%;top:8px;translate:-50% 0;width:42px;height:5px;border-radius:5px;background:#cfd6e1}
  .shop .shh{position:relative;padding-top:22px;touch-action:none;cursor:grab;user-select:none}
  .shop .chip,.shop .fbtn,.shop .trust li{flex:none}.shop .szs{flex-wrap:wrap}.shop .szs span{white-space:nowrap;font-size:11.5px}
  .shop .fd .q:not(:first-child){display:none}.shop .fd .qc{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:-16px;padding-inline:16px;max-width:calc(100% + 32px)}.shop .fd .q{justify-items:stretch}.shop .fd .btn.big{width:100%}.shop .help{display:none}
}
@media (max-width:860px){.row2{grid-template-columns:1fr}.phone{margin:0 auto}.brief{grid-template-columns:1fr}.brief .no{font-size:30px}}
`;

const pickLabel = (p, i) => (p.id === "research" ? `<a href="#research" data-id="research"><b>★</b>Research</a>` : `<a href="#${p.id}" data-id="${p.id}"><b>${p.baseline ? "00" : String(i).padStart(2, "0")}</b>${p.name}</a>`);
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>techassure shop page: research and 10 designs</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700;9..40,800;9..40,900&display=swap">
<style>${css}</style>
</head>
<body>
<nav class="pick" aria-label="Choose a page"><div class="in"><strong>techassure <span>· shop page</span></strong>${PAGES.map((p, i) => pickLabel(p, i - 1)).join("")}</div></nav>
<section class="design" data-for="research" aria-label="Research">${research}</section>
${D.map((d, i) => `<section class="design" data-for="${d.id}" aria-label="${d.name}" hidden>
  <div class="brief"><div class="no">${String(i).padStart(2, "0")}</div><div><h1>${d.name}</h1><p>${d.why}</p><p class="refs"><span>Based on:</span> ${d.refs}</p></div><div class="navb"><button class="nb" data-step="-1">← Previous</button><button class="nb" data-step="1">Next →</button></div></div>
  <p class="label">Desktop, 1440px wide, between the live header and footer${d.baseline ? " (full-page screenshot of today's /shop)" : ""}</p>
  <div class="stagebox"><div class="fit"><div class="frame">${view(d, false)}</div>${d.baseline ? "" : sheetLayer}</div></div>
  <div class="row2"><div><p class="label" style="padding-inline:0">Phone, 390px${d.baseline ? "" : ": tap Filter at the bottom"}</p><div class="phone"><div class="frame">${view(d, true)}</div>${d.baseline ? "" : sheetLayer}</div></div>
  <div class="notes"><h2>Notes</h2><ul>${d.baseline ? `<li><b>Phone:</b> category, condition, price and brand filters are stacked at the top; the first product is about 1,795px down.</li><li><b>Desktop:</b> no page title, a second search box in the toolbar, 12 per page with numbered pages 01–08.</li><li><b>Cards:</b> a different card from the home page.</li>` : `<li><b>Keeps all 10 rules</b> from the Research page: Filter/Sort sheet on phones, page title with count, filter chips, counts on every option, Load more with "Showing X of Y", one search box, the home page's flyer tile.</li><li><b>Live data:</b> ${TOTAL} products, ${F.cats.length} categories, ${F.brands.length} brands, ${F.sale} on sale, ${F.cond.map((c) => `${c.n} ${c.name}`).join(", ")}. Counts and prices are from your database.</li>${d.mock ? `<li><b>Illustration:</b> ${d.mock}</li>` : ""}<li><b>Try it:</b> open and close filter groups; on the phone, tap Filter to open the sheet.</li>`}</ul></div></div>
</section>`).join("\n")}
<script>
{
  const ids = ${JSON.stringify(PAGES.map((p) => p.id))};
  const PD = ${JSON.stringify(PD)}, PR = ${JSON.stringify(PR)};
  const pageOf = (sh) => sh.closest(".phone,.fit").querySelector(".frame:not(.sl)");
  // Count the products the ticked boxes would show: OR inside a group, AND across groups.
  const recount = (sh) => {
    const on = {}; sh.querySelectorAll("input[data-f]:checked").forEach((x) => (on[x.dataset.f] ??= new Set()).add(x.dataset.v));
    const [mn, mx] = [...sh.querySelectorAll(".mm input")].map((x) => Number(x.value.replace(/\D/g, "")) || 0);
    const n = PD.filter(([cat, cond, brand, price, sale, inStock]) =>
      (!on.cat || on.cat.has(cat)) && (!on.cond || on.cond.has(cond)) && (!on.brand || on.brand.has(brand)) && (!on.sale || sale) &&
      (!on.price || [...on.price].some((i) => price >= PR[i][0] && price < PR[i][1])) && (!on.stock || on.soldout || inStock) &&
      (!mn || price >= mn) && (!mx || price <= mx)).length;
    const b = sh.querySelector("[data-apply]"); b.textContent = n ? "Show " + n + " result" + (n === 1 ? "" : "s") : "No matches"; b.disabled = !n;
  };
  const openSheet = (sh) => { recount(sh); sh.classList.add("open"); pageOf(sh).style.overflow = "hidden"; setTimeout(() => sh.querySelector("[data-close]").focus({ preventScroll: true }), 50); };
  const closeSheet = (sh) => { if (!sh) return; sh.classList.remove("open"); pageOf(sh).style.overflow = ""; };
  const fit = () => document.querySelectorAll(".design:not([hidden]) .fit").forEach((f) => f.style.setProperty("--z", f.clientWidth / 1440));
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll(".design").forEach((s) => (s.hidden = s.dataset.for !== id));
    document.querySelectorAll(".pick a").forEach((a) => { const on = a.dataset.id === id; a.setAttribute("aria-current", String(on)); if (on) a.scrollIntoView({ block: "nearest", inline: "center" }); });
    fit();
    document.querySelectorAll(".design:not([hidden]) .phone .frame").forEach((f) => { const s = f.querySelector(".shop"); f.scrollTop = s ? s.offsetTop : 0; });
    if (scroll) window.scrollTo({ top: 0 });
  };
  const step = (d) => { const cur = Math.max(0, ids.indexOf(location.hash.slice(1))); location.hash = ids[(cur + d + ids.length) % ids.length]; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]"); if (b) step(Number(b.dataset.step));
    const s = e.target.closest("[data-sheet]"); if (s) openSheet(s.closest(".phone,.fit").querySelector(".sl .sh"));
    if (e.target.closest("[data-close]") || e.target.classList.contains("sh")) closeSheet(e.target.closest(".sh"));
    const c = e.target.closest("[data-clear]");
    if (c) { const sh = c.closest(".sh"); sh.querySelectorAll("input[type=checkbox]").forEach((x) => (x.checked = false)); sh.querySelectorAll(".mm input").forEach((x) => (x.value = "")); recount(sh); }
    const a = e.target.closest("[data-apply]");
    if (a) { const sh = a.closest(".sh"); const n = sh.querySelectorAll("input[data-f]:checked").length; pageOf(sh).querySelectorAll(".mb .dot").forEach((d) => { d.textContent = n; d.hidden = !n; }); closeSheet(sh); }
    const seg = e.target.closest(".seg button, .tabs3 button");
    if (seg) [...seg.parentElement.children].forEach((x) => x.setAttribute(x.hasAttribute("aria-selected") ? "aria-selected" : "aria-pressed", String(x === seg)));
    const chip = e.target.closest(".chip, .cc li, .bl li"); if (chip) chip.classList.toggle("on");
    if (e.target.closest(".frame a")) e.preventDefault();
  });
  document.addEventListener("change", (e) => { const sh = e.target.closest(".sl .sh"); if (sh) recount(sh); });
  document.addEventListener("input", (e) => { const sh = e.target.closest(".sl .sh"); if (sh && e.target.closest(".mm")) recount(sh); });
  // Swipe the sheet down by its top bar to close it (phone only).
  let drag = null;
  document.addEventListener("pointerdown", (e) => {
    const h = e.target.closest(".sl .shh"); if (!h || e.target.closest("button") || getComputedStyle(h.querySelector(".grab")).display === "none") return;
    const shc = h.closest(".shc"); drag = { shc, y: e.clientY, dy: 0 }; shc.classList.add("drag"); h.setPointerCapture(e.pointerId);
  });
  document.addEventListener("pointermove", (e) => { if (!drag) return; drag.dy = Math.max(0, e.clientY - drag.y); drag.shc.style.transform = "translateY(" + drag.dy + "px)"; });
  const endDrag = () => { if (!drag) return; const { shc, dy } = drag; drag = null; shc.classList.remove("drag"); shc.style.transform = ""; if (dy > 90) closeSheet(shc.closest(".sh")); };
  document.addEventListener("pointerup", endDrag); document.addEventListener("pointercancel", endDrag);
  document.addEventListener("input", (e) => { if (e.target.matches(".rg input")) e.target.closest(".rg").querySelector("output").textContent = "Up to GH₵" + Number(e.target.value).toLocaleString(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".sh.open").forEach(closeSheet); if (e.target.closest("input,select")) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  window.addEventListener("resize", fit);
  show(location.hash.slice(1), false);
}
</script>
</body>
</html>
`;
writeFileSync(path.join(here, "index.html"), html);
console.log(`index.html: research + ${D.length - 1} designs + baseline, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, ${used.size} product photos`);
