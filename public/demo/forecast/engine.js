// Forecasting for the dashboard. Plain functions, no page access, so they can be tested with node.
// A series is an array of daily values. Dates are whole days since 1 Jan 1970.
export const day = iso => Math.round(Date.parse(iso + "T00:00:00Z") / 864e5);
export const iso = d => new Date(d * 864e5).toISOString().slice(0, 10);
export const dow = d => (d + 4) % 7;              // 0 is Sunday
export const month = d => new Date(d * 864e5).getUTCMonth();
export const year = d => new Date(d * 864e5).getUTCFullYear();
export const sum = a => a.reduce((x, y) => x + y, 0);
export const mean = a => a.length ? sum(a) / a.length : 0;
export function quantile(a, p) {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * p, l = Math.floor(i);
  return s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (i - l);
}
export const median = a => quantile(a, .5);
const clip = x => Math.max(0, x);

// ---- Festivals -------------------------------------------------------------
// Main days in Nepal: tika day and Laxmi Puja. Add each new year when the dates are announced.
export const FESTIVALS = [
  { id: "dashain", before: 14, after: 4, days: ["2019-10-08", "2020-10-26", "2021-10-15", "2022-10-05", "2023-10-24", "2024-10-12", "2025-10-02", "2026-10-21"].map(day) },
  { id: "tihar", before: 6, after: 2, days: ["2019-10-27", "2020-11-14", "2021-11-04", "2022-10-24", "2023-11-12", "2024-10-31", "2025-10-20", "2026-11-08"].map(day) },
];
export function festivalAt(d) {
  for (const f of FESTIVALS) for (const e of f.days) if (d >= e - f.before && d <= e + f.after) return { id: f.id, offset: d - e, day: e };
  return null;
}
// How far sales ran above or below normal on each day around past festivals. Uses only the days it is given.
export function festivalLift(y, start) {
  const out = {};
  for (const f of FESTIVALS) {
    const seen = [];
    for (const e of f.days) {
      const a = e - f.before - start, b = e + f.after - start;
      if (a < 28 || b >= y.length) continue;
      const base = [];                             // the last 28 ordinary days, so Dashain never counts as normal for Tihar
      for (let i = a - 1; i >= 0 && base.length < 28; i--) if (!festivalAt(start + i)) base.push(i);
      const m = mean(base.map(i => y[i]));
      if (m <= 0) continue;
      const wk = Array.from({ length: 7 }, (_, k) => mean(base.filter(i => dow(start + i) === k).map(i => y[i])) || m);
      seen.push(Array.from({ length: b - a + 1 }, (_, i) => y[a + i] / (wk[dow(start + a + i)] || m)));
    }
    if (!seen.length) continue;
    const raw = seen[0].map((_, i) => mean(seen.map(s => s[i])));
    out[f.id] = { years: seen.length, lift: raw.map(x => Math.max(.02, x)) };
  }
  return out;
}
const liftOn = (lift, d) => { const f = festivalAt(d), l = f && lift[f.id]; return l ? l.lift[f.offset + FESTIVALS.find(x => x.id === f.id).before] : 1; };

// ---- Three simple methods and their average --------------------------------
export const repeatWeek = (y, h) => Array.from({ length: h }, (_, k) => y[y.length - 7 + k % 7] ?? 0);

export function smoothing(y, h) {                 // damped Holt-Winters on logs, weekly pattern
  const z = y.slice(-400).map(Math.log1p), n = z.length, phi = .95;
  if (n < 21) return Array(h).fill(mean(y.slice(-7)));
  const l0 = mean(z.slice(0, 7)), s0 = z.slice(0, 7).map(v => v - l0);
  let best = null;
  for (const a of [.05, .12, .25, .45, .7]) for (const b of [0, .03, .12]) for (const g of [.05, .15, .3]) {
    let l = l0, t = 0, e2 = 0; const s = s0.slice();
    for (let i = 7; i < n; i++) {
      const k = i % 7, p = l + phi * t, e = z[i] - p - s[k];
      if (i >= 14) e2 += e * e;
      l = p + a * e; t = phi * t + a * b * e; s[k] += g * (1 - a) * e;
    }
    if (!best || e2 < best.e2) best = { e2, l, t, s };
  }
  const top = Math.max(...z) + 1.5; let f = 0;
  return Array.from({ length: h }, (_, i) => { f += phi ** (i + 1); return clip(Math.expm1(Math.min(top, best.l + f * best.t + best.s[(n + i) % 7]))); });
}

export function theta(y, h) {                     // level plus half the recent straight-line trend
  const z = y.slice(-120).map(Math.log1p), n = z.length;
  if (n < 21) return Array(h).fill(mean(y.slice(-7)));
  const m = mean(z), s = Array.from({ length: 7 }, (_, k) => mean(z.filter((_, i) => i % 7 === k)) - m), d = z.map((v, i) => v - s[i % 7]);
  const xm = (n - 1) / 2; let sxy = 0, sxx = 0;
  d.forEach((v, i) => { sxy += (i - xm) * v; sxx += (i - xm) ** 2; });
  const drift = sxy / sxx / 2; let best = null;
  for (const a of [.1, .2, .35, .5, .7, .9]) {
    let l = d[0], e2 = 0;
    for (let i = 1; i < n; i++) { const e = d[i] - l; e2 += e * e; l += a * e; }
    if (!best || e2 < best.e2) best = { e2, l };
  }
  return Array.from({ length: h }, (_, i) => clip(Math.expm1(best.l + drift * (i + 1) + s[(n + i) % 7])));
}

export const METHODS = ["repeat", "smoothing", "theta", "average"];
export function forecastAll(y, start, h, { festivals = true } = {}) {
  const lift = festivals ? festivalLift(y, start) : {};
  const flat = y.map((v, i) => v / liftOn(lift, start + i)), last = start + y.length;
  const back = a => a.map((v, i) => v * liftOn(lift, last + i));
  const r = back(repeatWeek(flat, h)), s = back(smoothing(flat, h)), t = back(theta(flat, h));
  return { plain: repeatWeek(y, h), repeat: r, smoothing: s, theta: t, average: r.map((v, i) => (v + s[i] + t[i]) / 3), lift };
}

// ---- Weather model for electricity -----------------------------------------
function solve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];[b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; if (f) { for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let v = b[i]; for (let c = i + 1; c < n; c++) v -= A[i][c] * x[c]; x[i] = v / A[i][i]; }
  return x;
}
export function weatherModel(y, start, temps, h, { cold = 16, hot = 21, festivals = true, off = () => 0 } = {}) {
  // temps covers the history and the days being forecast
  const lift = festivals ? festivalLift(y, start) : {}, n = y.length, w = 2 * Math.PI / 365.25;
  const row = i => {
    const d = start + i, T = temps[i], c = Math.max(0, cold - T), H = Math.max(0, T - hot), k = dow(d);
    return [1, i / 365, Math.sin(w * d), Math.cos(w * d), Math.sin(2 * w * d), Math.cos(2 * w * d), c / 10, H / 10, (H / 10) ** 2, off(d), ...[1, 2, 3, 4, 5, 6].map(j => +(j === k))];
  };
  const X = [], z = [];
  for (let i = 0; i < n; i++) { X.push(row(i)); z.push(Math.log(Math.max(1, y[i])) - Math.log(liftOn(lift, start + i))); }
  const p = X[0].length, A = Array.from({ length: p }, () => Array(p).fill(0)), b = Array(p).fill(0);
  X.forEach((r, i) => { for (let j = 0; j < p; j++) { b[j] += r[j] * z[i]; for (let k = 0; k < p; k++) A[j][k] += r[j] * r[k]; } });
  for (let j = 1; j < p; j++) A[j][j] += .05;
  const beta = solve(A, b), fit = r => r.reduce((s, v, j) => s + v * beta[j], 0);
  const e = X.map((r, i) => z[i] - fit(r)); let c0 = 0, c1 = 0;
  for (let i = 1; i < n; i++) { c0 += e[i - 1] ** 2; c1 += e[i] * e[i - 1]; }
  const rho = Math.min(.97, Math.max(0, c1 / c0)), near = mean(e.slice(-3));
  return Array.from({ length: h }, (_, i) => Math.exp(fit(row(n + i)) + near * rho ** (i + 1)) * liftOn(lift, start + n + i));
}
// Temperature ahead: usual for the time of year, moving there from this week's difference.
export const usualTemps = (temps, usual, start, h) => {
  const n = temps.length, doy = d => { const Y = year(d); return Math.min(364, d - day(`${Y}-01-01`)); };
  const gap = mean(Array.from({ length: 3 }, (_, k) => temps[n - 1 - k] - usual[doy(start + n - 1 - k)]));
  return Array.from({ length: h }, (_, i) => usual[doy(start + n + i)] + gap * .75 ** (i + 1));
};

// ---- Testing on the past ---------------------------------------------------
// Stand on earlier dates, forecast with only the data up to then, and compare with what happened.
export function backtest(y, h, run, { step = 7, count = 26, min = 120 } = {}) {
  const out = [];
  for (let o = y.length - h; o >= min && out.length < count; o -= step) out.push({ at: o, actual: y.slice(o, o + h), pred: run(o) });
  return out.reverse();
}
export const totalError = (tests, m) => sum(tests.map(t => Math.abs(sum(t.pred[m]) - sum(t.actual)))) / Math.max(1e-9, sum(tests.map(t => sum(t.actual))));
export const dailyError = (tests, m) => sum(tests.map(t => sum(t.actual.map((a, i) => Math.abs(a - t.pred[m][i]))))) / Math.max(1e-9, sum(tests.map(t => sum(t.actual))));

const ratios = (tests, m, i) => tests.map(t => Math.log((t.actual[i] + 1) / (t.pred[m][i] + 1)));
// "of" says what the range is about: the total of the days (sum) or the highest day (top).
export const top = a => Math.max(...a);
const total = (tests, m, L, of = sum) => tests.map(t => Math.log((of(t.actual.slice(0, L)) + 1) / (of(t.pred[m].slice(0, L)) + 1)));
// A little wider than the raw quantile, because few tests understate the tails.
const span = (r, p) => { const n = r.length, q = Math.min(1, p * (n + 1) / n); return quantile(r.map(Math.abs), q); };
export function band(tests, m, pred, p = .8) {     // daily range from past errors at a similar distance
  return pred.map((v, i) => {
    const r = [i - 1, i, i + 1].filter(k => k >= 0 && k < pred.length).flatMap(k => ratios(tests, m, k)), s = r.length ? span(r, p) : .5;
    return [clip((v + 1) * Math.exp(-s) - 1), (v + 1) * Math.exp(s) - 1];
  });
}
export function totalBand(tests, m, pred, L, of = sum, p = .8) {
  const v = of(pred.slice(0, L)), s = tests.length ? span(total(tests, m, L, of), p) : .5;
  return [clip((v + 1) * Math.exp(-s) - 1), v, (v + 1) * Math.exp(s) - 1];
}
// Were ranges made this way right as often as they claim? Each is built only from tests that had finished by then.
export function coverage(tests, m, h, step, of = sum, p = .8) {
  let hit = 0, n = 0; const wait = Math.ceil(h / step);
  for (let j = 10 + wait - 1; j < tests.length; j++) {
    const [lo, , hi] = totalBand(tests.slice(0, j - wait + 1), m, tests[j].pred[m], h, of, p), a = of(tests[j].actual);
    n++; hit += a >= lo && a <= hi;
  }
  return { hit, n };
}

// ---- Orders ----------------------------------------------------------------
export function order({ y, pred, tests, method, stock, pack, cover, service }) {
  const slow = y.slice(-90).filter(v => v === 0).length > 36; let need;
  if (slow) {                                      // slow sellers: use what really sold in past stretches this long
    const r = y.slice(-240), s = []; for (let i = 0; i + cover <= r.length; i++) s.push(sum(r.slice(i, i + cover)));
    need = quantile(s, service);
  } else {
    const v = sum(pred.slice(0, cover)), r = total(tests, method, cover);
    need = clip((v + 1) * Math.exp(quantile(r, Math.min(1, service * (r.length + 1) / r.length))) - 1);
  }
  const want = Math.max(0, need - stock), qty = Math.ceil(want / pack - 1e-9) * pack;
  let left = stock, out = 0; const rate = slow ? pred.map(() => mean(y.slice(-120))) : pred;
  while (out < rate.length && left >= rate[out]) left -= rate[out++];
  return { slow, need, qty, lasts: out >= rate.length ? null : out };
}

// ---- Describing the past ---------------------------------------------------
export function unusual(y, start) {                // far from the same weekday in the four weeks each side
  const out = [];
  for (let i = 14; i < y.length - 14; i++) {       // needs two weeks on each side, or growth looks unusual
    const near = []; for (let k = -28; k <= 28; k += 7) if (k && y[i + k] != null) near.push(y[i + k]);
    if (near.length < 4) continue;
    const m = median(near), mad = median(near.map(v => Math.abs(v - m))) * 1.4826, s = Math.max(mad, .06 * m, 1);
    if (Math.abs(y[i] - m) > 4.5 * s) out.push({ i, usual: m, festival: festivalAt(start + i) });
  }
  return out;
}
export const rolling = (y, n = 7) => y.map((_, i) => i < n - 1 ? null : mean(y.slice(i - n + 1, i + 1)));
