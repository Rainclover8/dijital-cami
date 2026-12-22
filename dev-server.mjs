// Yerel geliştirme sunucusu: statik dosyalar + /api/cemaat WebSocket
// Çalıştır: npm run dev  →  http://localhost:5173
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { attach } from './lib/relay.js';

const KOK = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 5173;
const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.m4a': 'audio/mp4' };

const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const dosya = path.join(KOK, path.normalize(p));
  if (!dosya.startsWith(KOK) || p.startsWith('/api/') || p.includes('/node_modules/')) { res.writeHead(404); return res.end(); }
  try {
    let veri = await fs.readFile(dosya);
    // ?iwer=1 : Quest 3 öykünücüsü (yalnızca yerel deneme)
    if (dosya.endsWith('index.html') && new URL(req.url, 'http://x').searchParams.has('iwer')) veri = veri.toString().replace('<script type="importmap">', '<script src="https://unpkg.com/iwer@2.9.2/build/iwer.min.js"></script><script>window.xrd=new IWER.XRDevice(IWER.metaQuest3);xrd.installRuntime({forceInstall:true})</script>\n<script type="importmap">');
    res.writeHead(200, { 'content-type': TIP[path.extname(dosya)] || 'application/octet-stream', 'cache-control': 'no-store', 'permissions-policy': 'xr-spatial-tracking=(self), geolocation=(self)' });
    res.end(veri);
  } catch (e) { res.writeHead(404); res.end('Bulunamadı'); }
});
const wss = new WebSocketServer({ noServer: true });
attach(wss);
server.on('upgrade', (req, sock, head) => {
  if (!req.url.startsWith('/api/cemaat')) return sock.destroy();
  wss.handleUpgrade(req, sock, head, ws => wss.emit('connection', ws, req));
});
server.listen(PORT, () => console.log(`Dijital Cami: http://localhost:${PORT}`));
