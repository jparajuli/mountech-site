// The dengue tab: a map and list of districts for next month, how past lists did, and a stock planner.
import * as G from "./dengue-engine.js";
import { sum } from "./engine.js";
import { lines, row, esc, tip } from "./charts.js";
import { MONTHS, MON } from "./text.js";

let J, loading;
export const load = () => J ? Promise.resolve() : loading ||= fetch(new URL("dengue.json", import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => { J = j; }).finally(() => { loading = null; });
export const ready = () => !!J;
export const V = { at: 32, k: 10, view: "last", d: null, cover: "v", plan: { share: 20, kits: 5, fluid: 2, kitStock: 200, fluidStock: 100 } };   // at: the month being forecast, counted from January 2022
const BINS = [1, 10, 50, 200, 1000], bin = v => BINS.filter(b => v >= b).length;
const CLASS = ["b0", "b1", "b2", "b3", "b4", "b5"];

const stock = (e, t, num) => {
  const p = V.plan, people = e[V.cover] * p.share / 100, line = (name, per, have) => { const need = Math.ceil(people * per), buy = Math.max(0, need - have); return `<tr><th scope="row">${t(name)}</th><td data-l="${t("dStock")}">${num(have)}</td><td data-l="${t("dNeed")}">${num(need)}</td><td data-l="${t("qty")}"><b>${buy ? num(buy) : t("none")}</b></td></tr>`; };
  return `<table class="fd-t fd-o"><caption class="fd-cap">${t("dPatients", { n: num(Math.ceil(people)) })}</caption><thead><tr><th>${t("item")}</th><th>${t("dStock")}</th><th>${t("dNeed")}</th><th>${t("qty")}</th></tr></thead><tbody>${line("q_kits", p.kits, p.kitStock)}${line("q_fluid", p.fluid, p.fluidStock)}</tbody></table>`;
};

export function view(ctx) {
  const { root, S, t, num, pct, tile, opt, seg, key, css, add } = ctx, D = J.districts, o = V.at, k = V.k, past = o < J.months, L = S.lang;
  const nm = d => L ? d.ne : d.en, mon = (m, y = true) => `${MONTHS[L][m % 12]}${y ? " " + ctx.digits(2022 + Math.floor(m / 12)) : ""}`;
  const list = G.ranked(D, o).slice(0, k), g = G.growth(D, o), tests = Array.from({ length: J.months - 12 }, (_, i) => i + 12), all = G.month(D, o - 1), sel = V.d ?? list[0], d = D[sel], e = G.expected(g, d.c[o - 1]);
  if (!past) V.view = "last"; const at = V.view === "next" ? o : o - 1;
  const rec = r => G.share(D, tests, k, r), rr = G.rangeRecord(D, tests, k), range = x => `${num(Math.max(0, Math.floor(x.lo)))}–${num(Math.ceil(x.hi))}`;
  const chg = all / Math.max(1, G.month(D, o - 2)), got = past && G.month(D, o) ? G.caught(D, o, k, "last") / G.month(D, o) : 0;
  const tiles = [
    tile(t("dLastM", { m: mon(o - 1, false) }), num(all), chg >= 2 ? t("dTimes", { n: num(chg, chg < 10 ? 1 : 0), m: mon(o - 2, false) }) : `${chg >= 1 ? "+" : "−"}${pct(Math.abs(chg - 1))} ${t("dThan", { m: mon(o - 2, false) })}`),
    tile(t("dFirst"), esc(nm(D[list[0]])), t("dCases", { n: num(D[list[0]].c[o - 1]), m: mon(o - 1, false) })),
    past ? tile(t("dGot", { m: mon(o, false) }), pct(got), t("dGotS", { k: num(k), b: pct(G.caught(D, o, k, "best") / G.month(D, o)) })) : tile(t("dGot", { m: mon(o, false) }), "–", t("dNoFact")),
    tile(t("dRec"), pct(rec("last")), t("dRecS", { k: num(k), n: num(tests.length), b: pct(rec("best")) }))];

  const body = `
  <div class="fd-bar">
    <label>${t("dAt")}<select id="dg-at">${tests.concat(J.months).reverse().map(m => opt(m, t("dAtO", { a: mon(m - 1), b: mon(m, false) }), m === o)).join("")}</select></label>
    <label>${t("dK")}<select id="dg-k">${[5, 10, 15, 20].map(v => opt(v, num(v), v === k)).join("")}</select></label>
    <label>${t("dDist")}<select id="dg-d">${D.map((x, i) => [nm(x), i]).sort((a, b) => a[0].localeCompare(b[0], L ? "ne" : "en")).map(([n, i]) => opt(i, n, i === sel)).join("")}</select></label>
  </div>
  <h3 class="fd-h">${t("dHead", { m: mon(o) })}</h3>
  <div class="fd-tiles">${tiles.join("")}</div>
  <div class="dg-main">
    <section class="fd-card"><div class="fd-ch"><div><h4>${t(V.view === "next" ? "dMapN" : "dMapL", { m: mon(at) })}</h4><p>${t("dMapS", { k: num(k) })}</p></div>${past ? seg("dview", [["last", mon(o - 1, false)], ["next", `${mon(o, false)}: ${t("later")}`]], V.view) : ""}</div>
      <div class="fd-plot" id="dg-map"></div>
      <div class="dg-leg">${CLASS.map((c, i) => `<span><i class="${c}"></i>${i === 0 ? num(0) : i === 5 ? t("dPlus", { n: num(1000) }) : `${num(BINS[i - 1])}–${num(BINS[i] - 1)}`}</span>`).join("")}<span><i class="on"></i>${t("dOn")}</span></div></section>
    <section class="fd-card dg-list"><h4>${t("dList")}</h4><p>${t("dListS", { a: mon(o - 1, false) })}</p>
      <table class="fd-t"><thead><tr><th>${t("dDist")}</th><th>${mon(o - 1, false)}</th><th>${t("dRange", { m: mon(o, false) })}</th>${past ? `<th>${t("later")}</th>` : ""}</tr></thead><tbody>${list.map((i, r) => { const x = D[i], q = G.expected(g, x.c[o - 1]); return `<tr class="${i === sel ? "on" : ""}"><td><button type="button" class="dg-b" data-set="dist" data-v="${i}" aria-pressed="${i === sel}"><span>${num(r + 1)}</span> ${esc(nm(x))}</button></td><td>${num(x.c[o - 1])}</td><td>${q ? range(q) : "–"}</td>${past ? `<td>${num(x.c[o])}</td>` : ""}</tr>`; }).join("")}</tbody></table>
      <p class="fd-fine">${g ? t("dRangeS", { a: num(rr.hit), b: num(rr.n) }) : t("dNoRange")}</p></section>
  </div>
  <div class="fd-two">
    <section class="fd-card"><h4>${esc(nm(d))}</h4><p>${t("dYears")} <span class="fd-legend">${[2022, 2023, 2024].map((y, i) => key(css(["--y3", "--y2", "--y1"][i]), ctx.digits(y))).join("")}</span></p><div class="fd-plot" id="dg-one"></div></section>
    <section class="fd-card"><h4>${t("dNepal")}</h4><p>${t("dYears")} <span class="fd-legend">${[2022, 2023, 2024].map((y, i) => key(css(["--y3", "--y2", "--y1"][i]), ctx.digits(y))).join("")}</span></p><div class="fd-plot" id="dg-all"></div></section>
  </div>
  <section class="fd-card"><div class="fd-ch"><div><h4>${t("dPlan", { d: esc(nm(d)), m: mon(o) })}</h4><p><b class="dg-tag">${t("dExample")}</b> ${t("dPlanS")}</p></div>${e ? `<label class="fd-in">${t("dCover")}<select id="dg-cover">${opt("v", t("dUsual"), V.cover === "v")}${opt("hi", t("dTop"), V.cover === "hi")}</select></label>` : ""}</div>
    ${e ? `<div class="dg-in">${[["share", 1, 100], ["kits", 0, 100], ["fluid", 0, 100], ["kitStock", 0, 1e6], ["fluidStock", 0, 1e6]].map(([n, a, b]) => `<label class="fd-in">${t("p_" + n)}<input type="number" min="${a}" max="${b}" inputmode="decimal" step="any" id="dg-p-${n}" data-plan="${n}" value="${V.plan[n]}"></label>`).join("")}</div>
    ${stock(e, t, num)}` : `<p class="fd-msg">${t(g ? "dFew" : "dNoRange")}</p>`}</section>
  <h3 class="fd-h">${t("trust")}</h3>
  <section class="fd-card"><p>${t("dTrust", { n: num(tests.length), k: num(k) })}</p>
    <table class="fd-err"><caption class="fd-vh">${t("dRec")}</caption><tbody>${["last", "trend", "near", "year", "best"].map(r => `<tr class="${r === "last" ? "on" : ""}"><th scope="row">${t("r_" + r)}${r === "last" ? ` <small>${t("used")}</small>` : ""}</th><td><i style="width:${(rec(r) * 100).toFixed(1)}%"></i></td><td>${pct(rec(r))}</td></tr>`).join("")}</tbody></table>
    <p class="fd-fine">${t("dTrust2")}</p></section>
  <section class="fd-card"><h4>${t("dEach")}</h4><p><span class="fd-legend">${key(css("--fc"), t("dOur"))}${key(css("--muted"), t("r_best"), "dash")}</span></p><div class="fd-plot" id="dg-rec"></div><p class="fd-fine">${t("dEachS", { p: pct(G.share(D, [17], k, "last")) })}</p></section>
  <section class="fd-card"><h4>${t("dLimit")}</h4><ul class="pw-list dg-lim">${["dL1", "dL2", "dL3", "dL4"].map(x => `<li>${t(x)}</li>`).join("")}</ul></section>
  <details class="fd-card fd-det"><summary>${t("table")}</summary><div class="fd-scroll dg-scroll" tabindex="0"><table class="fd-t"><thead><tr><th>${t("dDist")}</th><th>${mon(o - 1)}</th>${past ? `<th>${mon(o)}</th>` : ""}${[0, 1, 2].map(y => `<th>${ctx.digits(2022 + y)}${y === 2 ? "*" : ""}</th>`).join("")}</tr></thead><tbody>${G.ranked(D, o).map(i => D[i]).map(x => `<tr><td>${esc(nm(x))}</td><td>${num(x.c[o - 1])}</td>${past ? `<td>${num(x.c[o])}</td>` : ""}${[0, 1, 2].map(y => `<td>${num(sum(x.c.slice(y * 12, y * 12 + 12)))}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="fd-fine">* ${t("dStar")}</p></details>`;

  const charts = () => {
    const el = id => root.querySelector("#dg-" + id);
    add(() => {
      const box = el("map"), rank = new Map(list.map((i, r) => [i, r + 1])), sc = J.w / box.clientWidth, order = D.map((_, i) => i).sort((a, b) => rank.has(a) - rank.has(b) || (a === sel) - (b === sel)), fs = Math.max(12.5, Math.min(15, 9 + box.clientWidth / 100)) * sc;
      box.innerHTML = `<svg viewBox="-4 -4 ${J.w + 8} ${J.h + 8}" role="img" aria-label="${t(V.view === "next" ? "dMapN" : "dMapL", { m: mon(at) })}. ${t("dList")}: ${esc(list.map(i => nm(D[i])).join(", "))}">${order.map(i => `<path d="${D[i].path}" data-i="${i}" class="${CLASS[bin(D[i].c[at])]}${rank.has(i) ? " on" : ""}${i === sel ? " sel" : ""}"/>`).join("")}${list.map((i, r) => `<text x="${D[i].x}" y="${D[i].y + fs * .35}" font-size="${fs}" stroke-width="${3.5 * sc}">${num(r + 1)}</text>`).join("")}</svg>`;
      const svg = box.firstElementChild;
      svg.onpointermove = svg.onpointerdown = ev => { const i = ev.target.dataset?.i; if (i == null) return tip(box, ""); const x = D[i], b = box.getBoundingClientRect(); tip(box, `<em>${esc(nm(x))}${rank.has(+i) ? ` · ${t("dRank", { n: num(rank.get(+i)) })}` : ""}</em>` + row("", num(x.c[o - 1]), mon(o - 1)) + (past ? row("", num(x.c[o]), `${mon(o)}`) : ""), ev.clientX - b.left, ev.clientY - b.top + 14); };
      svg.onpointerleave = () => tip(box, ""); svg.onclick = ev => { const i = ev.target.dataset?.i; if (i != null) { V.d = +i; ctx.render(true); } };
    });
    const years = (id, c, name) => add(() => { const s = [0, 1, 2].map(y => ({ v: Array.from({ length: 12 }, (_, m) => c[y * 12 + m] ?? null), color: css(["--y3", "--y2", "--y1"][y]), width: 2.25 })); lines(el(id), { n: 12, unit: t("cases"), fmt: v => num(v), height: 240, label: `${name}: ${[0, 1, 2].map(y => `${2022 + y} ${sum(c.slice(y * 12, y * 12 + 12))}`).join(", ")}`, xt: MON[L].map((m, i) => ({ i, t: m })).filter((_, i) => i % 2 === 0), series: s, tipFor: i => `<em>${MONTHS[L][i]}</em>` + [2, 1, 0].map(y => s[y].v[i] == null ? "" : row(s[y].color, num(s[y].v[i]), ctx.digits(2022 + y))).join("") }); });
    years("one", d.c, nm(d)); years("all", Array.from({ length: J.months }, (_, m) => G.month(D, m)), t("dNepal"));
    add(() => { const f = r => tests.map(m => G.share(D, [m], k, r) * 100), a = f("last"), b = f("best"); lines(el("rec"), { n: tests.length, unit: "%", fmt: v => num(v), height: 240, label: t("dEach"), xt: tests.map((m, i) => ({ i, t: m % 12 === 0 ? ctx.digits(2022 + m / 12) : MON[L][m % 12] })).filter((_, i) => i % 3 === 0), series: [{ v: b, color: css("--muted"), dash: 1 }, { v: a, color: css("--fc"), width: 2.5 }], tipFor: i => `<em>${mon(tests[i])}</em>` + row(css("--fc"), pct(a[i] / 100), t("dOur")) + row(css("--muted"), pct(b[i] / 100), t("r_best"), 1) + row("", num(G.month(D, tests[i])), t("cases")) }); });
  };
  return { body, charts };
}
export function change(x) {
  if (x.id === "dg-at") { V.at = +x.value; V.d = null; } else if (x.id === "dg-k") V.k = +x.value; else if (x.id === "dg-d") V.d = +x.value; else if (x.id === "dg-cover") V.cover = x.value;
  else if (x.dataset.plan) { const v = Number(x.value); V.plan[x.dataset.plan] = x.value === "" || !isFinite(v) ? 0 : Math.min(+x.max, Math.max(+x.min, v)); } else return false;
  return true;
}
export const click = (k, v) => { if (k === "dview") V.view = v; else if (k === "dist") V.d = +v; };
