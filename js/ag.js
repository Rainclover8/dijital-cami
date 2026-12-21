// =====================================================================
//  Çevrimiçi cemaat istemcisi
//  Her kişi saniyede iki kez kendi durumunu gönderir; 6 sn ses vermeyen
//  kişi listeden düşer. Saf yerleri ve imam, herkesin aynı listeden aynı
//  sonucu hesapladığı kurallarla belirlenir (sunucu karar vermez).
// =====================================================================
export class Cemaat {
  constructor({ onDegisim = () => {}, onDurum = () => {} } = {}) {
    this.kisiler = new Map(); this.ws = null; this.oda = 'genel'; this.bagli = false; this.istek = false;
    this.onDegisim = onDegisim; this.onDurum = onDurum; this.bekle = 1000; this.ben = null; this.bilgi = '';
    setInterval(() => this.tick(), 500);
  }
  url() {
    const u = new URL('/api/cemaat', location.href); u.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    u.searchParams.set('oda', this.oda); return u.toString();
  }
  baglan(oda = 'genel') {
    this.oda = oda; this.istek = true; this._ac();
  }
  _ac() {
    if (this.ws) try { this.ws.close(); } catch (e) {}
    this.onDurum('Bağlanıyor…');
    let ws; try { ws = new WebSocket(this.url()); } catch (e) { this.onDurum('Bağlantı kurulamadı'); return; }
    this.ws = ws;
    ws.onopen = () => { this.bagli = true; this.bekle = 1000; this.onDurum('Bağlandı'); this.gonder(); };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (er) { return; }
      if (m.t === 'hosgeldin') { this.bilgi = m.redis ? 'çok sunuculu' : 'tek sunucu'; return; }
      if (m.t === 'ayrildi') { this.kisiler.delete(m.id); this.onDegisim(); return; }
      if (m.t === 'durum' && m.id && m.id !== this.ben?.id) {
        const yeni = !this.kisiler.has(m.id);
        this.kisiler.set(m.id, { ...m, son: performance.now() });
        if (yeni) this.onDegisim();
      }
    };
    ws.onclose = () => {
      const vardi = this.bagli; this.bagli = false;
      if (this.ws !== ws) return;
      if (!this.istek) { this.onDurum('Bağlı değil'); return; }
      // Vercel fonksiyonları süre dolunca bağlantıyı kapatır: sessizce yeniden bağlan
      this.onDurum(vardi ? 'Yeniden bağlanıyor…' : 'Sunucuya ulaşılamadı, tekrar deneniyor…');
      setTimeout(() => { if (this.istek && this.ws === ws) this._ac(); }, this.bekle);
      this.bekle = Math.min(10000, this.bekle * 1.7);
    };
    ws.onerror = () => {};
  }
  ayril() {
    this.istek = false; this.bagli = false; const ws = this.ws; this.ws = null;
    try { ws?.close(); } catch (e) {}
    this.kisiler.clear(); this.onDegisim(); this.onDurum('Bağlı değil');
  }
  gonder() {
    if (!this.bagli || !this.ben || this.ws?.readyState !== 1) return;
    this.ws.send(JSON.stringify({ t: 'durum', ...this.ben }));
  }
  tick() {
    const now = performance.now(); let degisti = false;
    for (const [id, k] of this.kisiler) if (now - k.son > 6000) { this.kisiler.delete(id); degisti = true; }
    if (degisti) this.onDegisim();
    this.gonder();
  }
  // Ben dahil herkes, katılış sırasına göre
  hepsi() {
    const l = [...this.kisiler.values()]; if (this.ben) l.push({ ...this.ben, benim: true });
    return l.sort((a, b) => a.katilis - b.katilis || (a.id < b.id ? -1 : 1));
  }
  // İmam: imamlık isteyenlerden en erken isteyen
  imam() {
    const l = this.hepsi().filter(k => k.imam).sort((a, b) => a.imamSince - b.imamSince || (a.id < b.id ? -1 : 1));
    return l[0] || null;
  }
  // Saf yerleri: erkek görünümlü avatarlar öndeki saflara, başörtülü
  // avatarlar arkadaki kadınlar saflarına; her safta 7 kişi
  saflar() {
    const imam = this.imam(), out = new Map();
    const diz = (list, ilkSaf) => list.forEach((k, i) => out.set(k.id, { saf: ilkSaf + Math.floor(i / 7), sira: i % 7 }));
    const cem = this.hepsi().filter(k => k.safta && k.id !== imam?.id);
    diz(cem.filter(k => k.gorunum !== 'ortu'), 0);
    diz(cem.filter(k => k.gorunum === 'ortu'), 8);
    return out;
  }
}
