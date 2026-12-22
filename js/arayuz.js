// =====================================================================
//  Arayüz: aynı sayfa içeriği iki yerde çizilir
//   · bilgisayar ve telefonda HTML panel (okunaklı, seçilebilir yazı)
//   · VR'da 3B panel (tuval dokusu + 3B düğmeler)
//  Sayfa: { ust, baslik, bloklar: [...], dugmeler: [[{t, f, tip, on, w}]] }
// =====================================================================
import * as THREE from 'three';
export const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif', AR = 'Amiri, "Noto Naskh Arabic", "Geeza Pro", serif', BASLIK = 'Amiri, Georgia, serif';
export const RENK = { zemin: '#10241f', yazi: '#f3ecdd', soluk: '#a9b8ae', pirinc: '#d9b26a', cizgi: 'rgba(217,178,106,.35)', su: '#8fd3c1' };

// ---------- HTML ----------
const h = (ad, o = {}, ...c) => { const e = document.createElement(ad); for (const k in o) if (o[k] != null) k in e && k !== 'list' ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...c.filter(x => x != null)); return e; };
const BLOK = {
  p: b => h('p', { className: b.kucuk ? 'kucuk' : '' }, b.t),
  h: b => h('h3', {}, b.t),
  kutu: b => { const e = h('div', { className: 'kutu' + (b.on ? ' on' : '') + (b.uyari ? ' uyari' : '') }, b.etiket ? h('strong', {}, b.etiket) : null, h('p', {}, b.t)); if (b.renk) e.style.setProperty('--r', b.renk); return e; },
  dua: b => h('section', { className: 'dua' }, h('strong', {}, b.m.ad), h('p', { className: 'ar', lang: 'ar', dir: 'rtl' }, b.m.ar), h('p', { className: 'ok' }, b.m.ok), h('p', { className: 'meal' }, b.m.meal)),
  ilerleme: b => h('div', { className: 'ilerleme', role: 'progressbar', ariaValueNow: b.i, ariaValueMax: b.n, ariaLabel: 'İlerleme' }, (() => { const s = h('span'); s.style.width = b.i / b.n * 100 + '%'; return s; })()),
  vakit: b => h('div', { className: 'vakit' }, ...b.l.map(([ad, s, on]) => h('div', { className: on ? 'on' : '' }, h('span', {}, ad), h('b', {}, s)))),
  tablo: b => h('table', {}, h('tbody', {}, ...b.l.map(r => h('tr', {}, h('th', { scope: 'row' }, r[0]), h('td', {}, r[1]))))),
  pusula: b => { const c = h('canvas', { width: 480, height: 480, className: 'pusula', role: 'img', ariaLabel: b.ad }); pusulaCiz(c.getContext('2d'), 240, 240, 232, b.aci); return c; },
  giris: b => {
    const u = h('p', { className: 'uyariYazi', role: 'status' }), i = h('input', { type: 'text', value: b.deger, maxLength: b.enCok || 20, autocomplete: b.oto || 'off', id: 'giris-' + b.id, spellcheck: false });
    const dene = () => { const n = b.denetle?.(i.value); u.textContent = n || ''; i.setAttribute('aria-invalid', n ? 'true' : 'false'); return !n; };
    i.addEventListener('input', dene); i.addEventListener('change', () => { if (dene()) b.kaydet(i.value); });
    i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); });
    return h('div', { className: 'giris' }, h('label', { htmlFor: 'giris-' + b.id }, b.etiket), i, u);
  },
  secim: b => { const s = h('select', { id: 'secim-' + b.id }, ...b.l.map(x => h('option', { value: x, selected: x === b.deger }, x))); s.addEventListener('change', () => b.kaydet(s.value)); return h('div', { className: 'giris' }, h('label', { htmlFor: 'secim-' + b.id }, b.etiket), s); },
};
export function htmlCiz(kok, s) {
  const icerik = kok.querySelector('#icerik'), alt = kok.querySelector('#dugmeler'), ayni = kok.dataset.sayfa === s.ad, kay = icerik.scrollTop;
  const odak = document.activeElement?.dataset?.k; kok.dataset.sayfa = s.ad;
  icerik.replaceChildren(...[s.ust ? h('p', { className: 'ust' }, s.ust) : null, s.baslik ? h('h2', {}, s.baslik) : null, ...s.bloklar.filter(b => !b.yalnizVR).map(b => BLOK[b.k](b))].filter(Boolean));
  alt.replaceChildren(...s.dugmeler.map(r => r.filter(d => !d.yalnizVR)).filter(r => r.length).map(r => h('div', { className: 'satir' }, ...r.map(d => { const b = h('button', { type: 'button', className: (d.tip || '') + (d.on ? ' on' : ''), onclick: d.f }, d.t); b.dataset.k = d.t; if (d.on != null) b.setAttribute('aria-pressed', String(!!d.on)); if (d.w) b.style.flex = String(d.w * 4); return b; }))));
  icerik.scrollTop = ayni ? kay : 0;
  if (odak) [...alt.querySelectorAll('button')].find(b => b.dataset.k === odak)?.focus({ preventScroll: true });
}

// ---------- Pusula (iki arayüzde ortak) ----------
export function pusulaCiz(g, cx, cy, R, aci) {
  g.save(); g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.strokeStyle = RENK.pirinc; g.lineWidth = R * 0.04; g.stroke();
  g.strokeStyle = '#8c6b33'; g.lineWidth = R * 0.012;
  for (let i = 0; i < 72; i++) { const t = i * Math.PI / 36, r2 = i % 18 === 0 ? R * 0.8 : i % 2 ? R * 0.92 : R * 0.87; g.beginPath(); g.moveTo(cx + Math.sin(t) * R * 0.97, cy - Math.cos(t) * R * 0.97); g.lineTo(cx + Math.sin(t) * r2, cy - Math.cos(t) * r2); g.stroke(); }
  g.font = `bold ${R * 0.16}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [t, d, c] of [['K', 0, '#a8231c'], ['D', 90, '#3b2c1e'], ['G', 180, '#3b2c1e'], ['B', 270, '#3b2c1e']]) { const r = d * Math.PI / 180; g.fillStyle = c; g.fillText(t, cx + Math.sin(r) * R * 0.68, cy - Math.cos(r) * R * 0.68); }
  g.translate(cx, cy); g.rotate(aci * Math.PI / 180); g.fillStyle = '#17503f'; g.beginPath(); g.moveTo(0, -R * 0.78); g.lineTo(R * 0.11, 0); g.lineTo(0, R * 0.1); g.lineTo(-R * 0.11, 0); g.fill();
  g.fillStyle = '#1c1c1c'; g.fillRect(-R * 0.09, -R * 0.99, R * 0.18, R * 0.16); g.fillStyle = RENK.pirinc; g.fillRect(-R * 0.09, -R * 0.94, R * 0.18, R * 0.03);
  g.beginPath(); g.arc(0, 0, R * 0.06, 0, 7); g.fill(); g.restore();
}

// ---------- VR paneli ----------
const rr = (g, x, y, w, hh, r) => { g.beginPath(); g.roundRect(x, y, w, hh, r); };
function satirla(g, text, maxW) {
  const out = []; for (const para of String(text).split('\n')) { let l = ''; for (const w of para.split(' ')) { const t = l ? l + ' ' + w : w; if (l && g.measureText(t).width > maxW) { out.push(l); l = w; } else l = t; } out.push(l); } return out;
}
const yaziBlok = (g, t, size, x, w, { ar, bold, italic, renk = RENK.yazi, font = FONT } = {}) => {
  const f = `${italic ? 'italic ' : ''}${bold ? 'bold ' : ''}${Math.round(size)}px ${ar ? AR : font}`; g.font = f; const ls = satirla(g, t, w), lh = size * (ar ? 1.7 : 1.32);
  return { h: ls.length * lh, ciz: y => { g.font = f; g.fillStyle = renk; g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = ar ? 'right' : 'left'; g.textBaseline = 'alphabetic'; ls.forEach((l, i) => g.fillText(l, ar ? x + w : x, y + size * (ar ? 1.12 : 0.98) + i * lh)); g.direction = 'ltr'; g.textAlign = 'left'; } };
};
const dizi = (parcalar, bosluk) => { const H = parcalar.reduce((s, p) => s + p.h, 0) + bosluk * (parcalar.length - 1); return { h: H, ciz: y => { for (const p of parcalar) { p.ciz(y); y += p.h + bosluk; } } }; };
const kutuBlok = (g, ic, x, w, pad, { zemin, kenar }) => ({ h: ic.h + pad * 2, ciz: y => { g.fillStyle = zemin; rr(g, x, y, w, ic.h + pad * 2, 16); g.fill(); if (kenar) { g.fillStyle = kenar; rr(g, x, y, 8, ic.h + pad * 2, 4); g.fill(); } ic.ciz(y + pad); } });
const VRBLOK = {
  p: (g, b, x, w, k) => yaziBlok(g, b.t, (b.kucuk ? 30 : 40) * k, x, w, { renk: b.kucuk ? RENK.soluk : RENK.yazi }),
  h: (g, b, x, w, k) => yaziBlok(g, b.t, 46 * k, x, w, { bold: true, renk: RENK.pirinc, font: BASLIK }),
  kutu: (g, b, x, w, k) => kutuBlok(g, dizi([b.etiket && yaziBlok(g, b.etiket, 30 * k, x + 30, w - 56, { bold: true, renk: b.renk || RENK.pirinc }), yaziBlok(g, b.t, 35 * k, x + 30, w - 56)].filter(Boolean), 6 * k), x, w, 18 * k, { zemin: b.on ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.05)', kenar: b.renk || (b.uyari ? '#e08a5a' : RENK.pirinc) }),
  dua: (g, b, x, w, k) => kutuBlok(g, dizi([yaziBlok(g, b.m.ad, 30 * k, x + 30, w - 56, { bold: true, renk: RENK.pirinc }), yaziBlok(g, b.m.ar, 58 * k, x + 30, w - 60, { ar: true, renk: '#fff8e6' }), yaziBlok(g, b.m.ok, 34 * k, x + 30, w - 56, { italic: true, renk: '#ecd3a0' }), yaziBlok(g, b.m.meal, 33 * k, x + 30, w - 56, { renk: '#d5ddd4' })], 8 * k), x, w, 18 * k, { zemin: 'rgba(217,178,106,.1)' }),
  ilerleme: (g, b, x, w, k) => ({ h: 10, ciz: y => { g.fillStyle = 'rgba(255,255,255,.14)'; rr(g, x, y, w, 10, 5); g.fill(); g.fillStyle = RENK.pirinc; rr(g, x, y, w * b.i / b.n, 10, 5); g.fill(); } }),
  vakit: (g, b, x, w, k) => { const cw = (w - 40) / 3, ch = 104 * k; return { h: ch * 2 + 20, ciz: y => b.l.forEach(([ad, s, on], i) => { const cx = x + (i % 3) * (cw + 20), cy = y + (i / 3 | 0) * (ch + 20); g.fillStyle = on ? RENK.pirinc : 'rgba(255,255,255,.07)'; rr(g, cx, cy, cw, ch, 16); g.fill(); g.fillStyle = on ? '#10241f' : RENK.soluk; g.font = `${30 * k}px ${FONT}`; g.fillText(ad, cx + 22, cy + 40 * k); g.fillStyle = on ? '#10241f' : RENK.yazi; g.font = `bold ${48 * k}px ${FONT}`; g.fillText(s, cx + 22, cy + 90 * k); }) }; },
  tablo: (g, b, x, w, k) => ({ h: b.l.length * 52 * k, ciz: y => b.l.forEach((r, i) => { const yy = y + i * 52 * k; if (i % 2 === 0) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, yy, w, 52 * k); } g.fillStyle = RENK.pirinc; g.font = `bold ${31 * k}px ${FONT}`; g.fillText(r[0], x + 20, yy + 37 * k); g.fillStyle = RENK.yazi; g.font = `${31 * k}px ${FONT}`; g.fillText(r[1], x + 340, yy + 37 * k); }) }),
  pusula: (g, b, x, w, k) => ({ h: 400 * k, ciz: y => pusulaCiz(g, x + w / 2, y + 200 * k, 195 * k, b.aci) }),
  giris: (g, b, x, w, k) => kutuBlok(g, dizi([yaziBlok(g, b.etiket, 30 * k, x + 30, w - 56, { renk: RENK.soluk }), yaziBlok(g, b.deger, 48 * k, x + 30, w - 56, { bold: true })], 4), x, w, 16, { zemin: 'rgba(255,255,255,.07)' }),
  secim: (g, b, x, w, k) => VRBLOK.giris(g, b, x, w, k),
};
export class VRPanel {
  constructor({ W = 1.5, H = 1.03, hedefEkle, hedefSil, blip }) {
    Object.assign(this, { W, H, hedefEkle, hedefSil, blip, dugmeler: [] });
    this.kok = new THREE.Group(); this.kok.visible = false;
    this.c = document.createElement('canvas'); this.c.width = 1500; this.c.height = 1030;
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const yuz = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, toneMapped: false, fog: false }));
    hedefEkle(yuz, { tur: 'panel' }); this.kok.add(yuz, new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: 0x10241f, side: THREE.BackSide })));
    this.alt = new THREE.Group(); this.alt.position.y = -H / 2 - 0.07; this.kok.add(this.alt);
  }
  ciz(s) {
    const g = this.c.getContext('2d'), w = this.c.width, hh = this.c.height, x = 56, iw = w - 112; g.clearRect(0, 0, w, hh);
    g.fillStyle = 'rgba(16,36,31,.96)'; rr(g, 0, 0, w, hh, 36); g.fill(); g.strokeStyle = RENK.pirinc; g.lineWidth = 4; rr(g, 8, 8, w - 16, hh - 16, 30); g.stroke();
    for (let k = 1; ; k -= 0.04) {
      const l = [s.ust && yaziBlok(g, s.ust, 28 * k, x, iw, { bold: true, renk: RENK.su }), s.baslik && yaziBlok(g, s.baslik, 66 * k, x, iw, { bold: true, renk: '#fbf3df', font: BASLIK }), ...s.bloklar.filter(b => !b.yalnizHtml).map(b => VRBLOK[b.k](g, b, x, iw, k))].filter(Boolean), d = dizi(l, 18 * k);
      if (d.h < hh - 90 || k < 0.45) { d.ciz(46); break; }
    }
    this.tex.needsUpdate = true;
    for (const b of this.dugmeler) { this.hedefSil(b.userData.kutu); b.removeFromParent(); b.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); }
    this.dugmeler = []; let y = 0;
    for (const r0 of s.dugmeler) {
      const r = r0.filter(d => !d.yalnizHtml); if (!r.length) continue;
      const bos = 0.018, bh = r.length > 8 ? 0.088 : 0.092, wS = r.reduce((t, d) => t + (d.w || 0), 0), n = r.filter(d => !d.w).length, tek = n ? Math.min(0.5, (this.W - wS - bos * (r.length - 1)) / n) : 0;
      let px = -(wS + tek * n + bos * (r.length - 1)) / 2;
      for (const d of r) { const bw = d.w || tek, b = this._dugme(d, bw, bh); b.position.set(px + bw / 2, y, 0.01); px += bw + bos; this.alt.add(b); this.dugmeler.push(b); }
      y -= bh + 0.018;
    }
  }
  _dugme(d, w, hh) {
    const g = new THREE.Group(), ana = d.tip === 'ana' || d.on, zemin = d.tip === 'tehlike' ? '#8d3227' : ana ? RENK.pirinc : '#29483f', yazi = ana && d.tip !== 'tehlike' ? '#10241f' : '#fbf3df';
    const c = document.createElement('canvas'); c.width = Math.round(900 * w); c.height = Math.round(900 * hh); const t = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const ciz = ust => { t.clearRect(0, 0, c.width, c.height); t.fillStyle = zemin; rr(t, 1, 1, c.width - 2, c.height - 2, 16); t.fill(); if (ust) { t.fillStyle = 'rgba(255,255,255,.2)'; t.fill(); } t.strokeStyle = ust ? '#fff' : 'rgba(217,178,106,.5)'; t.lineWidth = 3; t.stroke(); let f = 32; do t.font = `600 ${f}px ${FONT}`; while (t.measureText(d.t).width > c.width - 24 && --f > 12); t.fillStyle = yazi; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillText(d.t, c.width / 2, c.height / 2 + 2); tex.needsUpdate = true; };
    ciz(false);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false })); g.add(m); g.userData.kutu = m;
    this.hedefEkle(m, { tur: 'ui', onClick: () => { this.blip(560, 0.05); d.f(); }, onHover: on => { ciz(on); g.position.z = on ? 0.022 : 0.01; } });
    return g;
  }
  koy(pos, bakis) { this.kok.position.copy(pos); this.kok.lookAt(bakis.x, pos.y, bakis.z); }
}

// Baş üstü ad etiketi
export function etiket(metin, genis = 0.6, alt = '') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; let son = null;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(genis, genis * 112 / 512, 1);
  s.yaz = (t, on = false) => { if (son === t + on) return; son = t + on; const g = c.getContext('2d'); g.clearRect(0, 0, 512, 112); let f = 50; do g.font = `600 ${f}px ${FONT}`; while (g.measureText(t).width > 440 && --f > 16); const w = g.measureText(t).width + 56; g.fillStyle = on ? RENK.pirinc : 'rgba(16,36,31,.86)'; rr(g, 256 - w / 2, 14, w, 84, 42); g.fill(); g.fillStyle = on ? '#10241f' : '#fbf3df'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 58); tex.needsUpdate = true; };
  s.sil = () => { tex.dispose(); s.material.dispose(); }; s.yaz(metin); return s;
}
