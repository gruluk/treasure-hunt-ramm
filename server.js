// Zero-dependency static server. Any path without a file extension (e.g. /c/abc123) gets index.html.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, sep } from 'node:path';

const root = join(import.meta.dirname, 'public');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};
const send = (res, status, body, type = types['.html']) =>
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-cache' }).end(body);

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = join(root, path.endsWith('/') ? path + 'index.html' : path);
    if (!file.startsWith(root + sep)) return send(res, 403, 'Forbidden');
    try {
      return send(res, 200, await readFile(file), types[extname(file)] ?? 'application/octet-stream');
    } catch {
      if (extname(path)) return send(res, 404, 'Not found');
      return send(res, 200, await readFile(join(root, 'index.html')));
    }
  } catch {
    send(res, 400, 'Bad request');
  }
}).listen(process.env.PORT || 3000, () => console.log(`Listening on ${process.env.PORT || 3000}`));
