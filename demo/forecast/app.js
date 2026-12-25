// Forecast dashboard: <div data-forecast></div> plus dash.css and this module. Everything is worked out in the browser.
import * as F from "./engine.js";
import { lines, bars, heat, dots, row, esc } from "./charts.js";
import * as Dg from "./dengue.js";
import { T, MON, BSM, DAY } from "./text.js";

const root = document.querySelector("[data-forecast]");
const S = { tab: "shop", lang: 0, item: -1, at: null, h: 14, range: 365, service: .9, align: "cal", shift: 0, stock: {}, own: null };
let D, draw = [], memo = new Map();
const css = n => getComputedStyle(root).getPropertyValue(n).trim();
const t = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), (T[k] || [k, k])[S.lang]);
const num = (v, dp = 0) => digits(new Intl.NumberFormat("en-IN", { maximumFractionDigits: dp, minimumFractionDigits: dp }).format(v));
const fmt = v => num(v, Math.abs(v) < 10 && v % 1 ? 1 : 0), pct = (v, dp = 0) => num(v * 100, dp) + "%";
const bs = d => { for (const y of Object.keys(D.bs).reverse()) if (d >= D.bs[y][0]) { const m = D.bs[y].findLastIndex(s => d >= s); return { y: +y, m, d: d - D.bs[y][m] + 1 }; } return null; };
const digits = v => S.lang ? String(v).replace(/\d/g, c => "०१२३४५६७८९"[c]) : String(v);
const date = (d, yr = true) => { if (S.lang) { const b = bs(d); if (b) return digits(`${b.d} ${BSM[b.m]}${yr ? " " + b.y : ""}`); } const x = new Date(d * 864e5); return `${x.getUTCDate()} ${MON[0][x.getUTCMonth()]}${yr ? " " + x.getUTCFullYear() : ""}`; };
const weekday = d => S.lang ? DAY[1][F.dow(d)] + "बार" : new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" }).format(new Date(d * 864e5));
const dated = d => `${DAY[S.lang][F.dow(d)]}, ${date(d)}`;
const cached = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };

// ---- The chosen data ---------------------------------------------------------
function source() {
  if (S.tab === "power") return { id: "power", start: D.power.start, y: D.power.peak, unit: t("mw"), kind: "sample", note: t("powerNote"), festivals: true, step: 7, method: "weather", ahead: [7, 14], methods: ["plain", "average", "weather"] };
  const s = S.own || D.shop, priced = s.items.every(i => i.price > 0), one = s.items[S.item];
  const y = one ? one.y : cached("all" + !!S.own, () => s.items[0].y.map((_, k) => F.sum(s.items.map(i => i.y[k] * (priced ? i.price : 1)))));
  return { id: `shop${!!S.own}${S.item}`, start: s.start, y, unit: one ? (S.lang ? t("units") : one.unit || t("units")) : priced ? "NPR" : t("units"), kind: S.own ? "yours" : "sample", note: t(S.own ? "yourNote" : "shopNote"), festivals: true, step: 7, method: "average", ahead: [7, 14, 28], methods: ["plain", "repeat", "smoothing", "theta", "average"], items: s.items, name: one ? (S.lang && one.ne || one.name) : t("all") };
}
const run = (s, y, h, shift = 0) => {
  const p = F.forecastAll(y, s.start, h, { festivals: s.festivals });
  if (s.id === "power") {
    const T0 = D.power.temp.slice(0, y.length), ahead = F.usualTemps(T0, D.power.usual, s.start, h).map(v => v + shift);
    p.weather = F.weatherModel(y, s.start, [...T0, ...ahead], h, { cold: 16, hot: 20 });
  }
  return p;
};
function solveFor(s, h) {
  const end = S.at == null ? s.y.length : Math.min(s.y.length, S.at - s.start + 1);
  return cached([s.id, h, end, S.shift, s.y.length].join(), () => {
    const y = s.y.slice(0, end), pred = run(s, y, h, S.tab === "power" ? S.shift : 0);
    const tests = cached(["tests", s.id, h, end, s.y.length].join(), () => F.backtest(y, h, o => run(s, y.slice(0, o), h), { step: s.step, count: 30, min: Math.min(120, Math.max(42, y.length - h * 4)) }));
    return { end, y, pred, tests, later: s.y.slice(end, end + h) };
  });
}
const presets = s => {
  if (s.id === "power") return [["latest", null], ["pJune", F.day("2025-06-03")], ["pWinter", F.day("2025-01-10")], ["pTihar", F.day("2024-10-27")]];
  if (S.own) return [["latest", null]];
  return [["latest", null], ["beforeDashain", F.day("2026-10-11")], ["beforeTihar", F.day("2026-11-02")]];
};
const xTicks = (d0, n) => {
  const out = []; if (n <= 75) { for (let i = n - 1; i >= 0; i -= 7) out.unshift({ i, t: date(d0 + i, false) }); return out; }
  let prev = null; for (let i = 0; i < n; i++) { const b = S.lang && bs(d0 + i), m = b ? b.m : F.month(d0 + i), y = b ? b.y : F.year(d0 + i); if (prev != null && m !== prev) out.push({ i, t: m === 0 ? digits(y) : b ? BSM[m] : MON[0][m] }); prev = m; }
  const every = n > 800 ? 4 : n > 200 ? 2 : 1; return out.filter(o => /\d|[०-९]/.test(o.t) || every === 1 || out.indexOf(o) % every === 0);
};

// ---- Page --------------------------------------------------------------------
const opt = (v, l, on) => `<option value="${esc(v)}"${on ? " selected" : ""}>${esc(l)}</option>`;
const seg = (key, list, cur) => `<div class="fd-seg" role="group">${list.map(([v, l]) => `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join("")}</div>`;
const tile = (l, v, s, cls = "") => `<div class="fd-tile"><span>${l}</span><strong>${v}</strong><small class="${cls}">${s}</small></div>`;
const card = (id, title, sub, extra = "", cls = "") => `<section class="fd-card ${cls}"><div class="fd-ch"><div><h4>${title}</h4><p>${sub}</p></div>${extra}</div><div class="fd-plot" id="fd-${id}"></div></section>`;
const key = (c, l, k = "") => `<span class="fd-key ${k}"><i style="--c:${c}"></i>${l}</span>`;

const header = () => `<div class="fd-top"><div class="fd-tabs" role="group" aria-label="${t("which")}">${["shop", "power", "dengue"].map(k => `<button type="button" data-set="tab" data-v="${k}" aria-pressed="${S.tab === k}">${t(k)}</button>`).join("")}</div>
    <div class="fd-seg" role="group" aria-label="${t("lang")}"><button type="button" data-set="lang" data-v="0" aria-pressed="${!S.lang}" lang="en">English</button><button type="button" data-set="lang" data-v="1" aria-pressed="${!!S.lang}" lang="ne">नेपाली</button></div></div>`;
function dengue(keep) {
  draw = [];
  if (!Dg.ready()) { root.innerHTML = `${header()}<p class="fd-src" role="status">${t("loading")}</p>`; Dg.load().then(() => { if (S.tab === "dengue") render(); }).catch(e => { console.error(e); if (S.tab === "dengue") root.innerHTML = `${header()}<p class="fd-src">${t("fail")}</p>`; }); return; }
  const fid = keep && focusId(), v = Dg.view({ root, S, t, num, pct, digits, tile, opt, seg, key, css, render, add: f => { draw.push(f); f(); } });
  root.innerHTML = `${header()}<p class="fd-src"><b class="real">${t("real")}</b> ${t("dengueNote")}</p>${v.body}`; root.lang = S.lang ? "ne" : "en"; v.charts(); refocus(fid);
}
const focusId = () => { const f = root.contains(document.activeElement) ? document.activeElement : null; return f && (f.id || f.dataset.set && `[data-set="${f.dataset.set}"][data-v="${f.dataset.v}"]`); };
const refocus = fid => { if (fid) (fid[0] === "[" ? root.querySelector(fid) : document.getElementById(fid))?.focus({ preventScroll: true }); };
function render(keep) {
  if (S.tab === "dengue") return dengue(keep);
  const s = source(); if (!s.ahead.includes(S.h)) S.h = s.ahead[s.ahead.length > 2 ? 1 : 0];
  const h = S.h, R = solveFor(s, h), { y, pred, tests, later, end } = R, p = pred[s.method], d0 = s.start + end, band = F.band(tests, s.method, p);
  const C = { a: css("--act"), f: css("--fc"), m: css("--muted") }; draw = [];
  const unit = s.unit === "NPR" ? S.lang ? "रु." : "NPR" : s.unit, val = v => s.unit === "NPR" ? `${S.lang ? "रु." : "NPR"} ${num(v)}` : `${fmt(v)} ${esc(unit)}`;
  const fid = keep && focusId();

  // headline numbers
  const isP = s.id === "power", of = isP ? F.top : F.sum, [lo, tot, hi] = F.totalBand(tests, s.method, p, h, of), mx = p.indexOf(Math.max(...p)), before = F.sum(y.slice(-h)), cov = F.coverage(tests, s.method, h, s.step, of);
  const fact = later.length ? of(later) : 0, full = later.length === h, inside = fact >= lo && fact <= hi;
  const ch = tot / before - 1, tiles = [];
  if (isP) {
    tiles.push(tile(t("peakIn", { n: num(h) }), val(tot), t("between", { a: num(lo), b: num(hi) })));
    tiles.push(tile(t("busiest"), weekday(d0 + mx), date(d0 + mx)));
  } else {
    tiles.push(tile(t("expected", { n: num(h) }), val(tot), t("between", { a: num(lo), b: num(hi) })));
    tiles.push(tile(t("busiest"), weekday(d0 + mx), `${date(d0 + mx)}, ${val(p[mx])}`));
  }
  if (full) { tiles.push(tile(t("happened"), val(fact), t(inside ? "inR" : "outR"), inside ? "ok" : "no")); }
  else tiles.push(isP ? tile(t("avgPk"), val(F.mean(p)), t("expected", { n: num(h) })) : tile(t("change"), Math.abs(ch) < .005 ? t("same") : `${ch >= 0 ? "+" : "−"}${pct(Math.abs(ch))}`, t("vsLast", { n: num(h) })));
  tiles.push(cov.n >= 5 ? tile(t("track"), `${num(cov.hit)} / ${num(cov.n)}`, t("trackS")) : tile(t("track"), "–", t("few")));

  // past
  const n = Math.min(S.range || y.length, y.length), hy = y.slice(-n), h0 = s.start + end - n, odd = F.unusual(y, s.start).filter(o => o.i >= end - n), prev = y.slice(Math.max(0, end - n - 364), end - 364), yo = end - n - 364 >= 0 && F.sum(prev) > 0 ? F.mean(hy) / F.mean(prev) - 1 : null, hm = hy.indexOf(Math.max(...hy));
  const q = [.1, .5, .9].map(k => F.quantile(hy, k)), fest = odd.filter(o => o.festival).length;
  const htiles = [tile(t(isP ? "avgPk" : "avg"), val(F.mean(hy)), yo == null ? t("noYoy") : `${yo >= 0 ? "+" : "−"}${pct(Math.abs(yo), 1)} ${t("yoy")}`), tile(t("mid"), `${num(q[0])}–${num(q[2])}`, t("midS")), tile(t("top"), val(hy[hm]), dated(h0 + hm)), tile(t("odd"), num(odd.length), s.festivals && fest ? t("oddS", { f: num(fest) }) : t("oddC"))];

  root.innerHTML = `
  ${header()}
  <p class="fd-src"><b class="${s.kind}">${t(s.kind === "yours" ? "yours" : s.kind)}</b> ${s.note}</p>
  <div class="fd-bar">
    ${s.items ? `<label>${t("series")}<select id="fd-item">${opt(-1, t("all"), S.item < 0)}${s.items.map((i, k) => opt(k, S.lang && i.ne || i.name, S.item === k)).join("")}</select></label>` : ""}
    <label>${t("asof")}<select id="fd-at">${presets(s).map(([k, v]) => opt(v ?? "", k === "latest" ? `${t(k)}, ${date(s.start + s.y.length - 1)}` : t(k), v === S.at)).join("")}</select></label>
    <label>${t("ahead")}<select id="fd-h">${s.ahead.map(v => opt(v, num(v), v === h)).join("")}</select></label>
    ${isP ? `<label>${t("whatif")}<select id="fd-shift">${[-4, -2, 0, 2, 4].map(v => opt(v, v ? t(v < 0 ? "colder" : "hotter", { n: num(Math.abs(v)) }) : t("asUsual"), v === S.shift)).join("")}</select></label>` : ""}
  </div>
  <h3 class="fd-h">${t("next")}${s.name ? `<small>${esc(s.name)}</small>` : ""}</h3>
  <div class="fd-tiles">${tiles.join("")}</div>
  ${card("next", t("fc"), `<span class="fd-legend">${key(C.a, t("actual"))}${key(C.f, t("fc"), "dash")}${key(C.f, t("rng"), "rng")}${later.length ? key(C.a, t("later"), "dot") : ""}</span>`)}
  ${isP ? card("hours", t("hours"), t("hoursS")) : ""}
  ${s.items ? orders(s) : ""}
  <div class="fd-hh"><h3 class="fd-h">${t("hist")}</h3>${seg("range", [[90, t("d90")], [365, t("y1")], [0, t("allT")]], S.range)}</div>
  <div class="fd-tiles">${htiles.join("")}</div>
  ${card("daily", t("daily"), t("dailyS"))}
  <div class="fd-two">
    ${card("years", t("years"), `<span class="fd-legend" id="fd-yl"></span>`, s.festivals ? seg("align", [["cal", t("cal")], ["dashain", t("dashain")], ["tihar", t("tihar")]], S.align) : "", "wide")}
    ${isP ? card("heat", t("heatH"), t("heatHS")) : card("heat", t("heat"), t("heatS"))}
    ${card("spread", t("spread"), t("spreadS"))}
    ${isP ? card("temp", t("temp"), t("tempS"), "", "wide") : ""}
  </div>
  <h3 class="fd-h">${t("trust")}</h3>
  <section class="fd-card">${tests.length >= 4 ? `<p>${t("trustS", { n: num(tests.length), h: num(h) })}</p>${errors(s, tests, isP)}<p class="fd-fine">${s.kind === "yours" ? "" : t("trustSample")}</p>` : `<p>${t("few")}</p>`}</section>
  ${s.items ? upload() : ""}
  <details class="fd-card fd-det"><summary>${t("table")}</summary><div class="fd-scroll" tabindex="0"><table class="fd-t"><thead><tr><th>${t("date")}</th><th>${t("low")}</th><th>${t("fc")}</th><th>${t("high")}</th>${later.length ? `<th>${t("later")}</th>` : ""}</tr></thead><tbody>${p.map((v, i) => `<tr><td>${dated(d0 + i)}</td><td>${num(band[i][0])}</td><td><b>${num(v)}</b></td><td>${num(band[i][1])}</td>${later.length ? `<td>${later[i] == null ? "–" : num(later[i])}</td>` : ""}</tr>`).join("")}</tbody></table>
    <table class="fd-t"><thead><tr><th>${t("date")}</th><th>${t("actual")}</th><th>${t("avg7")}</th></tr></thead><tbody>${hy.map((v, i) => i).reverse().slice(0, 400).map(i => `<tr><td>${dated(h0 + i)}</td><td>${num(hy[i])}</td><td>${num(F.mean(y.slice(Math.max(0, end - n + i - 6), end - n + i + 1)))}</td></tr>`).join("")}</tbody></table></div></details>`;
  root.lang = S.lang ? "ne" : "en";

  // charts
  const el = k => root.querySelector("#fd-" + k), add = f => { draw.push(f); f(); };
  add(() => {
    const back = Math.min(el("next").clientWidth < 560 ? 28 : 56, y.length), N = back + h, pad = a => [...Array(back).fill(null), ...a], z = Math.min(...y.slice(-back)) > Math.max(...y.slice(-back)) * .45 && isP;
    lines(el("next"), { n: N, unit, zero: !z, split: back - 1, fmt, label: `${t("fc")}: ${t("expected", { n: h })}, ${val(isP ? p[mx] : tot)}`, xt: xTicks(d0 - back, N),
      bands: [{ lo: pad(band.map(b => b[0])), hi: pad(band.map(b => b[1])), color: C.f }],
      series: [{ v: [...y.slice(-back), ...Array(h).fill(null)], color: C.a }, { v: [...Array(back - 1).fill(null), y[y.length - 1], ...p], color: C.f, dash: 1 }, ...(later.length ? [{ v: pad(later), color: C.a, dots: 1 }] : [])],
      tipFor: i => `<em>${dated(d0 - back + i)}</em>` + (i < back ? row(C.a, val(y[y.length - back + i]), t("actual")) : row(C.f, val(p[i - back]), t("fc"), 1) + row("", `${num(band[i - back][0])}–${num(band[i - back][1])}`, t("rng")) + (later[i - back] != null ? row(C.a, val(later[i - back]), t("later")) : "")) });
  });
  if (isP) add(() => {
    const kind = d => { const f = F.festivalAt(d); return f && Math.abs(f.offset) < 2 ? "f" : F.dow(d) === 6 ? "s" : "w"; }, k = kind(d0), prof = Array(24).fill(0); let c = 0;
    for (let i = end - 1; i > end - 36 && i >= 0; i--) if (kind(s.start + i) === (k === "f" ? "s" : k)) { c++; for (let j = 0; j < 24; j++) prof[j] += D.power.hourly[i * 24 + j] / y[i]; }
    const v = prof.map(x => x / c), m = Math.max(...v);
    bars(el("hours"), { items: v.map((x, i) => ({ t: num(i), v: x / m * p[0] })), fmt, color: C.f, unit, every: 3, height: 200, label: t("hours"), tipFor: i => `<em>${digits(String(i).padStart(2, "0"))}:${digits("00")}, ${dated(d0)}</em>` + row(C.f, val(v[i] / m * p[0]), t("fc")) });
  });
  add(() => { const r = F.rolling(y).slice(-n), o = new Map(odd.map(x => [x.i - end + n, x])); lines(el("daily"), { n, unit, fmt, zero: !isP, label: t("daily"), xt: xTicks(h0, n), marks: odd.map(x => ({ i: x.i - end + n, v: y[x.i] })), series: [{ v: hy, color: C.a, width: 1, fade: .5 }, { v: r, color: C.a, width: 2.5 }], tipFor: i => `<em>${dated(h0 + i)}</em>` + row(C.a, val(hy[i]), t("oneday")) + (r[i] == null ? "" : row(C.a, val(r[i]), t("avg7"))) + (o.has(i) ? row("", val(o.get(i).usual), t("usual")) : "") }); });
  add(() => {
    let ys = [], N, xt, off = 0, sub; const steps = [css("--y1"), css("--y2"), css("--y3"), css("--y4")];
    if (S.align === "cal" || !s.festivals) {
      const r = F.rolling(y), by = {}; r.forEach((v, i) => { const d = s.start + i, Y = F.year(d); (by[Y] ||= Array(366).fill(null))[d - F.day(`${Y}-01-01`)] = v; });
      ys = Object.entries(by).filter(([, v]) => v.filter(x => x != null).length > 14).map(([k, v]) => ({ k: digits(k), v })); N = 366; xt = MON[S.lang].map((m, i) => ({ i: F.day(`2024-${String(i + 1).padStart(2, "0")}-01`) - F.day("2024-01-01") + 4, t: m })).filter((_, i) => i % 2 === 0); sub = t("yearsS");
    } else {
      const f = F.FESTIVALS.find(x => x.id === S.align); off = -28; N = 43;
      ys = f.days.filter(e => e - 28 >= s.start && e < s.start + end).map(e => ({ k: digits(F.year(e)), v: Array.from({ length: N }, (_, i) => y[e - 28 + i - s.start] ?? null) })); xt = [-28, -21, -14, -7, 0, 7, 14].map(o => ({ i: o + 28, t: o === 0 ? t(S.align === "dashain" ? "tikaD" : "lpD") : (o > 0 ? "+" : "−") + num(Math.abs(o)) })); sub = t("yearsF", { f: t(S.align === "dashain" ? "tikaD" : "lpD") });
    }
    ys = ys.slice(-4); const col = i => steps[ys.length - 1 - i];
    el("yl").innerHTML = `${sub} ${ys.map((s, i) => key(col(i), s.k)).join("")}`;
    if (!ys.length) { el("years").innerHTML = `<p class="fd-fine">${t("noYoy")}</p>`; return; }
    lines(el("years"), { n: N, unit, fmt, zero: !isP, label: t("years"), xt, split: off ? 28 : null, series: ys.map((s, i) => ({ v: s.v, color: col(i), width: i === ys.length - 1 ? 2.75 : 2 })), tipFor: i => `<em>${off ? (i === 28 ? xt[4].t : `${i > 28 ? "+" : "−"}${num(Math.abs(i - 28))}`) : `${new Date((F.day("2024-01-01") + i) * 864e5).getUTCDate()} ${MON[S.lang][F.month(F.day("2024-01-01") + i)]}`}</em>` + [...ys].reverse().map((s, j) => s.v[i] == null ? "" : row(col(ys.length - 1 - j), val(s.v[i]), s.k)).join("") });
  });
  if (el("heat")) add(() => {
    const wide = el("heat").clientWidth > 520;
    if (isP) { const v = Array.from({ length: 12 }, () => Array.from({ length: 24 }, () => [])); y.forEach((_, i) => { const m = F.month(s.start + i); for (let j = 0; j < 24; j++) v[m][j].push(D.power.hourly[i * 24 + j]); }); const g = v.map(r => r.map(F.mean)); heat(el("heat"), { rows: MON[S.lang], cols: Array.from({ length: 24 }, (_, i) => i % 3 ? "" : num(i)), v: g, fmt, label: t("heatH"), tipFor: (r, c) => `<em>${MON[S.lang][r]}, ${digits(String(c).padStart(2, "0"))}:${digits("00")}</em>` + row("", val(g[r][c]), t("avg")) }); return; }
    const g = Array.from({ length: 7 }, () => Array.from({ length: 12 }, () => [])), m = F.mean(y); y.forEach((v, i) => g[F.dow(s.start + i)][F.month(s.start + i)].push(v)); const v = g.map(r => r.map(a => a.length ? F.mean(a) / m * 100 : null));
    heat(el("heat"), { rows: DAY[S.lang], cols: MON[S.lang].map((m, i) => wide ? m : S.lang ? i % 2 ? "" : m : m[0]), v, fmt: x => num(x), showText: wide, label: t("heat"), tipFor: (r, c) => `<em>${DAY[S.lang][r]}, ${MON[S.lang][c]}</em>` + row("", num(v[r][c]), t("heat")) + row("", val(v[r][c] / 100 * m), t("avg")) });
  });
  add(() => {
    const a = Math.min(...hy), b = Math.max(...hy), K = Math.min(18, Math.max(4, Math.ceil(b - a + 1))), w = (b - a) / K || 1, c = Array(K).fill(0); hy.forEach(v => c[Math.min(K - 1, Math.floor((v - a) / w))]++); const at = v => Math.min(1, Math.max(0, (v - a) / (b - a || 1)));
    bars(el("spread"), { items: c.map((v, i) => ({ t: num(a + w * i), v })), fmt, color: C.a, unit: t("daysN"), height: 260, every: Math.ceil(K / 4), label: `${t("spread")}: ${t("mid")} ${num(q[0])}–${num(q[2])}`, rule: [{ at: at(q[1]), t: `${t("mdn")} ${num(q[1])}`, left: at(q[1]) > .6 }], tipFor: i => `<em>${num(a + w * i)}–${num(a + w * (i + 1))} ${esc(unit)}</em>` + row(C.a, num(c[i]), t("daysN")) });
  });
  if (isP) add(() => { const tt = D.power.temp.slice(end - n, end), pts = hy.map((v, i) => ({ x: tt[i], y: v })); dots(el("temp"), { pts, xl: t("tempX"), yl: unit, fmt, fx: v => num(v), color: C.a, label: t("tempS"), tipFor: i => `<em>${dated(h0 + i)}</em>` + row(C.a, val(pts[i].y), `${num(pts[i].x, 1)}°C`) }); });
  refocus(fid);
}

function errors(s, tests, daily) {
  const e = s.methods.map(m => ({ m, v: (daily ? F.dailyError : F.totalError)(tests, m) })), hi = Math.max(...e.map(x => x.v));
  return `<table class="fd-err"><caption class="fd-vh">${t("err")}</caption><tbody>${e.map(x => `<tr class="${x.m === s.method ? "on" : ""}"><th scope="row">${t(x.m)}${x.m === s.method ? ` <small>${t("used")}</small>` : ""}</th><td><i style="width:${(x.v / hi * 100).toFixed(1)}%"></i></td><td>${pct(x.v, 1)}</td></tr>`).join("")}</tbody></table>`;
}

// ---- Orders ------------------------------------------------------------------
const REVIEW = 7;
function plan(s) {
  return s.items.map((it, k) => {
    const src = { id: `it${!!S.own}${k}`, start: s.start, y: it.y, festivals: true, step: 7, method: "average" }, cover = Math.min(21, (it.lead || 3) + REVIEW), r = solveFor(src, 21), stock = S.stock[k] ?? it.stock ?? 0;
    return { k, it, stock, cover, lead: it.lead || 3, ...F.order({ y: r.y, pred: r.pred.average, tests: r.tests, method: "average", stock, pack: it.pack || 1, cover, service: S.service }) };
  });
}
function orders(s) {
  const P = plan(s), priced = s.items.every(i => i.price > 0), tot = F.sum(P.map(o => o.qty * (o.it.price || 0)));
  return `<section class="fd-card"><div class="fd-ch"><div><h4>${t("orders")}</h4><p>${t("ordersSub", { n: num(REVIEW) })}</p></div><label class="fd-in">${t("service")}<select id="fd-service">${[[.8, "s80"], [.9, "s90"], [.95, "s95"]].map(([v, l]) => opt(v, t(l), v === S.service)).join("")}</select></label></div>
  <table class="fd-t fd-o"><thead><tr><th>${t("item")}</th><th>${t("stock")}</th><th>${t("lasts")}</th><th>${t("need")}</th><th>${t("qty")}</th>${priced ? `<th>${t("cost")}</th>` : ""}</tr></thead><tbody>
  ${P.map(o => { const nm = S.lang && o.it.ne || o.it.name, late = o.lasts != null && o.lasts < o.lead; return `<tr><th scope="row">${esc(nm)}${o.slow ? `<small>${t("slow")}</small>` : ""}</th><td data-l="${t("stock")}"><input type="number" min="0" inputmode="numeric" id="fd-st${o.k}" data-stock="${o.k}" value="${o.stock}" aria-label="${t("stock")}: ${esc(nm)}"></td><td data-l="${t("lasts")}">${o.lasts == null ? t("more", { n: num(21) }) : o.lasts === 0 ? t("day0") : o.lasts === 1 ? t("day1") : t("days", { n: num(o.lasts) })}${late ? `<small class="no">${t("late")}</small>` : ""}</td><td data-l="${t("need")}">${num(Math.ceil(o.need))}</td><td data-l="${t("qty")}"><b>${o.qty ? num(o.qty) : t("none")}</b></td>${priced ? `<td data-l="${t("cost")}">${o.qty ? num(o.qty * o.it.price) : "–"}</td>` : ""}</tr>`; }).join("")}</tbody></table>
  <div class="fd-foot">${priced ? `<span>${t("totalO")}: <b>${S.lang ? "रु." : "NPR"} ${num(tot)}</b></span>` : "<span></span>"}<button type="button" class="fd-btn" data-do="orders">${t("dl")}</button></div></section>`;
}
const save = (name, rows) => { const cell = v => { v = String(v); if (/^[=+@\t\r-]/.test(v) && isNaN(v)) v = "'" + v; return /[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v; }, a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e3); };

// ---- A visitor's own file ----------------------------------------------------
let msg = "";
const upload = () => `<section class="fd-card fd-up"><h4>${t("up")}</h4><p>${t("upS")}</p><div class="fd-foot"><label class="fd-btn">${t("pick")}<input type="file" id="fd-file" accept=".csv,.tsv,.txt,text/csv" class="fd-vh"></label><button type="button" class="fd-btn plain" data-do="template">${t("tmpl")}</button>${S.own ? `<button type="button" class="fd-btn plain" data-do="sample">${t("back")}</button>` : ""}</div><p class="fd-msg" role="status">${esc(msg)}</p></section>`;
const say = (en, ne) => { throw Object.assign(new Error(en), { ne }); };
export function parseSales(text, bsTable) {
  text = text.replace(/^\ufeff/, "").replace(/[०-९]/g, c => c.charCodeAt() - 0x966); const first = text.split(/\r?\n/, 1)[0], sep = ["\t", ";", ","].find(c => first.includes(c)) || ",", rows = []; let r = [""], q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { r[r.length - 1] += c; i++; } else q = false; } else r[r.length - 1] += c; } else if (c === '"') q = true; else if (c === sep) r.push(""); else if (c === "\n") { rows.push(r); r = [""]; } else if (c !== "\r") r[r.length - 1] += c; }
  if (r.length > 1 || r[0]) rows.push(r);
  const head = (rows.shift() || []).map(x => x.trim().toLowerCase()), col = (...n) => head.findIndex(x => n.some(k => x === k || x.startsWith(k + " ") || x.startsWith(k + "("))), ix = { d: col("date", "miti", "मिति"), p: col("product", "item", "name", "सामान"), q: col("quantity", "qty", "units", "परिमाण"), pr: col("price", "rate", "मूल्य", "दर"), st: col("stock", "स्टक") };
  if (ix.d < 0 || ix.q < 0) say("The first row needs the column names date, product and quantity.", "पहिलो पङ्क्तिमा date, product र quantity नाम चाहिन्छ।");
  const by = new Map(); let bad = 0, a = 1e9, z = -1e9;
  rows.forEach((c, i) => {
    if (c.every(x => !x.trim())) return; const m = /^\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(c[ix.d] || ""), n = Number(String(c[ix.q] ?? "").replaceAll(",", "").trim() || NaN); let d = NaN;
    if (m) { const Y = +m[1], M = +m[2], X = +m[3]; if (Y >= 2060) { const s = bsTable[Y]?.[M - 1], e = bsTable[Y]?.[M] ?? bsTable[Y + 1]?.[0]; if (s != null && X >= 1 && s + X - 1 < (e ?? s + 32)) d = s + X - 1; } else { const u = new Date(Date.UTC(Y, M - 1, X)); if (u.getUTCMonth() === M - 1 && Y > 1999) d = u / 864e5; } }
    if (!isFinite(d) || !isFinite(n)) { bad++; return; }
    const nm = (ix.p < 0 ? "Sales" : c[ix.p] || "").trim().slice(0, 80) || "Sales", o = by.get(nm) || by.set(nm, { name: nm, m: new Map(), last: -1e9 }).get(nm); o.m.set(d, (o.m.get(d) || 0) + n); a = Math.min(a, d); z = Math.max(z, d);
    if (d >= o.last) { o.last = d; const g = k => { const v = Number(String(c[k] ?? "").replaceAll(",", "")); return k >= 0 && c[k]?.trim() && isFinite(v) && v >= 0 ? v : null; }; o.price = g(ix.pr) ?? o.price; o.stock = g(ix.st) ?? o.stock; }
  });
  const used = rows.length - bad; if (!by.size) say("No rows could be read. Write dates as 2026-12-24 or 2083-09-09.", "कुनै पङ्क्ति पढ्न सकिएन। मिति 2026-12-24 वा 2083-09-09 जसरी लेख्नुहोस्।");
  const n = z - a + 1; if (n < 56) say(`This file covers only ${n} day${n === 1 ? "" : "s"}. At least 56 days (8 weeks) are needed.`, `यो फाइलमा ${n} दिन मात्र छ। कम्तीमा ५६ दिन (८ हप्ता) चाहिन्छ।`); if (n > 5500) say("This file covers more than 15 years. Check the dates.", "यो फाइल १५ वर्षभन्दा लामो छ। मिति जाँच्नुहोस्।");
  let items = [...by.values()].map(o => { const y = Array(n).fill(0); o.m.forEach((v, d) => y[d - a] = Math.max(0, v)); return { name: o.name, price: o.price, stock: o.stock ?? 0, pack: 1, lead: 3, y }; }).filter(i => F.sum(i.y) > 0).sort((p, q) => F.sum(q.y) * (q.price || 1) - F.sum(p.y) * (p.price || 1));
  if (!items.length) say("Every quantity in this file is zero.", "यो फाइलका सबै परिमाण शून्य छन्।"); const total = items.length; items = items.slice(0, 40); return { start: a, items, bad, used, total };
}
async function read(file) {
  try {
    if (file.size > 25e6) say("This file is larger than 25 MB.", "यो फाइल २५ एमबीभन्दा ठूलो छ।");
    const r = parseSales(await file.text(), D.bs); S.own = r; S.item = -1; S.at = null; S.stock = {}; memo.clear();
    msg = S.lang ? `${num(r.used)} पङ्क्ति पढियो, ${num(r.items.length)} सामान।${r.bad ? ` ${num(r.bad)} पङ्क्ति मिति वा परिमाण नमिलेकाले छोडियो।` : ""}${r.total > 40 ? " धेरै बिक्ने ४० सामान मात्र देखाइएको छ।" : ""}` : `Read ${num(r.used)} rows and ${num(r.items.length)} products.${r.bad ? ` Skipped ${num(r.bad)} row${r.bad === 1 ? "" : "s"} with an unreadable date or quantity.` : ""}${r.total > 40 ? " Showing the 40 best sellers." : ""}`;
  } catch (e) { msg = S.lang && e.ne || e.message; }
  render();
}

// ---- Events ------------------------------------------------------------------
// Links elsewhere on the site can open a tab: <a href="#forecast" data-dash="dengue">
document.addEventListener("click", e => { const v = e.target.closest?.("[data-dash]")?.dataset.dash; if (v && v !== S.tab) { Object.assign(S, { tab: v, at: null, item: -1, shift: 0, align: "cal" }); if (D) render(); } });
root?.addEventListener("click", e => {
  const b = e.target.closest("[data-set],[data-do]"); if (!b) return; const k = b.dataset.set, v = b.dataset.v;
  if (k === "tab" && v !== S.tab) Object.assign(S, { tab: v, at: null, item: -1, shift: 0, align: "cal", h: v === "power" ? 7 : 14 }); else if (k === "lang") { S.lang = +v; msg = ""; } else if (k === "range") S.range = +v; else if (k === "align") S.align = v; else Dg.click(k, v);
  if (k) return render(true);
  const a = b.dataset.do, s = S.own || D.shop;
  if (a === "sample") { S.own = null; S.stock = {}; S.item = -1; msg = ""; memo.clear(); render(); }
  if (a === "template") { const n = s.items[0].y.length, out = [["date", "product", "quantity", "price", "stock"]]; for (let i = Math.max(0, D.shop.items[0].y.length - 120); i < D.shop.items[0].y.length; i++) D.shop.items.slice(0, 4).forEach(p => out.push([F.iso(D.shop.start + i), p.name, p.y[i], p.price, p.stock])); save("sample-sales.csv", out); }
  if (a === "orders") save("order-list.csv", [["Product", "In stock", "Sales to cover", "Order", "Order value at selling price (NPR)"], ...plan({ ...s, start: s.start }).map(o => [o.it.name, o.stock, Math.ceil(o.need), o.qty, o.it.price ? o.qty * o.it.price : ""])]);
});
root?.addEventListener("change", e => {
  const x = e.target, v = x.value;
  if (x.id === "fd-item") S.item = +v; else if (x.id === "fd-at") S.at = v === "" ? null : +v; else if (x.id === "fd-h") S.h = +v; else if (x.id === "fd-shift") S.shift = +v; else if (x.id === "fd-service") S.service = +v; else if (x.dataset.stock) S.stock[x.dataset.stock] = Math.max(0, Math.round(+v) || 0); else if (x.id === "fd-file") { if (x.files[0]) read(x.files[0]); return; } else if (!Dg.change(x)) return;
  setTimeout(() => render(true));                 // after focus has moved on, so it can be put back
});

// Published Laxmi Puja peaks, for the section under the dashboard
const lp = document.querySelector("[data-lp-chart]"), LP = [[2022, 1305], [2023, 1438], [2024, 1602], [2025, 1650], [2026, 1813]];
const drawLp = () => { if (!lp?.clientWidth) return; const c = getComputedStyle(lp).getPropertyValue("--act").trim(); bars(lp, { items: LP.map(([y, v]) => ({ t: String(y), v })), fmt: v => new Intl.NumberFormat("en-IN").format(v), color: c, unit: "MW", height: 250, values: true, label: "Peak demand on Laxmi Puja evening: " + LP.map(x => x.join(", ")).join("; "), tipFor: i => `<em>Laxmi Puja ${LP[i][0]}</em>` + row(c, LP[i][1].toLocaleString("en-IN") + " MW", "peak demand") }); };

// Nothing loads until the page is opened: this block has no width while it is hidden.
let started = false, width = 0;
async function start() {
  started = true;
  try { const r = await fetch(new URL("data.json", import.meta.url)); if (!r.ok) throw 0; D = await r.json(); const H = D.power.hourly; D.power.peak = Array.from({ length: H.length / 24 }, (_, i) => Math.max(...H.slice(i * 24, i * 24 + 24))); render(); }
  catch (e) { console.error(e); started = false; root.innerHTML = `<p>${t("fail")}</p>`; }
}
if (root) {
  new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (!w) return; if (!started) { width = w; start(); drawLp(); return; } if (w !== width) { width = w; if (D) draw.forEach(f => f()); drawLp(); } }).observe(root);
  const redo = () => { if (D && root.clientWidth) { render(true); drawLp(); } };
  new MutationObserver(redo).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); matchMedia("(prefers-color-scheme:dark)").addEventListener("change", redo);
}
