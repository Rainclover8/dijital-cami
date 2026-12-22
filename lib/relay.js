// =====================================================================
//  Cemaat aktarıcısı. Aynı odadakilerin son durumunu bellekte tutar ve
//  değişenleri saniyenin dörtte birinde bir toplu paket olarak dağıtır.
//
//  Vercel bağlantıları farklı fonksiyon örneklerine düşürebilir. REDIS_URL
//  (ya da KV_URL) varsa örnekler odalarını Redis pub/sub ile paylaşır.
//  Ücretsiz Redis kotası için: örnek başına tek paket gönderilir; odayı
//  dinleyen başka örnek yoksa yalnızca 4 saniyede bir yoklama yapılır.
// =====================================================================
import crypto from 'node:crypto';
import { adDenetle, misafirAdi } from '../js/ad.js';

const ORNEK = crypto.randomUUID().slice(0, 12);
const MAX_MESAJ = 1024, MAX_ODA = 60, SURE = 9000, PAKET_MS = 250, YOKLAMA_MS = 4000, UZAK_MS = 500;
const REDIS_URL = process.env.REDIS_URL || process.env.KV_URL || '';
const odalar = new Map();

// ---------- Redis ----------
let rd = null, rdSoz = null;
function redis() {
  if (!REDIS_URL || rdSoz) return rdSoz;
  rdSoz = (async () => {
    try {
      const { createClient } = await import('redis');
      const pub = createClient({ url: REDIS_URL }), sub = pub.duplicate();
      let sonHata = 0;
      const hata = e => { if (Date.now() - sonHata > 60000) { sonHata = Date.now(); console.error('Redis:', e.message); } };
      pub.on('error', hata); sub.on('error', hata);
      await Promise.all([pub.connect(), sub.connect()]);
      rd = { pub, sub };
      for (const o of odalar.values()) dinle(o);
    } catch (e) { console.error('Redis bağlanamadı, yalnızca bu örnek içinde yayın:', e.message); rdSoz = null; }
  })();
  return rdSoz;
}
const kanal = o => 'cami:' + o.ad;
function dinle(o) {
  if (!rd || o.dinliyor) return; o.dinliyor = true;
  rd.sub.subscribe(kanal(o), ham => {
    let m; try { m = JSON.parse(ham); } catch { return; }
    if (m.o === ORNEK) return;
    if (!o.paylasimli) { o.paylasimli = true; o.tamGonder = true; }
    o.uzakSon = Date.now();
    for (const k of m.k || []) yaz(o, k, false);
    for (const id of m.a || []) if (o.kisiler.get(id)?.yerel === false) cikar(o, id);
  }).catch(() => { o.dinliyor = false; });
}
async function redisGonder(o, now) {
  if (!rd || !o.dinliyor || o.yayinda) return;
  if (o.paylasimli && now - o.uzakSon > 15000) o.paylasimli = false;
  const degisti = o.uzakDegisen.size || o.uzakAyrilan.size || o.tamGonder;
  const bekle = o.paylasimli && degisti ? UZAK_MS : YOKLAMA_MS;
  if (now - o.redisSon < bekle && !(o.acil && o.paylasimli)) return;
  const tam = o.tamGonder || now - o.tamSon >= YOKLAMA_MS;
  const k = [...o.kisiler.values()].filter(x => x.yerel && (tam || o.uzakDegisen.has(x.v.id))).map(x => x.v);
  const a = [...o.uzakAyrilan];
  o.uzakDegisen.clear(); o.uzakAyrilan.clear(); o.tamGonder = false; o.acil = false; o.redisSon = now; if (tam) o.tamSon = now;
  if (!k.length && !a.length) return;
  o.yayinda = true;
  try { const n = await rd.pub.publish(kanal(o), JSON.stringify({ o: ORNEK, k, a })); if (n > 1) { if (!o.paylasimli) { o.paylasimli = true; o.uzakSon = Date.now(); } } }
  catch { o.tamGonder = true; } finally { o.yayinda = false; }
}

// ---------- Oda ----------
function odaAl(ad) {
  let o = odalar.get(ad);
  if (!o) {
    o = { ad, ws: new Set(), kisiler: new Map(), degisen: new Set(), ayrilan: new Set(), uzakDegisen: new Set(), uzakAyrilan: new Set(), redisSon: 0, tamSon: 0, uzakSon: 0, paylasimli: false, tamGonder: true, acil: false, dinliyor: false, yayinda: false };
    o.zaman = setInterval(() => tikla(o), PAKET_MS);
    odalar.set(ad, o); dinle(o);
  }
  return o;
}
function odaKapat(o) {
  clearInterval(o.zaman); odalar.delete(o.ad);
  if (rd && o.dinliyor) rd.sub.unsubscribe(kanal(o)).catch(() => {});
}
function yaz(o, v, yerel) {
  if (!yerel && o.kisiler.get(v.id)?.yerel && Date.now() - o.kisiler.get(v.id).son < 3000) return; // aynı kişi burada bağlı
  const eski = o.kisiler.get(v.id), imza = JSON.stringify(v);
  if (!eski && o.kisiler.size >= MAX_ODA) return;
  o.kisiler.set(v.id, { v, yerel, imza, son: Date.now() });
  if (eski?.imza === imza) return;
  o.degisen.add(v.id); o.ayrilan.delete(v.id);
  if (yerel) { o.uzakDegisen.add(v.id); o.uzakAyrilan.delete(v.id); if (JSON.stringify(eski?.v.namaz) !== JSON.stringify(v.namaz)) o.acil = true; }
}
function cikar(o, id) {
  const k = o.kisiler.get(id); if (!k) return;
  o.kisiler.delete(id); o.degisen.delete(id); o.ayrilan.add(id);
  if (k.yerel) o.uzakAyrilan.add(id);
}
function tikla(o) {
  const now = Date.now();
  for (const [id, k] of o.kisiler) if (now - k.son > SURE) cikar(o, id);
  if (o.degisen.size || o.ayrilan.size) {
    const veri = JSON.stringify({ t: 'oda', k: [...o.degisen].map(id => o.kisiler.get(id)?.v).filter(Boolean), a: [...o.ayrilan] });
    o.degisen.clear(); o.ayrilan.clear();
    for (const ws of o.ws) if (ws.readyState === 1) ws.send(veri);
  }
  redisGonder(o, now);
  if (!o.ws.size && !o.kisiler.size) odaKapat(o);
}

// ---------- Gelen veriyi temizle ----------
const say = (x, a, b) => { x = +x; return Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : 0; };
const biri = (x, liste) => liste.includes(x) ? x : liste[0];
export function temizle(m, id) {
  const d = adDenetle(m.ad);
  let tohum = 0; for (const c of id) tohum = (tohum * 31 + c.charCodeAt(0)) % 9000;
  const n = m.namaz && typeof m.namaz === 'object' ? m.namaz : null;
  return {
    id, ad: d.ok ? d.ad : misafirAdi(tohum / 9000),
    renk: /^#[0-9a-f]{6}$/i.test(m.renk) ? m.renk : '#2563eb',
    gorunum: biri(m.gorunum, ['takke', 'ortu']), mezhep: biri(m.mezhep, ['hanefi', 'safii', 'maliki', 'hanbeli']),
    katilis: say(m.katilis, 0, 9e12), imam: m.imam === true, imamSince: say(m.imamSince, 0, 9e12),
    x: say(m.x, -30, 30), z: say(m.z, -30, 40), ry: say(m.ry, -10, 10), safta: m.safta === true,
    namaz: n && m.imam === true ? { v: biri(n.v, ['sabah', 'ogle', 'ikindi', 'aksam', 'yatsi']), adim: Math.round(say(n.adim, 0, 80)), bas: say(n.bas, 0, 9e12), oto: n.oto === true } : null,
  };
}

export function attach(wss) {
  redis();
  const canli = setInterval(() => {
    for (const ws of wss.clients) { if (ws.bekliyor) { ws.terminate(); continue; } ws.bekliyor = true; try { ws.ping(); } catch {} }
  }, 20000);
  wss.on('close', () => clearInterval(canli));

  wss.on('connection', (ws, req) => {
    redis();
    const url = new URL(req.url, 'http://x');
    const ad = (url.searchParams.get('oda') || 'genel').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24) || 'genel';
    const o = odaAl(ad);
    if (o.ws.size >= MAX_ODA) { ws.close(4001, 'Oda dolu'); return; }
    o.ws.add(ws);
    let id = null, kova = 20, son = Date.now(), adHatasi = null;
    ws.on('pong', () => { ws.bekliyor = false; });
    ws.on('error', () => {});
    ws.on('message', (data, ikili) => {
      if (ikili || data.length > MAX_MESAJ) return;
      const now = Date.now(); kova = Math.min(20, kova + (now - son) / 125); son = now;
      if (kova < 1) return; kova -= 1;
      let m; try { m = JSON.parse(data); } catch { return; }
      if (!m || typeof m !== 'object') return;
      if (m.t === 'ayril') { if (id) cikar(o, id); id = null; return; }
      if (m.t !== 'durum') return;
      const yeni = String(m.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 16);
      if (yeni.length < 6 || (id && yeni !== id)) return; // bir bağlantı yalnızca bir kişidir
      id = yeni;
      const v = temizle(m, id); yaz(o, v, true);
      // ad değiştirildiyse sahibine bildir
      if (v.ad !== m.ad && adHatasi !== m.ad) { adHatasi = m.ad; ws.send(JSON.stringify({ t: 'ad', ad: v.ad, neden: adDenetle(m.ad).neden || '' })); }
    });
    // Kopan bağlantı hemen silinmez: istemci birkaç saniyede geri döner, imam ve saf bozulmaz
    ws.on('close', () => { o.ws.delete(ws); });
    ws.send(JSON.stringify({ t: 'hosgeldin', oda: ad, simdi: Date.now(), ornek: ORNEK.slice(0, 6), redis: !!rd }));
    ws.send(JSON.stringify({ t: 'oda', tam: true, k: [...o.kisiler.values()].map(k => k.v), a: [] }));
  });
}
