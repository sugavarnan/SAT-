const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const recipient = 'srialagunachiammantextile@gmail.com';
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml', '.ttf':'font/ttf', '.woff2':'font/woff2' };
http.createServer((req,res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); return res.end('Bad request'); }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  if (pathname.split('/').some(part => part.startsWith('.') && part.length > 0)) { res.writeHead(403); return res.end('Forbidden'); }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(root + path.sep) || !types[path.extname(file).toLowerCase()]) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file,(err,data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type':types[path.extname(file).toLowerCase()], 'X-Content-Type-Options':'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}).listen(4173,'127.0.0.1',() => console.log('SRI ALAGUNACHIAMMAN TEXTILE running at http://localhost:4173'));
