// Customs demo: <div data-customs-demo></div> plus ../citizenship/demo.css, customs.css and this module.
// results.json holds recorded output of the prototype for invented shipments. Nothing is computed or sent here.
const DOCS = { commercial_invoice: "Invoice", packing_list: "Packing list", letter_of_credit: "Letter of Credit" };
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const dot = c => c.replace(/^(\d{4})(\d{2})(\d{2})?$/, (_, a, b, d) => `${a}.${b}${d ? "." + d : ""}`);
const dots = text => esc(text).replace(/(?<![\d.,-])\d{8}(?![\d.,-]*\d)|(?<![\d.,-])\d{6}(?![\d.,-]*\d)/g, dot);
const duty = v => v == null ? "see the tariff" : v === "Free" ? "free" : `${esc(v)}%`;
const button = (key, value, label, on) => `<button type="button" data-${key}="${esc(value)}" aria-pressed="${on}">${esc(label)}</button>`;

function line(n, many) {
  return `<p><b>Nepal line ${dot(n.code)}</b> ${esc(n.description)}${many && n.suggested ? ' <span class="good">Suggested</span>' : ""}<br>
    <span class="cx-small">Import duty ${duty(n.duty_general)}, SAARC ${duty(n.duty_saarc)}. ${esc(n.source)}.</span>${n.note ? `<br><span class="WARNING">${esc(n.note)}</span>` : ""}</p>`;
}

function goods(c) {
  const sure = c.status === "PROPOSED";
  return `<div class="cx-row"><p><b>${esc(c.query)}</b><br>${sure ? `<span class="good">One code proposed</span>, ${esc(c.confidence)} confidence` : '<span class="WARNING">Not enough to decide</span>'}. <span class="cx-small">${esc(c.basis)}</span></p>
    ${c.message ? `<p>${dots(c.message)}</p>` : ""}${c.assumptions.map(a => `<p class="WARNING">${esc(a)}</p>`).join("")}
    ${c.candidates.map(x => `<p><span class="cx-code">${dot(x.hs6)}</span>${esc(x.path.at(-1))}${sure ? `<br><span class="cx-small">${esc(x.why)}</span>` : ""}</p>${sure ? x.lines.map(n => line(n, x.lines.length > 1)).join("") : ""}`).join("")}
    ${c.ruled_out.length ? `<details><summary>${c.ruled_out.length} other ${c.ruled_out.length > 1 ? "codes" : "code"} ruled out, with reasons</summary><ul>${c.ruled_out.map(([h, why]) => `<li><b>${dot(h)}</b> ${esc(why)}</li>`).join("")}</ul></details>` : ""}</div>`;
}

const asked = c => c.questions.map(q => `<p><b>${esc(q.question)}</b></p>`).join("");
const item = (kind, text, more = "") => `<div class="cx-row"><p><span class="${kind}">${{ BLOCKER: "Must be settled", WARNING: "Check" }[kind] || "Note"}</span><br>${dots(text)}</p>${more}</div>`;

function results(s, signed) {
  const flags = s.flags.map(f => item(f.severity, `${f.line_no ? `Line ${f.line_no}: ` : ""}${f.message}`,
    f.expected != null ? `<p class="cx-small">Expected ${esc(f.expected)}, found ${esc(f.actual)}${f.difference ? ` (${esc(f.difference)})` : ""}. ${esc(f.rule_ref)}.</p>` : ""));
  const checks = s.checks.map(c => item(c.severity, `${c.line_no ? `Line ${c.line_no}: ` : ""}${c.message}`, c.authority ? `<p class="cx-small">${esc(c.authority)}</p>` : ""));
  const gate = signed === "done"
    ? `<p><span class="good">Signed by a sample agent.</span> Every open item was answered with a sample note, and these lines went into the draft.</p>
      <div class="cx-table"><table><thead><tr><th>Code</th><th>Goods</th><th>Packages</th><th>Net kg</th><th>Value</th></tr></thead><tbody>${s.signed.rows.map(r => `<tr><td>${dot(r.commodity_code)}</td><td>${esc(r.commercial_description)}</td><td>${r.packages}</td><td>${esc(r.net_weight_kg)}</td><td>${esc(r.item_price)} ${esc(r.currency)}</td></tr>`).join("")}</tbody></table></div>
      <details><summary>Draft XML in the ASYCUDA World layout</summary><pre class="cx-doc" tabindex="0">${esc(s.signed.xml)}</pre></details>
      <p class="cx-small">The draft hasn’t been loaded into a real ASYCUDA system.</p>`
    : signed === "held"
      ? `<p><span class="BLOCKER">Held. Nothing was exported.</span></p><ul>${s.held.map(r => `<li>${dots(r.replace(/^\S+ is unresolved: /, ""))}</li>`).join("")}</ul>${s.signed ? '<button type="button" class="cx-act" data-sign="done">Settle every item, then sign</button>' : "<p>This shipment needs its papers corrected before anyone can sign.</p>"}`
      : `<p>A customs agent has to decide every line and settle every item. See what happens if they don’t.</p><button type="button" class="cx-act" data-sign="held">Sign without deciding anything</button>`;
  return `<h3>Codes</h3>${s.lines.map(c => goods(c) + (c.questions.length ? `<p class="cx-small">It asks:</p>${asked(c)}` : "")).join("")}
    <h3>Invoice, packing list and Letter of Credit compared</h3>${flags.join("") || '<p class="good">The three documents agree.</p>'}
    ${s.unread.map(u => item("WARNING", `${DOCS[u.doc]}${u.line ? `, line ${u.line}` : ""}: ${u.detail}`)).join("")}
    ${checks.length ? `<h3>Permits and code checks</h3>${checks.join("")}` : ""}<h3>Sign-off</h3><div data-gate tabindex="-1">${gate}</div>`;
}

function mount(root, data) {
  const at = { mode: "ship", ship: "02_electronics_import", doc: "commercial_invoice", signed: "", product: "Pashmina shawl", answers: {} };
  function draw() {
    const s = data.samples.find(x => x.id === at.ship);
    let body;
    if (at.mode === "ship") body = `<div class="cx-pick">${data.samples.map(x => button("ship", x.id, x.title, x === s)).join("")}</div>
      <div class="cx-cols"><div><div class="cx-pick">${Object.entries(DOCS).map(([k, v]) => button("doc", k, v, k === at.doc)).join("")}</div><pre class="cx-doc" tabindex="0">${esc(s.texts[at.doc])}</pre></div><div>${results(s, at.signed)}</div></div>`;
    else {
      const c = data.products[at.product][Object.entries(at.answers).sort(([a], [b]) => a < b ? -1 : 1).map(x => x.join("=")).join("&")];
      body = `<div class="cx-pick">${Object.keys(data.products).map(p => button("product", p, p, p === at.product)).join("")}</div>
        <div style="margin-top:20px">${c.questions.map(q => `<p><b>${esc(q.question)}</b></p><div class="cx-pick" style="margin-bottom:16px">${Object.entries(q.options).map(([k, v]) => button("answer", `${q.facet}=${k}`, v, false)).join("")}</div>`).join("")}${goods(c)}
        ${Object.keys(at.answers).length ? '<div class="cx-pick"><button type="button" data-reset="1">Start again</button></div>' : ""}</div>`;
    }
    root.innerHTML = `<div class="cx-pick cx-mode">${button("mode", "ship", "Check a shipment", at.mode === "ship")}${button("mode", "product", "Find a code", at.mode === "product")}</div><div aria-live="polite">${body}</div>`;
  }
  root.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const [key, value] = Object.entries(b.dataset)[0];
    if (key === "answer") { const [f, o] = value.split("="); at.answers = { ...at.answers, [f]: o }; }
    else if (key === "reset") at.answers = {};
    else if (key === "sign") at.signed = value;
    else { at[key] = value; if (key === "ship") at.signed = ""; if (key === "product") at.answers = {}; }
    draw();
    if (key === "sign") root.querySelector("[data-gate]").focus({ preventScroll: true });
    else [...root.querySelectorAll(`[data-${key}]`)].find(x => x.dataset[key] === value)?.focus({ preventScroll: true });
  });
  draw();
}

// The results are fetched once the demo is on screen.
for (const root of document.querySelectorAll("[data-customs-demo]")) {
  root.classList.add("nc", "cx");
  new IntersectionObserver(async (seen, watch) => {
    if (!seen.some(x => x.isIntersecting)) return;
    watch.disconnect();
    try {
      const r = await fetch(new URL("results.json", import.meta.url));
      if (!r.ok) throw new Error(r.status);
      mount(root, await r.json());
    } catch { root.textContent = "The demo couldn’t load. Reload the page to try again."; }
  }, { rootMargin: "400px" }).observe(root);
}
