// Which districts next month? c[district][month] are reported cases; `o` is the month being forecast, and only months before it are used.
import { quantile, sum } from "./engine.js";
const log = v => Math.log1p(v);
export const RULES = {
  last: (D, o) => D.map(d => d.c[o - 1]),
  trend: (D, o) => D.map(d => log(d.c[o - 1]) + .5 * (log(d.c[o - 1]) - log(d.c[o - 2] ?? d.c[o - 1]))),
  near: (D, o) => D.map(d => log(d.c[o - 1]) + .3 * sum(d.nb.map(i => log(D[i].c[o - 1]))) / d.nb.length),
  year: (D, o) => D.map(d => d.c[o - 12]),
  best: (D, o) => D.map(d => d.c[o]),                // hindsight: the most any list could reach
};
// Ties go to the district with more cases so far.
export const ranked = (D, o, rule = "last") => { const s = RULES[rule](D, o), h = D.map(d => sum(d.c.slice(0, o))); return D.map((_, i) => i).sort((a, b) => s[b] - s[a] || h[b] - h[a]); };
export const month = (D, o) => sum(D.map(d => d.c[o]));
export const caught = (D, o, k, rule) => sum(ranked(D, o, rule).slice(0, k).map(i => D[i].c[o]));
export const share = (D, months, k, rule) => sum(months.map(o => caught(D, o, k, rule))) / sum(months.map(o => month(D, o)));

// Expected cases: last month times how much districts usually grew into this time of year, in earlier years only.
export function growth(D, o, min = 5) {
  const r = [];
  for (let i = o - 12; i > 0; i -= 12) for (const j of [i - 1, i, i + 1]) if (j > 0 && j < o) for (const d of D) if (d.c[j - 1] >= min) r.push((d.c[j] + 1) / (d.c[j - 1] + 1));
  return r.length < 20 ? null : { mid: quantile(r, .5), lo: quantile(r, .1), hi: quantile(r, .9), n: r.length };
}
export const expected = (g, last) => g && last >= 5 ? { v: last * g.mid, lo: Math.max(0, (last + 1) * g.lo - 1), hi: (last + 1) * g.hi - 1 } : null;
export function rangeRecord(D, months, k) {
  let hit = 0, n = 0; for (const o of months) { const g = growth(D, o); for (const i of ranked(D, o).slice(0, k)) { const e = expected(g, D[i].c[o - 1]); if (e) { n++; if (D[i].c[o] >= Math.floor(e.lo) && D[i].c[o] <= Math.ceil(e.hi)) hit++; } } } return { hit, n };
}
