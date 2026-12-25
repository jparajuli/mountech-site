// Small SVG charts for the dashboard. Every label that can come from a visitor's file goes through esc().
export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
let uid = 0;
export function ticks(lo, hi, n = 4) {
  const raw = (hi - lo) / n || 1, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].find(k => k * p >= raw) * p, out = [];
  for (let v = Math.ceil(lo / s - 1e-9) * s; v <= hi + s * 1e-6; v += s) out.push(+v.toPrecision(12));
  return out;
}
const W = el => Math.max(260, Math.round(el.clientWidth));
export const tip = (el, html, x, y) => {
  let t = el.querySelector(".fd-tip"); if (!t) { t = document.createElement("div"); t.className = "fd-tip"; el.append(t); }
  if (!html) { t.hidden = true; return; }
  t.hidden = false; t.innerHTML = html;
  const w = t.offsetWidth; t.style.left = Math.max(0, Math.min(el.clientWidth - w, x > el.clientWidth / 2 ? x - w - 14 : x + 14)) + "px"; t.style.top = Math.max(0, y) + "px";
};
export const row = (color, value, label, dash) => `<div class="fd-tr">${color ? `<i style="border-color:${color}${dash ? ";border-top-style:dashed" : ""}"></i>` : "<i></i>"}<b>${value}</b><span>${label}</span></div>`;

// Lines over a shared x. series: {v:[], color, width, dash, dots, label}; bands: {lo:[], hi:[], color}; marks: {i, title}
export function lines(el, { n, series, bands = [], marks = [], split, xt, fmt, tipFor, label, height = 280, zero = true, unit = "", ends = [] }) {
  const w = W(el), h = height, id = ++uid, all = [...series.flatMap(s => s.v), ...bands.flatMap(b => b.hi), ...(zero ? [] : bands.flatMap(b => b.lo))].filter(v => v != null && isFinite(v));
  let lo = zero ? 0 : Math.min(...all), hi = Math.max(...all, lo + 1); if (!zero) { const p = (hi - lo) * .08; lo -= p; } hi += (hi - lo) * .06;
  const yt = ticks(lo, hi), L = Math.max(...yt.map(v => fmt(v).length)) * 7 + 12, R = ends.length ? 52 : 12, T = 22, B = 26;
  const X = i => L + (w - L - R) * (n > 1 ? i / (n - 1) : .5), Y = v => T + (h - T - B) * (1 - (v - lo) / (hi - lo));
  const path = v => { let d = "", on = false; v.forEach((y, i) => { if (y == null) { on = false; return; } d += `${on ? "L" : "M"}${X(i).toFixed(1)} ${Y(y).toFixed(1)}`; on = true; }); return d; };
  const area = b => { const ix = b.hi.map((v, i) => v == null ? -1 : i).filter(i => i >= 0); return ix.length ? "M" + ix.map(i => `${X(i).toFixed(1)} ${Y(b.hi[i]).toFixed(1)}`).join("L") + "L" + ix.reverse().map(i => `${X(i).toFixed(1)} ${Y(Math.max(lo, b.lo[i])).toFixed(1)}`).join("L") + "Z" : ""; };
  let last = -99; const xs = xt.filter(t => X(t.i) - last > t.t.length * 7 + 10 && X(t.i) + t.t.length * 3.5 < w + 4 && (last = X(t.i), true));
  el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" tabindex="0">
    <text class="ax" x="0" y="11">${esc(unit)}</text>
    ${yt.map(v => `<line class="gr${v === 0 ? " base" : ""}" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join("")}
    ${xs.map(t => `<text class="ax" x="${X(t.i)}" y="${h - 6}" text-anchor="middle">${esc(t.t)}</text>`).join("")}
    ${split != null ? `<line class="sp" x1="${X(split)}" x2="${X(split)}" y1="${T}" y2="${h - B}"/>` : ""}
    ${bands.map(b => `<path d="${area(b)}" fill="${b.color}" fill-opacity=".18"/>`).join("")}
    ${series.map(s => s.dots ? s.v.map((v, i) => v == null ? "" : `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${s.color}" class="ring"/>`).join("") : `<path d="${path(s.v)}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2}" stroke-linejoin="round" stroke-linecap="round"${s.dash ? ' stroke-dasharray="5 5"' : ""}${s.fade ? ` stroke-opacity="${s.fade}"` : ""}/>`).join("")}
    ${marks.map(m => `<circle cx="${X(m.i)}" cy="${Y(m.v)}" r="5" class="mk"/>`).join("")}
    ${ends.map(e => `<text class="en" x="${X(e.i) + 7}" y="${Y(e.v) + 4 + (e.dy || 0)}">${esc(e.t)}</text>`).join("")}
    <line class="ch" y1="${T}" y2="${h - B}" visibility="hidden"/></svg>`;
  const svg = el.firstElementChild, ch = svg.querySelector(".ch"); let cur = n - 1;
  const show = i => { cur = i = Math.max(0, Math.min(n - 1, i)); ch.setAttribute("x1", X(i)); ch.setAttribute("x2", X(i)); ch.setAttribute("visibility", "visible"); tip(el, tipFor(i), X(i), T); };
  const hide = () => { ch.setAttribute("visibility", "hidden"); tip(el, ""); };
  svg.onpointermove = svg.onpointerdown = e => show(Math.round((e.clientX - svg.getBoundingClientRect().left - L) / (w - L - R) * (n - 1)));
  svg.onpointerleave = hide; svg.onblur = hide; svg.onfocus = () => { if (svg.matches(":focus-visible")) show(cur); };
  svg.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1, PageUp: -7, PageDown: 7 }[e.key]; if (k) { e.preventDefault(); show(cur + k); } };
}

export function bars(el, { items, fmt, label, height = 220, color, unit = "", rule, tipFor, every = 1, values }) {
  const w = W(el), hi = Math.max(...items.map(d => d.v), 1e-9) * (values ? 1.14 : 1.05), yt = ticks(0, hi, 3), L = Math.max(...yt.map(v => fmt(v).length)) * 7 + 12, T = 22, B = 26, h = height, bw = (w - L - 6) / items.length, Y = v => T + (h - T - B) * (1 - v / hi);
  el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><text class="ax" x="0" y="11">${esc(unit)}</text>
  ${yt.map(v => `<line class="gr${v === 0 ? " base" : ""}" x1="${L}" x2="${w - 6}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join("")}
  ${items.map((d, i) => { const g = Math.min(2, bw * .2), ww = Math.min(bw - g, 64), x = L + bw * i + (bw - ww) / 2, y = Y(d.v), b = Y(0), r = Math.min(4, ww / 2, b - y); return `<path d="M${x} ${b}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + ww - r}Q${x + ww} ${y} ${x + ww} ${y + r}V${b}Z" fill="${d.color || color}"/>${values ? `<text class="en" x="${x + ww / 2}" y="${y - 6}" text-anchor="middle">${fmt(d.v)}</text>` : ""}${i % every ? "" : `<text class="ax" x="${x + ww / 2}" y="${h - 6}" text-anchor="middle">${esc(d.t)}</text>`}<rect data-i="${i}" x="${L + bw * i}" y="${T}" width="${bw}" height="${h - T - B}" fill="transparent"/>`; }).join("")}
  ${(rule || []).map(r => { const x = L + (w - L - 6) * r.at; return `<line class="ru" x1="${x}" x2="${x}" y1="${T - 4}" y2="${h - B}"/><text class="en" x="${x + (r.left ? -5 : 5)}" y="${T + 6}" text-anchor="${r.left ? "end" : "start"}">${esc(r.t)}</text>`; }).join("")}</svg>`;
  const s = el.firstElementChild; s.onpointermove = s.onpointerdown = e => { const i = e.target.dataset?.i; if (i == null) return tip(el, ""); tip(el, tipFor(+i), L + bw * (+i + .5), T); }; s.onpointerleave = () => tip(el, "");
}

// Grid of cells, one hue from light to dark. Each cell also carries its value for screen readers.
export function heat(el, { rows, cols, v, fmt, label, tipFor, showText }) {
  const all = v.flat().filter(x => x != null && isFinite(x)), lo = Math.min(...all), hi = Math.max(...all), flip = document.documentElement.dataset.theme === "dark" ? 56 : 72;  // where number colour changes, for contrast
  el.innerHTML = `<table class="fd-heat" aria-label="${esc(label)}" style="--n:${cols.length}"><thead><tr><td></td>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r, i) => `<tr><th scope="row">${esc(r)}</th>${cols.map((_, j) => { const x = v[i][j]; if (x == null || !isFinite(x)) return "<td></td>"; const p = Math.round((x - lo) / (hi - lo || 1) * 100); return `<td data-r="${i}" data-c="${j}" class="${p > flip ? "dk" : ""}" style="--p:${p}%"><span class="${showText ? "" : "fd-vh"}">${fmt(x)}</span></td>`; }).join("")}</tr>`).join("")}</tbody></table>`;
  const b = el.firstElementChild; b.onpointermove = b.onpointerdown = e => { const c = e.target.closest("td[data-r]"); if (!c) return tip(el, ""); tip(el, tipFor(+c.dataset.r, +c.dataset.c), c.offsetLeft + c.offsetWidth / 2, c.offsetTop + c.offsetHeight + 6); }; b.onpointerleave = () => tip(el, "");
}

export function dots(el, { pts, xl, yl, fmt, fx, label, height = 280, tipFor, color }) {
  const w = W(el), h = height, xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), r = Math.max(...ys) - Math.min(...ys), y0 = Math.min(...ys) - r * .05, y1 = Math.max(...ys) + r * .05, yt = ticks(y0, y1), L = Math.max(...yt.map(v => fmt(v).length)) * 7 + 12, T = 22, B = 42;
  const X = v => L + 6 + (w - L - 18) * (v - x0) / (x1 - x0 || 1), Y = v => T + (h - T - B) * (1 - (v - y0) / (y1 - y0 || 1));
  el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><text class="ax" x="0" y="11">${esc(yl)}</text>${yt.map(v => `<line class="gr" x1="${L}" x2="${w - 6}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join("")}${ticks(x0, x1, 5).map(v => `<text class="ax" x="${X(v)}" y="${h - 24}" text-anchor="middle">${fx(v)}</text>`).join("")}<text class="ax" x="${(L + w) / 2}" y="${h - 5}" text-anchor="middle">${esc(xl)}</text>${pts.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3" fill="${color}" fill-opacity=".45"/>`).join("")}<circle class="pick" r="6" fill="none" stroke-width="2" visibility="hidden"/></svg>`;
  const s = el.firstElementChild, k = s.querySelector(".pick"); s.onpointermove = s.onpointerdown = e => { const b = s.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top; let j = 0, bd = 1e9; pts.forEach((p, i) => { const d = (X(p.x) - mx) ** 2 + (Y(p.y) - my) ** 2; if (d < bd) { bd = d; j = i; } }); if (bd > 1600) { k.setAttribute("visibility", "hidden"); return tip(el, ""); } const p = pts[j]; k.setAttribute("cx", X(p.x)); k.setAttribute("cy", Y(p.y)); k.setAttribute("visibility", "visible"); tip(el, tipFor(j), X(p.x), Y(p.y) + 10); }; s.onpointerleave = () => { k.setAttribute("visibility", "hidden"); tip(el, ""); };
}
