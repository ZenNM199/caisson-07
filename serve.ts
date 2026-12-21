// Local play server for CAISSON 07: serves game/ as plain static files,
// exactly the way any static host would. Development only; the entry
// itself never needs it and the game makes no network request.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = fileURLToPath(new URL('./game/', import.meta.url));
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.ogg': 'audio/ogg',
  '.svg': 'image/svg+xml',
};

createServer(async (req, res) => {
  const wanted = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/');
  const relative = normalize(wanted === '/' ? 'index.html' : wanted.replace(/^\/+/, ''));
  if (relative.startsWith('..')) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(join(gameDir, relative));
    res.writeHead(200, { 'content-type': types[extname(relative)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(8080, () => console.log('CAISSON 07 at http://localhost:8080'));
