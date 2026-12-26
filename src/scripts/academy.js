// Course filter, and the Academy's current list in place of the built-in one.
import { ACADEMY_URL, fromAcademy, courseRow, professionCard, plannedLast, professionDetail, categories, professions as known } from '../academy.js';

const rows = document.querySelector('[data-courses]'), cards = document.querySelector('[data-professions]'), detail = document.querySelector('[data-profession]');
const filter = document.querySelector('[data-filter]');
const apply = () => { const v = filter.value; for (const r of rows.children) r.hidden = v !== 'All' && r.dataset.cat !== v; };
filter?.addEventListener('change', apply);

// Swap only what changed, so an opened course isn't closed under the reader.
const swap = (el, html) => { const t = document.createElement('div'); t.innerHTML = html; if (t.innerHTML !== el.innerHTML) el.innerHTML = html; };
try {
  const r = await fetch(`${ACADEMY_URL}/api/public/courses`, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const live = fromAcademy((await r.json()).courses);
  if (rows && live.courses.length) {
    const chosen = filter.value, cats = categories(live.courses);
    swap(rows, live.courses.map(courseRow).join(''));
    filter.replaceChildren(...cats.map(c => new Option(c, c)));
    filter.value = cats.includes(chosen) ? chosen : 'All';
    document.querySelector('[data-count]').textContent = live.courses.length;
    apply();
  }
  if (cards && live.professions.length) swap(cards, plannedLast([...live.professions, ...known.filter(p => p.link || (p.planned && !live.professions.some(l => l.slug === p.slug)))]).map(professionCard).join(''));
  const one = detail && live.professions.find(p => p.id === detail.dataset.profession);
  if (one) swap(detail, professionDetail(one));
} catch (e) { console.warn('Showing the built-in course list:', e.message); }

document.querySelector('[data-copy]')?.addEventListener('click', async e => {
  try { await navigator.clipboard.writeText(location.href.split('#')[0]); e.target.textContent = 'Link copied'; } catch { e.target.textContent = 'Copy it from the address bar'; }
});
