// German medical bill demo: reads the text, checks each GOÄ line and the total. Everything stays in the browser.
const POINTS = { 1: 80, 3: 150, 5: 80, 7: 160, 8: 260, 250: 40, 651: 253, 3511: 90, 410: 200 }, PER_POINT = 0.0582873;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = s => parseFloat(s.replace(/\./g, '').replace(',', '.')), eur = n => `${n.toFixed(2).replace('.', ',')} €`;
const input = document.getElementById('bill'), out = document.getElementById('bill-out');

document.getElementById('bill-run').addEventListener('click', () => {
  const text = input.value, lines = text.split('\n'), find = re => text.match(re)?.[1].trim() ?? '';
  const items = lines.map(l => l.match(/^\s*\d{2}\.\d{2}\.\d{4}\s+(\d{1,4})\s+(.+?)\s+(\d+,\d+)\s+([\d.]+,\d{2})\s*€?\s*$/)).filter(Boolean).map(m => ({ code: m[1], what: m[2], factor: num(m[3]), sum: num(m[4]) }));
  const total = find(/Rechnungsbetrag\s*:?\s*([\d.]+,\d{2})/), diagnosis = find(/Diagnose\s*:\s*(.+)/), sum = items.reduce((a, i) => a + i.sum, 0);
  const head = [['Provider', lines[0].split('·')[0].trim()], ['Invoice no.', find(/Rechnung\s*Nr\.?\s*([\w\-/]+)/)], ['Invoice date', find(/Rechnungsdatum\s*:\s*([\d.]+)/)], ['Patient', find(/Patient(?:in)?\s*:\s*([^,\n]+)/)], ['Diagnosis (ICD-10)', diagnosis]];
  const high = items.filter(i => i.factor > 2.3).length;
  const checks = [
    [items.length, `${items.length} billing line${items.length === 1 ? '' : 's'} read`],
    total ? [Math.abs(sum - num(total)) < .015, Math.abs(sum - num(total)) < .015 ? `The lines add up to the invoice total, ${eur(sum)}` : `The lines add up to ${eur(sum)}, but the invoice total is ${total} €`] : [false, 'No invoice total found'],
    [!high, high ? `${high} line${high === 1 ? '' : 's'} above the standard factor of 2,3, so a written reason is needed` : 'Every factor is at or below the standard 2,3'],
    [/[A-Z]\d{2}/.test(diagnosis), /[A-Z]\d{2}/.test(diagnosis) ? 'An ICD-10 code is present' : 'No ICD-10 code found'],
  ];
  out.innerHTML = `<dl class="pairs">${head.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || 'Not found')}</dd></div>`).join('')}</dl>
<div class="scroll" tabindex="0" role="region" aria-label="Billing lines"><table class="table"><thead><tr><th>GOÄ</th><th>Service</th><th>Factor</th><th>Amount</th><th>By the fee schedule</th></tr></thead><tbody>${items.map(i => {
    const p = POINTS[i.code], due = p && Math.round(p * PER_POINT * i.factor * 100) / 100, ok = p && Math.abs(due - i.sum) < .015;
    return `<tr><td>${i.code}</td><td>${esc(i.what)}</td><td>${String(i.factor).replace('.', ',')}</td><td>${eur(i.sum)}</td><td class="${p ? (ok ? 'ok' : 'flag') : ''}">${p ? (ok ? 'Correct' : `Should be ${eur(due)}`) : 'Not in this demo'}</td></tr>`;
  }).join('')}</tbody></table></div><ul class="ul">${checks.map(([ok, t]) => `<li class="${ok ? 'ok' : 'flag'}">${ok ? '' : 'Check: '}${esc(t)}</li>`).join('')}</ul>`;
  out.hidden = false;
});
