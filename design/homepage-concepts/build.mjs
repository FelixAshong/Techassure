// Builds index.html: every homepage design in concepts/ behind one chooser.
// Run: node design/homepage-concepts/build.mjs
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const files = readdirSync(path.join(here, "concepts")).filter((f) => f.endsWith(".mjs")).sort();
const concepts = [];
for (const f of files) concepts.push((await import(pathToFileURL(path.join(here, "concepts", f)).href)).default);

const fonts =
  "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&family=Caveat:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=Jost:wght@400;500;600;700&display=swap";

const html = `<meta charset="utf-8">
<title>techassure Homepage Directions</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fonts}">
<style>
/* Chooser chrome. Layout: sticky picker bar, a one-line brief for the chosen direction, then the full-width homepage. */
:root{--c-bg:#F4F5F8;--c-fg:#12141C;--c-mute:#5D6475;--c-line:#DFE2EA;--c-card:#FFFFFF;--c-acc:#640368;--c-acc2:#179DDA;--c-font:"Inter Tight","Helvetica Neue",Arial,sans-serif}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--c-bg:#0E1017;--c-fg:#ECEEF4;--c-mute:#9AA2B6;--c-line:#272B38;--c-card:#161925;--c-acc:#D774E6;--c-acc2:#4FC3F0;color-scheme:dark}}
:root[data-theme="dark"]{--c-bg:#0E1017;--c-fg:#ECEEF4;--c-mute:#9AA2B6;--c-line:#272B38;--c-card:#161925;--c-acc:#D774E6;--c-acc2:#4FC3F0;color-scheme:dark}
*,*::before,*::after{box-sizing:border-box}
table{color:inherit;font:inherit}
body{background:var(--c-bg);color:var(--c-fg);font-family:var(--c-font)}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:10;background:var(--c-card)}
h1,h2,h3,p,figure,dl,dd,ul{margin:0}
img{max-width:100%;display:block}
.chooser{position:sticky;top:env(safe-area-inset-top,0px);z-index:9;background:var(--c-card);border-bottom:1px solid var(--c-line)}
.chooser .in{display:flex;align-items:center;gap:16px;padding-block:10px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.chooser strong{font-size:14px;white-space:nowrap}
.chooser strong span{color:var(--c-mute);font-weight:500}
.picks{display:flex;gap:6px;overflow-x:auto;scrollbar-width:thin;padding-bottom:2px}
.picks a{flex:none;display:flex;gap:6px;align-items:center;border:1px solid var(--c-line);border-radius:999px;padding:7px 12px;font-size:13px;color:var(--c-fg);text-decoration:none;white-space:nowrap}
.picks a b{font-variant-numeric:tabular-nums;color:var(--c-mute);font-weight:600}
.picks a[aria-current="true"]{background:var(--c-fg);color:var(--c-bg);border-color:var(--c-fg)}
.picks a[aria-current="true"] b{color:inherit;opacity:.7}
.picks a:focus-visible,.nav button:focus-visible{outline:2px solid var(--c-acc2);outline-offset:2px}
.brief{background:var(--c-bg);border-bottom:1px solid var(--c-line)}
.brief .in{max-width:1240px;margin:0 auto;display:grid;grid-template-columns:auto 1fr auto;gap:22px;align-items:start;padding-block:18px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.brief .no{font-size:44px;line-height:1;font-weight:700;color:var(--c-acc);font-variant-numeric:tabular-nums}
.brief h2{font-size:22px;letter-spacing:-.01em}
.brief p{color:var(--c-mute);font-size:15px;line-height:1.55;margin-top:6px;max-width:80ch}
.brief .refs{font-size:13px;margin-top:8px;color:var(--c-fg)}
.brief .refs span{color:var(--c-mute)}
.nav{display:flex;gap:6px}
.nav button{border:1px solid var(--c-line);background:var(--c-card);color:var(--c-fg);border-radius:10px;padding:9px 12px;font:inherit;font-size:13px;cursor:pointer}
.concept{overflow:hidden}
@media (max-width:760px){.chooser strong{display:none}.brief .in{grid-template-columns:1fr}.brief .no{font-size:30px}}
${[...new Set(concepts.flatMap((c) => [c.baseCss, c.css]).filter(Boolean))].join("\n")}
</style>
<nav class="chooser" aria-label="Choose a homepage design"><div class="in">
  <strong>techassure <span>· homepage designs</span></strong>
  <div class="picks">${concepts.map((c, i) => `<a href="#${c.id}" data-id="${c.id}"><b>${String(i + 1).padStart(2, "0")}</b>${c.name}</a>`).join("")}</div>
</div></nav>
${concepts
  .map(
    (c, i) => `<div class="brief" data-for="${c.id}" ${i ? "hidden" : ""}><div class="in">
  <div class="no">${String(i + 1).padStart(2, "0")}</div>
  <div><h2>${c.name}</h2><p>${c.why}</p><p class="refs"><span>Built from:</span> ${c.refs.join(" · ")}</p></div>
  <div class="nav"><button type="button" data-step="-1">← Previous</button><button type="button" data-step="1">Next →</button></div>
</div></div>
<section class="concept d${i + 1}" id="view-${c.id}" data-for="${c.id}" aria-label="Design ${i + 1}: ${c.name}" ${i ? "hidden" : ""}>${c.html}</section>`,
  )
  .join("\n")}
<script>
(() => {
  const ids = ${JSON.stringify(concepts.map((c) => c.id))};
  const show = (id, scroll) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll("[data-for]").forEach((el) => (el.hidden = el.dataset.for !== id));
    document.querySelectorAll(".picks a").forEach((a) => {
      const on = a.dataset.id === id;
      a.setAttribute("aria-current", on ? "true" : "false");
      if (on) a.scrollIntoView({ block: "nearest", inline: "center" });
    });
    if (scroll) window.scrollTo({ top: 0 });
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-step]");
    if (b) {
      const cur = ids.indexOf(location.hash.slice(1));
      const next = ids[(Math.max(cur, 0) + Number(b.dataset.step) + ids.length) % ids.length];
      location.hash = next;
    }
    const a = e.target.closest(".concept a[href='#']");
    if (a) e.preventDefault();
  });
  // Hero sliders: arrows (data-go), dots/rail/thumbs (data-to), autoplay only while visible.
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-slider]").forEach((s) => {
    const slides = [...s.querySelectorAll(".slide")];
    let i = 0, timer;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((el, k) => { el.classList.toggle("is-on", k === i); el.inert = k !== i; });
      s.querySelectorAll("[data-to]").forEach((b) => b.setAttribute("aria-current", String(Number(b.dataset.to) === i)));
      start();
    };
    const start = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (!s.closest("[hidden]")) go(i + 1); }, 6000); };
    s.addEventListener("click", (e) => {
      const b = e.target.closest("[data-go],[data-to]");
      if (b) go(b.dataset.to != null ? Number(b.dataset.to) : i + Number(b.dataset.go));
    });
    s.addEventListener("pointerenter", () => clearInterval(timer));
    s.addEventListener("pointerleave", start);
    start();
  });
  // Product tabs.
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (!t) return;
    const box = t.closest("[data-tabs]");
    box.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === t)));
    box.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== t.dataset.tab));
  });
  window.addEventListener("hashchange", () => show(location.hash.slice(1), true));
  show(location.hash.slice(1), false);
})();
</script>
`;

writeFileSync(path.join(here, "index.html"), html);
// Local preview only: the published page is wrapped in a doctype/viewport skeleton by the host.
writeFileSync(path.join(here, "preview.html"), `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head><body style="margin:0">${html}</body></html>`);
console.log(`index.html: ${concepts.length} concepts, ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
