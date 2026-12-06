// The "Swap my device" flow, shared by every product page design. Any swap link or button in a design
// opens it: a centred dialog on desktop, a bottom sheet inside the phone frame.
// Four steps, like Back Market and Apple Trade In: your device -> its condition -> your price -> done.
// Trade-in values are EXAMPLES (the shop has no swap price list yet); the portal will need one.
import { ic } from "../homepage-concepts/ui.mjs";

// [brand, model, base value for the smallest storage, storage options]
export const MODELS = [
  ["Apple", "iPhone 17 Pro Max", 12500, ["256GB", "512GB", "1TB"]],
  ["Apple", "iPhone 17 Pro", 10800, ["256GB", "512GB", "1TB"]],
  ["Apple", "iPhone 16 Pro Max", 9800, ["256GB", "512GB", "1TB"]],
  ["Apple", "iPhone 16 Pro", 8500, ["128GB", "256GB", "512GB"]],
  ["Apple", "iPhone 16", 6200, ["128GB", "256GB"]],
  ["Apple", "iPhone 15 Pro Max", 7800, ["256GB", "512GB", "1TB"]],
  ["Apple", "iPhone 15 Pro", 6800, ["128GB", "256GB", "512GB"]],
  ["Apple", "iPhone 15", 5200, ["128GB", "256GB"]],
  ["Apple", "iPhone 14 Pro Max", 6200, ["128GB", "256GB", "512GB"]],
  ["Apple", "iPhone 14 Pro", 5400, ["128GB", "256GB"]],
  ["Apple", "iPhone 13 Pro Max", 4900, ["128GB", "256GB"]],
  ["Apple", "iPhone 13", 3300, ["128GB", "256GB"]],
  ["Apple", "iPhone 12", 2400, ["64GB", "128GB"]],
  ["Apple", "iPhone 11", 1700, ["64GB", "128GB"]],
  ["Samsung", "Galaxy S25 Ultra", 9000, ["256GB", "512GB"]],
  ["Samsung", "Galaxy S24 Ultra", 7200, ["256GB", "512GB"]],
  ["Samsung", "Galaxy S23 Ultra", 5600, ["256GB", "512GB"]],
  ["Samsung", "Galaxy Z Fold6", 7500, ["256GB", "512GB"]],
  ["Samsung", "Galaxy S24", 4200, ["128GB", "256GB"]],
  ["Samsung", "Galaxy A55", 1800, ["128GB", "256GB"]],
  ["Google", "Pixel 9 Pro", 5800, ["128GB", "256GB"]],
  ["Google", "Pixel 8 Pro", 4200, ["128GB", "256GB"]],
  ["Google", "Pixel 7", 2600, ["128GB"]],
];

// [key, question, [[answer, multiplier, hint]]]
const QUESTIONS = [
  ["on", "Does it switch on and work normally?", [["Yes", 1], ["No", 0.25, "We can still take it for parts."]]],
  ["screen", "How is the screen?", [["Flawless", 1, "No scratches you can see"], ["Light scratches", 0.9, "Only seen when the screen is off"], ["Cracked", 0.6, "Any crack, even small"]]],
  ["body", "How is the back and frame?", [["Like new", 1], ["Light marks", 0.92], ["Dents or cracked back", 0.7]]],
  ["battery", "Battery health", [["90% or more", 1], ["80 to 89%", 0.93], ["Under 80%", 0.82], ["Not sure", 0.9, "We check it at the branch"]]],
  ["face", "Do Face ID / fingerprint and the cameras work?", [["Yes, all work", 1], ["Something doesn't", 0.8]]],
  ["repair", "Has it been repaired or had parts replaced?", [["No", 1], ["Yes", 0.88, "A replaced screen or battery is fine; tell us at the branch"]]],
];

const BRANDS = [["Apple", "phone"], ["Samsung", "phone"], ["Google", "phone"]];

export const swapCss = `
.swo{position:fixed;inset:0;z-index:200;display:grid;place-items:center;background:#04192c99;padding:20px;font-family:"DM Sans",system-ui,sans-serif;color:#0d1324;animation:swf .2s ease}
.phone .swo{position:absolute;place-items:end stretch;padding:0;border-radius:32px;overflow:hidden}
@keyframes swf{from{opacity:0}}
.swd{width:min(620px,100%);max-height:min(760px,calc(100vh - 40px));display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;background:#fff;border-radius:22px;box-shadow:0 30px 80px -20px #04192ccc;overflow:hidden;animation:swu .25s ease}
.phone .swd{width:100%;max-height:92%;border-radius:22px 22px 0 0}
@keyframes swu{from{transform:translateY(24px);opacity:.4}}
@media (prefers-reduced-motion:reduce){.swo,.swd{animation:none}}
.swh{display:flex;align-items:center;gap:12px;padding:16px 18px 10px}.swh .si{width:40px;height:40px;border-radius:50%;background:#e7f4fd;color:#0e7fc0;display:grid;place-items:center;flex:none}
.swh div{flex:1;min-width:0}.swh b{display:block;font-size:17px;line-height:1.2}.swh small{color:#5b6478;font-size:13px}
.swh button{width:40px;height:40px;border:0;border-radius:50%;background:#f2f4f8;cursor:pointer;display:grid;place-items:center;flex:none}
.swg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:0 18px 12px}.swg i{height:5px;border-radius:5px;background:#e3e8f0}.swg i.on{background:linear-gradient(90deg,#0e7fc0,#07bff5)}
.swg span{grid-column:1/-1;font-size:12.5px;color:#5b6478;font-weight:600}
.swb2{overflow-y:auto;padding:4px 18px 18px;display:grid;gap:16px;align-content:start}
.swq{display:grid;gap:8px}.swq>p{font-weight:800;font-size:15px}
.swopts{display:flex;flex-wrap:wrap;gap:8px}
.swopts button{flex:1 1 auto;min-height:44px;border:1.5px solid #d5dce8;background:#fff;border-radius:12px;padding:9px 12px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;text-align:left;display:grid;gap:1px}
.swopts button small{font-weight:500;font-size:12px;color:#5b6478}
.swopts button.on{border-color:#0e7fc0;background:#e7f4fd;box-shadow:inset 0 0 0 1px #0e7fc0}
.swopts button:focus-visible,.swf button:focus-visible,.swh button:focus-visible{outline:3px solid #07bff5;outline-offset:2px}
.swbr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.swbr button{display:grid;place-items:center;gap:4px;padding:14px 8px;text-align:center}
.swm{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:236px;overflow-y:auto;padding:2px}
.phone .swm{grid-template-columns:1fr}
.swsrch{width:100%;font:inherit;font-size:16px;border:1.5px solid #d5dce8;border-radius:12px;padding:10px 12px}
.swwarn{display:flex;gap:10px;padding:12px 14px;border-radius:12px;background:#fff6e0;color:#6b4a00;font-size:13.5px}.swwarn .ic{flex:none;margin-top:1px}
.swoffer{display:grid;gap:4px;padding:18px;border-radius:16px;background:linear-gradient(135deg,#0d1324,#16436b);color:#fff}
.swoffer small{color:#ffffffc0;font-size:13px}.swoffer strong{font-size:34px;font-weight:900;line-height:1.1;color:#7ee2ff}
.swsum{display:grid;gap:8px;padding:14px 16px;border:1px solid #e3e8f0;border-radius:14px;font-size:14px}
.swsum div{display:flex;justify-content:space-between;gap:12px}.swsum span:last-child{white-space:nowrap;font-weight:700}
.swsum .minus span:last-child{color:#127a45}.swsum .tot{border-top:1px dashed #d5dce8;padding-top:8px;font-size:16px}.swsum .tot span:last-child{font-size:22px;font-weight:900;color:#0e7fc0}
.swyou{font-size:13px;color:#5b6478}
.swdone{display:grid;justify-items:center;text-align:center;gap:10px;padding:10px 0}.swdone .ok{width:64px;height:64px;border-radius:50%;background:#e3f7ec;color:#127a45;display:grid;place-items:center}
.swdone h3{font-size:20px}.swdone .ref{font-weight:800;letter-spacing:.04em;background:#f2f4f8;border-radius:8px;padding:4px 10px}
.swdone ol{text-align:left;display:grid;gap:8px;font-size:14px;color:#3a4258;counter-reset:s;list-style:none;padding:0;margin:4px 0 0}.swdone ol li{display:flex;gap:10px}.swdone ol li::before{counter-increment:s;content:counter(s);flex:none;width:22px;height:22px;border-radius:50%;background:#0e7fc0;color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center}
.swf{display:flex;align-items:center;gap:10px;padding:12px 18px;border-top:1px solid #e3e8f0;background:#fbfcfe}
.swf .est{flex:1;min-width:0;font-size:12.5px;color:#5b6478;line-height:1.3}.swf .est b{display:block;font-size:18px;color:#127a45}
.swf button{min-height:46px;border-radius:12px;padding:0 18px;font:inherit;font-weight:800;font-size:14.5px;cursor:pointer;border:0;background:#04192c;color:#fff;display:inline-flex;gap:7px;align-items:center;white-space:nowrap}
.swf button.bk{background:#fff;color:#04192c;border:1.5px solid #d5dce8;padding:0 14px}
.swf button:disabled{opacity:.4;cursor:not-allowed}
.swf .wa{background:#25d366;color:#05301a}
.swx{font-size:12px;color:#5b6478;text-align:center}
`;

export const swapTpl = `<template id="swapTpl"><div class="swo" role="presentation"><div class="swd" role="dialog" aria-modal="true" aria-labelledby="swT">
<div class="swh"><span class="si">${ic("swap", 20, 1.8)}</span><div><b id="swT">Swap my device</b><small class="swfor"></small></div><button type="button" data-sw="close" aria-label="Close">${ic("x", 18)}</button></div>
<div class="swg" aria-hidden="true"><i></i><i></i><i></i><i></i><span class="swsl"></span></div>
<div class="swb2"></div>
<div class="swf"></div>
</div></div></template>`;

// Client code. Runs inside the page's main script block; MODELS and QUESTIONS are inlined.
export const swapJs = `
  const SW_MODELS = ${JSON.stringify(MODELS)};
  const SW_Q = ${JSON.stringify(QUESTIONS)};
  const SW_BRANDS = ${JSON.stringify(BRANDS.map(([b]) => b))};
  const SW_IC = ${JSON.stringify({ check: ic("check", 30, 2.6), warn: ic("shield", 18), chat: ic("chat", 16), right: ic("right", 16), left: ic("left", 16) })};
  const swEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const swValue = (s) => {
    const m = SW_MODELS.find((x) => x[1] === s.model); if (!m) return 0;
    let v = m[2] * (1 + 0.1 * Math.max(0, m[3].indexOf(s.storage)));
    for (const [k, , opts] of SW_Q) { const a = opts.find((o) => o[0] === s.ans[k]); if (a) v *= a[1]; }
    return Math.round(v / 50) * 50;
  };
  // Opens the swap flow for the product page that was clicked. pdp = the design's page, host = where to mount.
  const openSwap = (pdp, host, preset, onDone) => {
    host.querySelector(":scope > .swo")?.remove();
    const node = document.getElementById("swapTpl").content.firstElementChild.cloneNode(true);
    host.appendChild(node);
    const vc = pdp.querySelector(".vc.on[data-p]");
    const phone = (pdp.querySelector("h1")?.textContent || "this phone").trim();
    const version = vc ? vc.querySelector("b").textContent : "";
    const price = Number(pdp.dataset.now) || 0;
    const s = { step: 0, brand: "", model: "", storage: "", ans: {}, how: "Accra branch", q: "" };
    if (preset) { const m = SW_MODELS.find((x) => preset.startsWith(x[1])); if (m) { s.brand = m[0]; s.model = m[1]; s.storage = m[3].find((x) => preset.includes(x)) || m[3][0]; } }
    node.querySelector(".swfor").textContent = "Towards your " + phone + (version ? " " + version : "") + " · " + money(price);
    const body = node.querySelector(".swb2"), foot = node.querySelector(".swf");
    const opt = (group, val, label, hint, on) => '<button type="button" data-g="' + group + '" data-v="' + swEsc(val) + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '">' + swEsc(label) + (hint ? "<small>" + swEsc(hint) + "</small>" : "") + "</button>";
    const close = () => { node.remove(); };
    const ready = [() => !!(s.model && s.storage), () => SW_Q.every(([k]) => s.ans[k]), () => true, () => true];
    const render = () => {
      node.querySelectorAll(".swg i").forEach((g, i) => g.classList.toggle("on", i <= s.step));
      node.querySelector(".swsl").textContent = "Step " + Math.min(s.step + 1, 4) + " of 4 · " + ["Your device", "Its condition", "Your price", "Done"][s.step];
      const v = swValue(s);
      if (s.step === 0) {
        const list = SW_MODELS.filter((m) => m[0] === s.brand && m[1].toLowerCase().includes(s.q.toLowerCase()));
        const m = SW_MODELS.find((x) => x[1] === s.model);
        body.innerHTML = '<div class="swq"><p>What are you swapping?</p><div class="swopts swbr">' + SW_BRANDS.map((b) => opt("brand", b, b, "", s.brand === b)).join("") + "</div></div>" +
          (s.brand ? '<div class="swq"><p>Which model?</p><input class="swsrch" type="search" placeholder="Search ' + swEsc(s.brand) + ' models" value="' + swEsc(s.q) + '" aria-label="Search models"><div class="swopts swm">' + (list.length ? list.map((x) => opt("model", x[1], x[1], "", s.model === x[1])).join("") : '<p class="swyou">No match. Choose the closest, or ask us on WhatsApp.</p>') + "</div></div>" : "") +
          (m ? '<div class="swq"><p>Storage</p><div class="swopts">' + m[3].map((x) => opt("storage", x, x, "", s.storage === x)).join("") + "</div></div>" : "");
      } else if (s.step === 1) {
        body.innerHTML = SW_Q.map(([k, q, opts]) => '<div class="swq"><p>' + swEsc(q) + '</p><div class="swopts">' + opts.map((o) => opt(k, o[0], o[0], o[2], s.ans[k] === o[0])).join("") + "</div></div>").join("") +
          '<div class="swwarn">' + SW_IC.warn + "<span><b>Before you come:</b> sign out of iCloud / Google and turn off Find My. We can't take a locked phone.</span></div>";
      } else if (s.step === 2) {
        const pay = Math.max(0, price - v);
        body.innerHTML = '<div class="swoffer"><small>We would give you about</small><strong>' + money(v) + "</strong><small>for your " + swEsc(s.model) + " " + swEsc(s.storage) + "</small></div>" +
          '<div class="swsum"><div><span>' + swEsc(phone) + (version ? " " + swEsc(version) : "") + "</span><span>" + money(price) + '</span></div><div class="minus"><span>Your ' + swEsc(s.model) + "</span><span>− " + money(v) + '</span></div><div class="tot"><span>You pay</span><span>' + money(pay) + "</span></div></div>" +
          '<div class="swq"><p>How do you want to swap?</p><div class="swopts">' + [["Accra branch", "Opposite Sel Filling Station, UPSA"], ["Kumasi branch", "Ayeduase Gate, KNUST"], ["Pick up from me", "Accra only, GH₵40"]].map((o) => opt("how", o[0], o[0], o[1], s.how === o[0])).join("") + "</div></div>" +
          '<p class="swyou">We hold this price for 7 days. The final price is confirmed after a 10-minute check at the branch. Pay the difference with MoMo, card, bank or cash.</p>';
      } else {
        const ref = "SW-" + String(Math.abs((s.model + s.storage).split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 90000 + 10000);
        body.innerHTML = '<div class="swdone"><span class="ok">' + SW_IC.check + "</span><h3>Swap added to your bag</h3><p>Your " + swEsc(s.model) + " for the " + swEsc(phone) + ". You pay about <b>" + money(Math.max(0, price - v)) + '</b>.</p><span class="ref">Ref ' + ref + "</span><ol><li>Sign out of iCloud / Google and back up your phone.</li><li>" + (s.how === "Pick up from me" ? "We call you to book a pickup time." : "Bring it to the " + swEsc(s.how) + ", Mon – Sat, 9am – 7pm, with your ID.") + "</li><li>We check it in about 10 minutes, then you pay the difference and leave with your new phone.</li></ol></div>";
      }
      const est = s.model ? '<span class="est">Your estimate<b>' + money(v) + "</b></span>" : '<span class="est">Pick your device to see a price</span>';
      foot.innerHTML = s.step === 3
        ? '<span class="est">Questions? WhatsApp 057 227 3425</span><button type="button" data-sw="close">Done</button>'
        : (s.step > 0 ? '<button type="button" class="bk" data-sw="back" aria-label="Back">' + SW_IC.left + "</button>" : "") + est +
          (s.step === 2 ? '<button type="button" class="wa" data-sw="wa">' + SW_IC.chat + " Send photos</button>" : "") +
          '<button type="button" data-sw="next"' + (ready[s.step]() ? "" : " disabled") + ">" + (s.step === 2 ? "Add swap to bag" : "Continue " + SW_IC.right) + "</button>";
    };
    node.addEventListener("click", (e) => {
      if (e.target === node) return close();
      const a = e.target.closest("[data-sw]");
      if (a) {
        const k = a.dataset.sw;
        if (k === "close") { if (s.step === 3 && onDone) onDone(s, swValue(s)); return close(); }
        if (k === "back") s.step = Math.max(0, s.step - 1);
        if (k === "next" && ready[s.step]()) { s.step++; if (s.step === 3 && onDone) onDone(s, swValue(s)); }
        if (k === "wa") { a.textContent = "Opens WhatsApp in the live site"; return; }
        render(); body.scrollTop = 0; (node.querySelector("[data-sw=next]:not(:disabled)") || node.querySelector("[data-sw=close]")).focus(); return;
      }
      const b = e.target.closest("[data-g]"); if (!b) return;
      const g = b.dataset.g, v = b.dataset.v;
      if (g === "brand") { if (s.brand !== v) { s.brand = v; s.model = ""; s.storage = ""; s.q = ""; } }
      else if (g === "model") { s.model = v; s.storage = SW_MODELS.find((x) => x[1] === v)[3][0]; }
      else if (g === "storage") s.storage = v;
      else if (g === "how") s.how = v;
      else s.ans[g] = v;
      const top = body.scrollTop; render(); body.scrollTop = top;
      const same = [...body.querySelectorAll("[data-g]")].find((x) => x.dataset.g === g && x.dataset.v === v); if (same) same.focus({ preventScroll: true });
    });
    node.addEventListener("input", (e) => { if (!e.target.matches(".swsrch")) return; s.q = e.target.value; const pos = e.target.selectionStart; render(); const i = body.querySelector(".swsrch"); i.focus(); i.setSelectionRange(pos, pos); });
    // Keys stay inside the dialog (the page uses arrow keys to switch designs).
    node.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") close(); });
    render();
    node.querySelector("[data-sw=close]").focus();
  };
  // Every swap entry point in every design opens the flow.
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".swl, .swb .btn, [data-swap-open], [data-swap-pop]"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    const pdp = t.closest(".pdp"); if (!pdp) return;
    const host = t.closest(".phone") || document.body;
    const box = t.closest(".swb");
    const preset = box ? box.querySelector(".sw-d").selectedOptions[0].textContent : "";
    openSwap(pdp, host, preset, (s, v) => {
      // Design 03: the swap step shows the trade-in once it's added.
      // Buy it now / Swap & save: a finished swap selects the swap pane and shows what was added.
      if (pdp.querySelector("[data-p-for=swap]")) {
        pdp.dataset.swv = v;
        pdp.querySelectorAll("[data-pane]").forEach((b) => { const on = b.dataset.pane === "swap"; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
        pdp.querySelectorAll("[data-p-for]").forEach((p) => (p.hidden = p.dataset.pFor !== "swap"));
        pdp.querySelectorAll(".js-swdev").forEach((x) => (x.textContent = s.model + " " + s.storage));
        pdp.querySelectorAll(".js-swval").forEach((x) => (x.textContent = money(v)));
        pdp.querySelectorAll(".js-swtag").forEach((x) => (x.textContent = s.model + ": − " + money(v)));
        recalc(pdp);
      }
      if (t.matches("[data-swap-open]")) { const sm = t.querySelector("small"); if (sm) sm.textContent = s.model + " " + s.storage + ": − " + money(v); t.parentElement.querySelectorAll(".vc").forEach((x) => x.classList.toggle("on", x === t)); }
    });
  }, true);
`;
