// Local dev server that mirrors the live worker: static files from public/, /index.html 307 -> /,
// /api/ai-status and /api/judge (with MOCK_AI=1 to test the AI path without a key).
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const PORT = Number(process.env.PORT) || 3000, MOCK = process.env.MOCK_AI === '1';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
const json = (res, obj, status = 200) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost'), p = decodeURIComponent(u.pathname);
  if (p === '/api/ai-status') return json(res, { ai: MOCK, model: MOCK ? 'mock-ai' : null });
  if (p === '/api/judge') {
    if (req.method !== 'POST') return json(res, { error: 'method' }, 405);
    let body = ''; req.on('data', c => { body += c; if (body.length > 200000) req.destroy(); });
    req.on('end', () => {
      if (!MOCK) return json(res, { ai: false, error: 'AI is not turned on yet. Showing the practice judge.' }, 503);
      let b = {}; try { b = JSON.parse(body); } catch (e) { return json(res, { error: 'bad' }, 400); }
      const inds = (b.roleplay && b.roleplay.indicators) || [];
      const rows = [
        ...inds.map(n => ({ name: n, section: 'Performance indicator', max: 10, score: 80, points: 8, comment: 'Mock AI comment' })),
        ...['Solution: Unique', 'Solution: Practical', 'Solution: Effective'].map(n => ({ name: n, section: 'Solution', max: 8, score: 75, points: 6, comment: 'Mock AI comment' })),
        ...['Critical Thinking', 'Communication', 'Decision Making'].map(n => ({ name: n, section: 'Career competencies', max: 6, score: 78, points: 4.7, comment: 'Mock AI comment' })),
        { name: 'Overall Impression', section: 'Overall impression', max: 8, score: 82, points: 6.6, comment: 'Mock AI comment' }
      ];
      return json(res, { ai: true, model: 'mock-ai', result: { rows, strengths: ['S1', 'S2', 'S3'], fixes: ['F1', 'F2', 'F3'] } });
    });
    return;
  }
  if (p === '/index.html') { res.writeHead(307, { location: '/' }); return res.end(); }
  const full = path.join(ROOT, p === '/' ? 'index.html' : p.replace(/^\/+/, ''));
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(full)] || 'application/octet-stream', 'cache-control': 'no-cache' });
  fs.createReadStream(full).pipe(res);
}).listen(PORT, '0.0.0.0', () => console.log('Blueprint dev server on ' + PORT + (MOCK ? ' (mock AI)' : '')));
