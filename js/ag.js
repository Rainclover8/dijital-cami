// =====================================================================
//  Çevrimiçi cemaat istemcisi
//  Sunucu odadakilerin son durumunu paket hâlinde yollar. Saf yerleri ve
//  imam, herkesin aynı listeden aynı sonucu hesapladığı kurallarla
//  belirlenir. Saat farkı sunucu saatiyle düzeltilir.
// =====================================================================
export class Cemaat {
  constructor({ onDegisim = () => {}, onDurum = () => {}, onAd = () => {} } = {}) {
    Object.assign(this, { onDegisim, onDurum, onAd, kisiler: new Map(), ws: null, oda: 'genel', bagli: false, istek: false, bekle: 800, ben: null, fark: 0, durum: 'Bağlı değil' });
    this.sonImza = ''; this.sonGonder = 0;
    setInterval(() => this.tick(), 250);
  }
  simdi() { return Date.now() + this.fark; }
  _durum(d) { this.durum = d; this.onDurum(d); }
  baglan(oda = 'genel') { this.oda = oda; this.istek = true; this.bekle = 800; this._ac(); }
  _ac() {
    const eski = this.ws; this.ws = null; try { eski?.close(); } catch {}
    this._durum('Bağlanıyor…');
    const u = new URL('/api/cemaat', location.href); u.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'; u.searchParams.set('oda', this.oda);
    const ws = this.ws = new WebSocket(u);
    ws.onopen = () => { if (this.ws !== ws) return; this.bagli = true; this.bekle = 800; this._durum('Bağlandı'); this.gonder(true); };
    ws.onmessage = e => {
      if (this.ws !== ws) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'hosgeldin') { this.fark = m.simdi - Date.now(); return; }
      if (m.t === 'ad') { this.onAd(m); return; }
      if (m.t !== 'oda') return;
      if (m.tam) { const v = new Set(m.k.map(k => k.id)); for (const id of this.kisiler.keys()) if (!v.has(id)) this.kisiler.delete(id); }
      for (const k of m.k) if (k.id !== this.ben?.id) this.kisiler.set(k.id, k);
      for (const id of m.a) this.kisiler.delete(id);
      this.onDegisim();
    };
    ws.onclose = e => {
      if (this.ws !== ws) return;
      const vardi = this.bagli; this.bagli = false;
      if (!this.istek) return;
      if (e.code === 4001) { this.istek = false; this.kisiler.clear(); this._durum('Bu oda dolu (60 kişi). Başka bir oda adı dene.'); this.onDegisim(); return; }
      this._durum(vardi ? 'Yeniden bağlanıyor…' : 'Sunucuya ulaşılamadı, tekrar deneniyor…');
      setTimeout(() => { if (this.istek && this.ws === ws) this._ac(); }, vardi ? 100 : this.bekle);
      this.bekle = Math.min(10000, this.bekle * 1.7);
    };
  }
  ayril() {
    const ws = this.ws; this.istek = false; this.bagli = false; this.ws = null;
    try { if (ws?.readyState === 1) ws.send('{"t":"ayril"}'); ws?.close(); } catch {}
    this.kisiler.clear(); this._durum('Bağlı değil'); this.onDegisim();
  }
  // Değişiklik varsa hemen (en çok saniyede 4), yoksa 3 saniyede bir yaşam işareti
  gonder(zorla = false) {
    if (!this.bagli || !this.ben || this.ws?.readyState !== 1) return;
    const s = JSON.stringify({ t: 'durum', ...this.ben }), now = performance.now();
    if (!zorla && s === this.sonImza && now - this.sonGonder < 3000) return;
    this.sonImza = s; this.sonGonder = now; this.ws.send(s);
  }
  tick() { this.gonder(); }
  hepsi() {
    const l = [...this.kisiler.values()]; if (this.ben && this.istek) l.push({ ...this.ben, benim: true });
    return l.sort((a, b) => a.katilis - b.katilis || (a.id < b.id ? -1 : 1));
  }
  // İmam: imamlığı ilk üstlenen
  imam() { return this.hepsi().filter(k => k.imam).sort((a, b) => a.imamSince - b.imamSince || (a.id < b.id ? -1 : 1))[0] || null; }
  // Takkeli avatarlar öndeki, başörtülü avatarlar arkadaki saflara; safta 7 kişi
  saflar() {
    const imam = this.imam(), out = new Map(), cem = this.hepsi().filter(k => k.safta && k.id !== imam?.id);
    const diz = (l, ilk) => l.forEach((k, i) => out.set(k.id, { saf: ilk + Math.floor(i / 7), sira: i % 7 }));
    diz(cem.filter(k => k.gorunum !== 'ortu'), 0); diz(cem.filter(k => k.gorunum === 'ortu'), 8);
    return out;
  }
}
