/* Draws slides/tech-design.png from the LAYOUT in slides/tech-design.gs, so the picture and the deck never drift.
   Run: node slides/render.js   (needs Playwright with Chromium and internet for the logos) */
const fs = require("fs"), path = require("path"), vm = require("vm");
const { chromium } = require("playwright");
const ctx = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, "tech-design.gs"), "utf8") + "\nthis.L = LAYOUT; this.C = C; this.logo = tdLogo; this.pos = tdLogoPos;", ctx);
const { L, C, logo, pos } = ctx, k = 2, px = (n) => n * k + "px", esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a == null ? 1 : a})`; };
let svg = "";
L.arrows.forEach((a) => { const pts = (a.via ? [a.from, a.via, a.to] : [a.from, a.to]).map((p) => p.map((n) => n * k).join(",")).join(" "); svg += `<polyline points="${pts}" fill="none" stroke="${C.muted}" stroke-width="2.5" marker-end="url(#m)"/>`; });
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;font-family:"Open Sans",Arial,sans-serif} .s{position:relative;width:${px(720)};height:${px(405)};background:#fff;overflow:hidden}
.b{position:absolute;box-sizing:border-box;border-radius:${px(8)};padding:${px(6)} ${px(8)};color:${C.ink};font-size:${px(7.5)};line-height:1.35;white-space:pre-line}
.b strong{display:block;color:${C.navy};font-size:${px(10)};margin-bottom:${px(2)}} .lg{position:absolute;width:${px(18)};height:${px(18)}}
.t{position:absolute;color:${C.navy}} svg{position:absolute;left:0;top:0}
</style><div class="s">
<div class="t" style="left:${px(24)};top:${px(12)};font-size:${px(22)};font-weight:700">${esc(L.title)}</div>
<div class="t" style="left:${px(24)};top:${px(44)};font-size:${px(10)};color:${C.muted}">${esc(L.subtitle)}</div>
${L.boxes.map((b) => `<div class="b" style="left:${px(b.x)};top:${px(b.y)};width:${px(b.w)};height:${px(b.h)};background:${rgba(b.fill, b.alpha)};border:${px(1.25)} ${b.dash ? "dashed" : "solid"} ${b.stroke};text-align:${b.align === "end" ? "right" : "left"}"><strong>${esc(b.title)}</strong>${esc(b.body)}</div>` +
  (b.logos || []).map((d, i) => { const [x, y] = pos(b, i); return `<img class="lg" src="${logo(d)}" style="left:${px(x)};top:${px(y)}">`; }).join("")).join("")}
${L.overlaps.map((o) => `<div class="t" style="left:${px(o.x)};top:${px(o.y)};width:${px(o.w)};font-size:${px(7.5)};font-weight:700;text-align:center;white-space:pre-line">${esc(o.text)}</div>`).join("")}
<svg width="${720 * k}" height="${405 * k}"><defs><marker id="m" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="${C.muted}"/></marker></defs>${svg}</svg>
${L.footer.logos.map((d, i) => `<img src="${logo(d)}" style="position:absolute;left:${px(L.footer.x + i * 18)};top:${px(L.footer.y + 3)};width:${px(14)};height:${px(14)}">`).join("")}
<div class="t" style="left:${px(L.footer.x + L.footer.logos.length * 18 + 4)};top:${px(L.footer.y + 4)};width:${px(326 - L.footer.logos.length * 18)};font-size:${px(7.5)};color:${C.muted}">${esc(L.footer.text)}</div>
</div>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 720 * k, height: 405 * k } });
  await p.setContent(html); await p.waitForLoadState("networkidle");
  await p.locator(".s").screenshot({ path: path.join(__dirname, "tech-design.png") }); await b.close(); console.log("wrote slides/tech-design.png");
})();
