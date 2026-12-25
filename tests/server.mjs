// Serves dist the way Vercel does: /about gives about.html, compressed. `node tests/server.mjs 4400`
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.wasm': 'application/wasm' };
const root = path.resolve(import.meta.dirname, '../dist');
export const serve = port => new Promise(done => {
  const s = http.createServer((q, a) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const f = [p === '/' ? '/index.html' : p, `${p}.html`].map(x => path.join(root, x)).find(x => x.startsWith(root) && fs.existsSync(x) && fs.statSync(x).isFile());
    const file = f ?? path.join(root, '404.html'), ext = path.extname(file), h = { 'Content-Type': types[ext] ?? 'application/octet-stream' };
    if (p.startsWith('/_astro/')) h['Cache-Control'] = 'public, max-age=31536000, immutable';
    let body = fs.readFileSync(file);
    if (/html|javascript|css|json|svg|xml|plain/.test(h['Content-Type']) && /br/.test(q.headers['accept-encoding'])) { body = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); h['Content-Encoding'] = 'br'; }
    a.writeHead(f ? 200 : 404, h).end(body);
  }).listen(port, () => done(s));
});
if (process.argv[1] === import.meta.filename) await serve(+process.argv[2] || 4400);
