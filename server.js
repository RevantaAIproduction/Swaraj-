import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const publicRoot = path.join(projectRoot, 'public');
const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.jsx': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.ttf': 'font/ttf', '.svg': 'image/svg+xml'
};

export function createApp() {
  return http.createServer(async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      let file;
      if (pathname === '/' || pathname.endsWith('.html')) file = path.join(projectRoot, 'index.html');
      else if (pathname.startsWith('/src/')) file = path.resolve(projectRoot, '.' + pathname);
      else {
        file = path.resolve(publicRoot, '.' + pathname);
        if (!file.startsWith(publicRoot + path.sep)) { response.writeHead(403).end(); return; }
      }
      if (!file.startsWith(projectRoot + path.sep)) { response.writeHead(403).end(); return; }
      const data = await readFile(file);
      response.writeHead(200, {
        'Content-Type': contentTypes[path.extname(file)] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Cache-Control': 'no-cache'
      });
      response.end(request.method === 'HEAD' ? undefined : data);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });
}
