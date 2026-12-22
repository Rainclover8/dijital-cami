// İki ayrı sunucu örneği + sahte Redis: kişiler örnekler arasında görünmeli
import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { spawn } from 'node:child_process';
import WebSocket from 'ws';

const bekle = ms => new Promise(r => setTimeout(r, ms));
const komutlar = { tek: 0 };
function sahteRedis() { // yalnızca PUBLISH/SUBSCRIBE/UNSUBSCRIBE bilen küçük RESP2 sunucusu
  const abone = new Map(), b = s => `$${Buffer.byteLength(s)}\r\n${s}\r\n`;
  return new Promise(ok => {
    const s = net.createServer(c => {
      let buf = Buffer.alloc(0); c.on('error', () => {}); c.on('close', () => { for (const v of abone.values()) v.delete(c); });
      c.on('data', d => {
        buf = Buffer.concat([buf, d]);
        for (;;) {
          let p = 0; const satir = () => { const i = buf.indexOf('\r\n', p); if (i < 0) return null; const t = buf.toString('utf8', p, i); p = i + 2; return t; };
          const h = satir(); if (!h) break; const n = +h.slice(1), a = []; let eksik = false;
          for (let i = 0; i < n; i++) { const l = satir(); if (l == null) { eksik = true; break; } const L = +l.slice(1); if (buf.length < p + L + 2) { eksik = true; break; } a.push(buf.toString('utf8', p, p + L)); p += L + 2; }
          if (eksik) break; buf = buf.subarray(p);
          const k = a[0].toUpperCase();
          if (k === 'PUBLISH') { if (a[1] === 'cami:tek') komutlar.tek++; const v = abone.get(a[1]) || new Set(); for (const x of v) x.write(`*3\r\n${b('message')}${b(a[1])}${b(a[2])}`); c.write(`:${v.size}\r\n`); }
          else if (k === 'SUBSCRIBE') { if (!abone.has(a[1])) abone.set(a[1], new Set()); abone.get(a[1]).add(c); c.write(`*3\r\n${b('subscribe')}${b(a[1])}:1\r\n`); }
          else if (k === 'UNSUBSCRIBE') { abone.get(a[1])?.delete(c); c.write(`*3\r\n${b('unsubscribe')}${b(a[1])}:0\r\n`); }
          else c.write('+OK\r\n');
        }
      });
    }).listen(0, () => ok(s));
  });
}
const kisi = (id, o = {}) => ({ t: 'durum', id, ad: 'Deneme', renk: '#2563eb', gorunum: 'takke', mezhep: 'hanefi', katilis: 1, ...o });
function istemci(port, oda = 'test') {
  return new Promise(ok => { const ws = new WebSocket(`ws://localhost:${port}/api/cemaat?oda=${oda}`), k = new Map(), m = []; ws.on('message', d => { const x = JSON.parse(d); m.push(x); if (x.t === 'oda') { x.k.forEach(v => k.set(v.id, v)); x.a.forEach(i => k.delete(i)); } }); ws.on('open', () => ok({ ws, k, m, yolla: o => ws.send(JSON.stringify(o)) })); });
}

test('aktarıcı', async t => {
  const r = await sahteRedis(), url = `redis://localhost:${r.address().port}`;
  const cocuk = [5181, 5182].map(p => spawn('node', ['dev-server.mjs'], { env: { ...process.env, PORT: p, REDIS_URL: url }, stdio: 'inherit' }));
  t.after(() => { cocuk.forEach(c => c.kill()); r.close(); });
  await bekle(1500);
  await Promise.all([akis(), bosta()]);
});

async function akis() {
  const a = await istemci(5181), b = await istemci(5182), c = await istemci(5181);
  a.yolla(kisi('aaaaaaaa', { ad: 'Baran', imam: true, imamSince: 5, namaz: { v: 'aksam', adim: 0, bas: 1, oto: true } }));
  b.yolla(kisi('bbbbbbbb', { ad: 'S1ktir' }));
  await bekle(5000);
  assert.equal(c.k.get('aaaaaaaa')?.ad, 'Baran', 'aynı örnek');
  assert.equal(b.k.get('aaaaaaaa')?.ad, 'Baran', 'öteki örnek (Redis)');
  assert.match(a.k.get('bbbbbbbb')?.ad || '', /^Misafir-\d{4}$/, 'küfürlü ad sunucuda değişir');
  assert.ok(b.m.some(x => x.t === 'ad' && x.neden), 'sahibine bildirilir');
  // imamın hareketi öteki örneğe hızlı ulaşır
  a.yolla(kisi('aaaaaaaa', { ad: 'Baran', imam: true, imamSince: 5, namaz: { v: 'aksam', adim: 3, bas: 2, oto: true } }));
  await bekle(700); assert.equal(b.k.get('aaaaaaaa').namaz.adim, 3);
  // başkasının kimliğiyle yazılamaz
  b.yolla(kisi('aaaaaaaa', { ad: 'Sahte' })); await bekle(700); assert.equal(c.k.get('aaaaaaaa').ad, 'Baran');
  // kopma: kısa süre listede kalır; "ayril" hemen siler
  a.ws.terminate(); await bekle(1000); assert.ok(c.k.has('aaaaaaaa'), 'kopan hemen silinmez');
  b.yolla({ t: 'ayril' }); await bekle(1000); assert.ok(!c.k.has('bbbbbbbb'), 'ayrılan silinir');
  c.ws.close(); b.ws.close();
}
// odada tek örnek varken Redis'e yalnızca yoklama gider (ücretsiz kota)
async function bosta() {
  const c = await istemci(5181, 'tek');
  for (let i = 0; i < 16; i++) { c.yolla(kisi('cccccccc', { x: i })); await bekle(500); }
  assert.ok(komutlar.tek >= 1 && komutlar.tek <= 4, '8 saniyede yayın sayısı: ' + komutlar.tek);
  c.ws.close();
}
