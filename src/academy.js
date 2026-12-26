// Builds the course and profession blocks. Used when the site is built, and again in the browser if the Academy's own list differs.
import { COURSES } from './data/courses.js';
import { PROFESSIONS } from './data/professions.js';

export const ACADEMY_URL = 'https://academy.mountech.com.np';
export const slug = t => t.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const list = (xs, cls = 'ul') => `<ul class="${cls}">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;

export const courses = COURSES.map(c => ({ ...c, slug: slug(c.title) }));
export const professions = PROFESSIONS.map(p => ({ ...p, slug: slug(p.t) }));
export const categories = cs => ['All', ...new Set(cs.map(c => c.cat))];

export const courseRow = c => `<details class="acc" name="course" data-cat="${esc(c.cat)}"><summary><span><b>${esc(c.title)}</b><small>${esc(c.cat)}, ${esc(c.hours)} hours</small></span></summary>
<div class="acc-b"><p>${esc(c.method)}</p>${c.instructor ? `<p><b>Instructor:</b> ${esc(c.instructor)}</p>` : ''}
<div class="cols-2 tight">${c.modules.map(m => `<div><h3>${esc(m.title)}</h3>${list(m.topics)}</div>`).join('')}</div>
<p><b>By the end:</b> ${esc(c.achieve)}</p>
<p><a class="go" href="${ACADEMY_URL}/courses/${encodeURIComponent(c.slug)}" target="_blank" rel="noopener">Dates, fees and enrolment in the Academy</a></p></div></details>`;

export const professionCard = p => `<a class="row-link" href="${p.link ? `/academy/${p.link}` : p.id ? `/academy/professions/${p.id}` : `${ACADEMY_URL}/courses/${encodeURIComponent(p.slug)}`}"><h3>${esc(p.t)}</h3><p>${esc(p.short)}</p><span>${p.planned ? 'Planned' : p.mods ? esc(p.hours) : ''}</span></a>`;

export const professionDetail = p => `<div class="split-l"><div>
<h2 class="sub">By the end, participants can</h2>${list(p.out)}
${p.guard.length ? `<h2 class="sub">Rules taught throughout</h2>${list(p.guard)}` : ''}
<p class="small">${p.src}</p></div>
<div><h2 class="sub">${p.mods.length} modules</h2><ol class="mods">${p.mods.map(m => `<li><h3>${esc(m[0])}</h3>${m[1] ? `<span class="small">${esc(m[1])}</span>` : ''}${list(m[2])}${m[3] ? `<p><b>Lab:</b> ${esc(m[3])}</p>` : ''}</li>`).join('')}</ol></div></div>`;

// Planned programmes come after the ones we teach.
export const plannedLast = ps => [...ps.filter(p => !p.planned), ...ps.filter(p => p.planned)];

const parts = t => String(t || '').split(' · ').filter(Boolean);
// The Academy's public list, in the shape used above.
export function fromAcademy(all) {
  return {
    courses: all.filter(c => c.type === 'Masterclass').map(c => ({ slug: c.id, cat: c.category, title: c.title, hours: parseInt(c.duration, 10) || 40, instructor: c.instructor, method: c.details,
      achieve: c.outcomes.join(' '), modules: c.modules.map(m => ({ title: m.title, topics: parts(m.description) })) })),
    professions: all.filter(c => c.type === 'Professional Programme').map(c => {
      const known = professions.find(p => p.slug === c.id);
      return { id: known?.id, planned: known?.planned, slug: c.id, t: c.title, short: c.summary, who: c.details.replace(/^Who it is for:\s*/, ''), hours: c.duration.replace(/ hours?$/, ' h'), level: c.requirements[0] || '',
        out: c.outcomes, guard: known?.guard ?? [], src: known?.src ?? '',
        mods: c.modules.map(m => { const topics = parts(m.description), lab = /^Output: /.test(topics.at(-1) || '') ? topics.pop().slice(8) : ''; return [m.title, known?.mods.find(k => k[0] === m.title)?.[1] ?? '', topics, lab]; }) };
    }),
  };
}
