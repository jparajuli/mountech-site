// Run after `npm run build`: node tests/check.mjs
// Every page at three widths, light and dark: accessibility (axe), sideways scrolling, text under 14px, script errors, links.
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { serve } from './server.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const server = await serve(4401), base = 'http://localhost:4401';
const pages = [...fs.readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>https:\/\/mountech\.com\.np([^<]*)/g)].map(m => m[1] || '/').concat('/no-such-page');
const problems = [], links = new Map(), ids = {}, say = (...x) => problems.push(x.join(' | '));
const browser = await chromium.launch(), shots = process.env.SHOTS;

async function visit(path, [w, theme]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 850 }, colorScheme: theme, reducedMotion: 'reduce' }), p = await ctx.newPage(), at = `${path} ${w} ${theme}`;
  await p.route(u => u.hostname !== 'localhost', r => r.abort());
  p.on('pageerror', e => say(at, 'error', e.message));
  p.on('response', r => { if (r.status() >= 400 && !(path === '/no-such-page' && r.url().endsWith(path))) say(at, r.status(), r.url()); });
  await p.goto(base + path, { waitUntil: 'load' });
  for (let y = 0; y < await p.evaluate(() => document.body.scrollHeight); y += 800) { await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(40); }
  await p.waitForLoadState('networkidle');
  const r = await p.evaluate(() => {
    const small = new Set();
    for (const el of document.querySelectorAll('body *')) if ([...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && el.getClientRects().length && parseFloat(getComputedStyle(el).fontSize) < 14) small.add(`${el.tagName}.${el.getAttribute('class')} ${getComputedStyle(el).fontSize}`);
    return { over: document.documentElement.scrollWidth - innerWidth, small: [...small], height: document.body.scrollHeight, links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')), ids: [...document.querySelectorAll('[id]')].map(e => e.id), h1: document.querySelectorAll('h1').length, broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src) };
  });
  if (r.over > 0) say(at, 'scrolls sideways by', r.over);
  if (r.h1 !== 1) say(at, 'h1 count', r.h1);
  r.broken.forEach(s => say(at, 'broken picture', s));
  r.small.forEach(s => say(at, 'text under 14px', s));
  ids[path] = r.ids; r.links.forEach(l => links.set(l, path));
  await p.evaluate(axe);
  for (const v of (await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] }))).violations) say(at, v.impact, v.id, v.nodes.length, v.nodes[0].target.join(' '), (v.nodes[0].failureSummary || '').split('\n')[1]);
  if (shots) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${shots}/${path.slice(1).replaceAll('/', '_') || 'home'}-${w}-${theme}.png`, fullPage: true }); }
  if (w === 390) console.log(path.padEnd(36), r.height);
  await ctx.close();
}
const jobs = pages.flatMap(p => [[1280, 'light'], [390, 'light'], [1280, 'dark'], [320, 'light'], [768, 'light']].map(v => [p, v]));
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) await visit(...j).catch(e => say(j[0], j[1], e.message.split('\n')[0])); }));
for (const [l, from] of links) {
  if (/^(https?:|mailto:)/.test(l)) continue;
  const [path, id] = l.split('#'), to = path || from;
  if (!ids[to]) { if (!(await fetch(base + to)).ok) say('dead link', l, 'on', from); } else if (id && !ids[to].includes(id)) say('no such section', l, 'on', from);
}
await browser.close(); server.close();
console.log(problems.length ? [...new Set(problems)].join('\n') : 'No problems found'); process.exit(problems.length ? 1 : 0);
