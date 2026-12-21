// =====================================================================
//  Cemaat aktarıcısı: aynı odadaki herkesin durum mesajlarını birbirine
//  iletir. Sunucu oda durumu tutmaz; her istemci saniyede iki kez kendi
//  durumunu yollar, gelmeyeni birkaç saniye sonra listeden düşürür.
//
//  Vercel'de bağlantılar farklı fonksiyon örneklerine düşebilir. REDIS_URL
//  tanımlıysa mesajlar Redis pub/sub ile örnekler arasında da dağıtılır;
//  tanımlı değilse yalnızca aynı örnekteki kişiler birbirini görür.
// =====================================================================
import crypto from 'node:crypto';

const ORNEK = crypto.randomUUID();
const odalar = new Map(); // oda → Set<ws>
const MAX_MESAJ = 2048, MAX_ODA_KISI = 60;

let redisPub = null, redisHazir = null;
function redis() {
  if (!process.env.REDIS_URL || redisHazir) return redisHazir;
  redisHazir = (async () => {
    try {
      const { createClient } = await import('redis');
      const pub = createClient({ url: process.env.REDIS_URL }), sub = pub.duplicate();
      pub.on('error', () => {}); sub.on('error', () => {});
      await Promise.all([pub.connect(), sub.connect()]);
      await sub.pSubscribe('cami:*', (raw, kanal) => {
        try { const m = JSON.parse(raw); if (m._k !== ORNEK) yerelYay(kanal.slice(5), m.v, null); } catch (e) {}
      });
      redisPub = pub; return true;
    } catch (e) { console.error('Redis bağlanamadı, yalnızca yerel yayın:', e.message); return false; }
  })();
  return redisHazir;
}

function yerelYay(oda, veri, haric) {
  const set = odalar.get(oda); if (!set) return;
  for (const ws of set) if (ws !== haric && ws.readyState === 1) ws.send(veri);
}
function yay(oda, veri, haric) {
  yerelYay(oda, veri, haric);
  if (redisPub) redisPub.publish('cami:' + oda, JSON.stringify({ _k: ORNEK, v: veri })).catch(() => {});
}

const temizMetin = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);

export function attach(wss) {
  redis();
  const canli = setInterval(() => {
    for (const ws of wss.clients) { if (ws.bekliyor) { ws.terminate(); continue; } ws.bekliyor = true; try { ws.ping(); } catch (e) {} }
  }, 20000);
  wss.on('close', () => clearInterval(canli));

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url, 'http://x');
    const oda = (url.searchParams.get('oda') || 'genel').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24) || 'genel';
    let set = odalar.get(oda); if (!set) odalar.set(oda, set = new Set());
    if (set.size >= MAX_ODA_KISI) { ws.close(4001, 'Oda dolu'); return; }
    set.add(ws);
    ws.on('pong', () => { ws.bekliyor = false; });
    let id = null, kova = 20, son = Date.now();
    ws.on('message', (data, isBinary) => {
      if (isBinary || data.length > MAX_MESAJ) return;
      // basit hız sınırı: saniyede ~10 mesaj
      const now = Date.now(); kova = Math.min(20, kova + (now - son) / 100); son = now;
      if (kova < 1) return; kova -= 1;
      let m; try { m = JSON.parse(data); } catch (e) { return; }
      if (!m || typeof m !== 'object' || m.t !== 'durum') return;
      id = temizMetin(m.id, 16); if (!id) return;
      const temiz = {
        t: 'durum', id, ad: temizMetin(m.ad, 24), renk: temizMetin(m.renk, 9), gorunum: temizMetin(m.gorunum, 8), mezhep: temizMetin(m.mezhep, 8),
        katilis: +m.katilis || 0, imam: !!m.imam, imamSince: +m.imamSince || 0,
        x: +m.x || 0, z: +m.z || 0, ry: +m.ry || 0, safta: !!m.safta,
        namaz: m.namaz && typeof m.namaz === 'object' ? { adim: +m.namaz.adim | 0, bas: +m.namaz.bas || 0, oto: !!m.namaz.oto } : null,
      };
      yay(oda, JSON.stringify(temiz), ws);
    });
    ws.on('close', () => {
      set.delete(ws); if (!set.size) odalar.delete(oda);
      if (id) yay(oda, JSON.stringify({ t: 'ayrildi', id }), ws);
    });
    ws.send(JSON.stringify({ t: 'hosgeldin', oda, ornek: ORNEK.slice(0, 8), redis: !!redisPub }));
  });
}
