// =====================================================================
//  DİJİTAL CAMİ · ana uygulama
// =====================================================================
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';
import { MEZHEPLER, METIN, ABDEST, ABDEST_FARZ, ABDEST_BOZAN, NAMAZ, REKAT, REKAT_NOT, KAYNAKLAR } from './icerik.js';
import { SEHIRLER, kibleAcisi, kabeyeUzaklik, yonAdi, vakitler, yerelGun, VAKIT_ADLARI, saat } from './vakit.js';
import { insan, pozCoz } from './insan.js';
import { kur, HARIM, AVLU, SADIRVAN, IMAM_YERI, safYeri } from './cami.js';
import { Cemaat } from './ag.js';

// Arapça yazı tipi yüklenmeden dokular çizilmesin (en çok 3 sn bekle)
await Promise.race([document.fonts.load('64px Amiri', 'بسم').catch(() => {}), new Promise(r => setTimeout(r, 3000))]);

const V3 = THREE.Vector3;
const sakla = (k, v) => { try { localStorage.setItem('cami-' + k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} };
const oku = (k, d) => { try { const v = localStorage.getItem('cami-' + k); return v == null ? d : (typeof d === 'string' ? v : JSON.parse(v)); } catch (e) { return d; } };

// ---------- Temel ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
document.body.appendChild(VRButton.createButton(renderer));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xd9d2c2, 60, 160);
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 400);
camera.position.set(0, 1.6, 0); camera.rotation.order = 'YXZ';
const rig = new THREE.Group(); rig.add(camera); scene.add(rig);
let yaw = 0, pitch = -0.05, gozY = 1.6;

const cami = kur(scene);

// ---------- Ses efektleri ----------
let actx = null;
const audio = () => { if (!actx) try { actx = new AudioContext(); } catch (e) {} if (actx?.state === 'suspended') actx.resume(); return actx; };
function blip(f = 660, d = 0.07, type = 'sine', v = 0.08) {
  const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d);
}
let suSesi = null;
function suAkit(on) {
  const a = audio(); if (!a) return;
  if (!suSesi) {
    const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.6;
    const g = a.createGain(); g.gain.value = 0; src.connect(f).connect(g).connect(a.destination); src.start();
    suSesi = g;
  }
  suSesi.gain.setTargetAtTime(on ? 0.05 : 0, a.currentTime, 0.3);
}

// ---------- Metin çizimi ----------
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function satirlar(g, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif', AR = 'Amiri, "Noto Naskh Arabic", "Geeza Pro", serif';
// Blokları sığdır: sığmazsa hepsini birlikte küçült
function bloklar(g, list, x, y0, w, maxY) {
  for (let k = 1; ; k -= 0.04) {
    let y = y0; const ops = [];
    for (const b of list) {
      const size = Math.round(b.size * k), lh = Math.round(size * (b.ar ? 1.75 : 1.32));
      y += (b.gap ?? 14) * k;
      g.font = `${b.italic ? 'italic ' : ''}${b.bold ? 'bold ' : ''}${size}px ${b.ar ? AR : FONT}`;
      const pad = b.box ? Math.round(24 * k) : 0, top = b.etiket ? Math.round(size * 1.15) : 0;
      const ls = satirlar(g, b.text, w - pad * 2);
      const h = ls.length * lh + pad * 2 + top;
      ops.push({ b, size, lh, ls, y, h, pad, top }); y += h;
    }
    if (y <= maxY || k <= 0.45) {
      for (const o of ops) {
        if (o.b.box) { g.fillStyle = o.b.box; rr(g, x, o.y, w, o.h, 18); g.fill(); if (o.b.kenar) { g.strokeStyle = o.b.kenar; g.lineWidth = 4; g.stroke(); } }
        if (o.b.etiket) { g.font = `bold ${Math.round(o.size * 0.8)}px ${FONT}`; g.fillStyle = o.b.etiketRenk || '#fff'; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText(o.b.etiket, x + o.pad, o.y + o.pad + o.size * 0.85); }
        g.font = `${o.b.italic ? 'italic ' : ''}${o.b.bold ? 'bold ' : ''}${o.size}px ${o.b.ar ? AR : FONT}`; g.fillStyle = o.b.color || '#fff';
        if (o.b.ar) { g.direction = 'rtl'; g.textAlign = 'right'; } else { g.direction = 'ltr'; g.textAlign = o.b.center ? 'center' : 'left'; }
        const tx = o.b.ar ? x + w - o.pad : o.b.center ? x + w / 2 : x + o.pad;
        o.ls.forEach((l, i) => g.fillText(l, tx, o.y + o.pad + o.top + o.size * (o.b.ar ? 1.15 : 0.95) + i * o.lh));
      }
      g.direction = 'ltr'; g.textAlign = 'left';
      return y;
    }
  }
}
function yaziDoku(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const yenile = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); ciz(g, w, h); tex.needsUpdate = true; };
  return { c, tex, yenile };
}
function etiket(text, width = 1, { font = 64, color = '#fff', bg = 'rgba(14,59,46,.88)', h = 160 } = {}) {
  let son = null;
  const d = yaziDoku(1024, h, (g, w, hh) => {
    if (bg) { g.fillStyle = bg; rr(g, 4, 4, w - 8, hh - 8, 36); g.fill(); }
    let f = font; g.font = `bold ${f}px ${FONT}`; while (g.measureText(son).width > w - 60 && f > 18) { f -= 2; g.font = `bold ${f}px ${FONT}`; }
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(son, w / 2, hh / 2 + 2);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: d.tex, transparent: true, depthWrite: false }));
  s.scale.set(width, width * h / 1024, 1);
  s.setText = t => { if (t === son) return; son = t; d.yenile(); };
  s.setText(text); return s;
}

// ---------- Işınla seçilebilen hedefler ----------
const hedefler = [];
const hedefEkle = (o, data) => { Object.assign(o.userData, data); hedefler.push(o); return o; };
const hedefSil = o => { const i = hedefler.indexOf(o); if (i >= 0) hedefler.splice(i, 1); };
const gorunur = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
function dugme(text, color, onClick, w = 0.34, h = 0.075) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.5 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), m);
  const d = yaziDoku(1024, Math.round(1024 * h / w), (gg, W, H) => {
    let f = Math.round(H * 0.5); gg.font = `bold ${f}px ${FONT}`; while (gg.measureText(g.metin).width > W - 50 && f > 14) { f -= 2; gg.font = `bold ${f}px ${FONT}`; }
    gg.fillStyle = '#fff'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(g.metin, W / 2, H / 2 + 2);
  });
  const t = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.96), new THREE.MeshBasicMaterial({ map: d.tex, transparent: true, depthWrite: false }));
  t.position.z = 0.0105; g.add(mesh, t);
  let hover = false, aktif = false;
  const yenile = () => { m.emissiveIntensity = aktif ? 0.9 : hover ? 0.65 : 0.25; };
  hedefEkle(mesh, { tur: 'ui', onClick: () => { blip(560, 0.05); onClick(); }, onHover: on => { hover = on; yenile(); } });
  g.metin = text; d.yenile();
  g.setText = s => { if (s === g.metin) return; g.metin = s; d.yenile(); };
  g.setActive = a => { aktif = a; yenile(); };
  g.sil = () => { hedefSil(mesh); mesh.geometry.dispose(); m.dispose(); t.material.map.dispose(); };
  return g;
}

// ---------- Sesli okuma (Türkçe) ----------
const hasTTS = 'speechSynthesis' in window;
let sesAcik = oku('ses', '1') !== '0', trSes = null, seslerYuklendi = false;
function sesSec() {
  if (!hasTTS) return; const vs = speechSynthesis.getVoices(); if (vs.length) seslerYuklendi = true;
  const puan = v => (/natural|neural|online/i.test(v.name) ? 40 : 0) + (/premium|enhanced|geliştirilmiş/i.test(v.name) ? 30 : 0) + (/google/i.test(v.name) ? 20 : 0) + (/yelda|emel|filiz|seda/i.test(v.name) ? 10 : 0) + (v.localService ? 2 : 0);
  trSes = vs.filter(v => /^tr([-_]|$)/i.test(v.lang)).sort((a, b) => puan(b) - puan(a))[0] || null;
}
if (hasTTS) { sesSec(); speechSynthesis.addEventListener?.('voiceschanged', sesSec); }
const SAY = [[/\n/g, '. '], [/·/g, ', '], [/[()]/g, ''], [/['’]/g, ''], [/°/g, ' derece'], [/(\d+)\.\s/g, '$1, '], [/\s+/g, ' ']];
const sesMetni = t => SAY.reduce((s, [a, b]) => s.replace(a, b), String(t)).trim();
let konusuyor = 0;
function soyle(text) {
  if (!hasTTS || !sesAcik) return;
  try {
    speechSynthesis.cancel();
    if (!trSes) sesSec();
    const parcalar = sesMetni(text).split(/(?<=[.!?:;])\s+/).filter(x => x.trim().length > 1);
    parcalar.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p); u.lang = trSes?.lang || 'tr-TR'; if (trSes) u.voice = trSes; u.rate = 0.95;
      if (i === 0) u.onstart = () => { konusuyor = performance.now() + 60000; };
      if (i === parcalar.length - 1) u.onend = u.onerror = () => { konusuyor = 0; };
      speechSynthesis.speak(u);
    });
  } catch (e) {}
}
const sus = () => { try { if (hasTTS) speechSynthesis.cancel(); } catch (e) {} konusuyor = 0; };

// ---------- Ayarlar ----------
let mezhep = oku('mezhep', 'hanefi'); if (!MEZHEPLER.some(m => m.id === mezhep)) mezhep = 'hanefi';
const mz = () => MEZHEPLER.find(m => m.id === mezhep);
let konum = oku('konum', null) || SEHIRLER[0];
let konumMesaj = '';

// ---------- Eğitmen ----------
const egitmen = insan({ govde: 0xf3efe4, alt: 0x6b5a48, bas: 0xffffff, basTipi: 'sarik' });
scene.add(egitmen.root);
const egitmenAd = etiket('Rehber', 0.5, { font: 72, h: 140 }); egitmenAd.position.y = 2.05; egitmen.root.add(egitmenAd);
const egitmenHit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.6), new THREE.MeshBasicMaterial({ visible: false })); egitmenHit.position.y = 0.9; egitmen.root.add(egitmenHit);
hedefEkle(egitmenHit, { tur: 'ui', onClick: () => tekrarOku() });
function egitmenYerlestir(yer) {
  if (yer === 'abdest') {
    const t = cami.sadirvan.userData.tabure(1);
    egitmen.root.position.copy(t.pos); egitmen.root.rotation.y = t.yuz; egitmen.yerOffset = 0;
  } else if (yer === 'namaz') {
    egitmen.root.position.set(-2.4, 0, -4.05); egitmen.root.rotation.y = Math.PI;
  } else { // karşılama: avlu girişinde
    egitmen.root.position.set(-2.5, 0, 22.6); egitmen.root.rotation.y = 0.7;
  }
}
egitmenYerlestir('karsilama');
egitmen.play([['kiyam', 3], ['otur_dua', 0.01]].slice(0, 1));

// ---------- Panel ----------
const PW = 1.5, PH = 1.03, CW = 1600, CH = 1100;
const panel = new THREE.Group(); scene.add(panel);
let sayfaCiz = () => {};
const pd = yaziDoku(CW, CH, (g, w, h) => {
  g.fillStyle = 'rgba(10,32,27,0.94)'; rr(g, 0, 0, w, h, 40); g.fill();
  g.strokeStyle = '#d4a24c'; g.lineWidth = 6; rr(g, 10, 10, w - 20, h - 20, 32); g.stroke();
  // başlık şeridi
  g.fillStyle = '#d4a24c'; g.font = `bold 34px ${FONT}`; g.fillText('DİJİTAL CAMİ', 48, 64);
  const m = mz(); g.font = `bold 30px ${FONT}`; const t = 'Mezhep: ' + m.ad, tw = g.measureText(t).width;
  g.fillStyle = m.renk; rr(g, w - tw - 84, 30, tw + 40, 48, 24); g.fill(); g.fillStyle = '#0a201b'; g.fillText(t, w - tw - 64, 64);
  g.strokeStyle = 'rgba(212,162,76,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 92); g.lineTo(w - 40, 92); g.stroke();
  sayfaCiz(g, w, h);
});
const panelYuz = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: pd.tex, transparent: true }));
panel.add(panelYuz);
const panelArka = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ color: 0x0a201b, side: THREE.BackSide })); panel.add(panelArka);
const dugmeG = new THREE.Group(); dugmeG.position.y = -PH / 2 - 0.06; panel.add(dugmeG);
hedefEkle(panelYuz, { tur: 'panel' });
let dugmeler = [];
function dugmeKur(satirlarListe) {
  dugmeler.forEach(b => { b.sil(); dugmeG.remove(b); }); dugmeler = [];
  satirlarListe.forEach((satir, si) => {
    const n = satir.length, gap = 0.02, w = Math.min(0.48, (PW - gap * (n - 1)) / n);
    satir.forEach((d, i) => {
      const b = dugme(d[0], d[1], d[2], d[3] || w, 0.075);
      b.position.set((i - (n - 1) / 2) * (w + gap), -si * 0.092, 0); dugmeG.add(b); dugmeler.push(b);
      if (d[4]) b.setActive(true);
    });
  });
}
function paneliOnumeKoy(mesafe = 1.7, yukseklik = null) {
  if (!renderer.xr.isPresenting) { camera.position.y = gozY; camera.rotation.set(pitch, yaw, 0); }
  rig.updateMatrixWorld(true);
  const p = camera.getWorldPosition(new V3()), q = camera.getWorldQuaternion(new THREE.Quaternion());
  const ileri = new V3(0, 0, -1).applyQuaternion(q); ileri.y = 0; ileri.normalize();
  panel.position.copy(p).addScaledVector(ileri, mesafe); panel.position.y = yukseklik ?? Math.max(1.2, p.y - 0.1);
  panel.lookAt(p.x, panel.position.y, p.z);
}
function paneliKoy(pos, bakis) { panel.position.copy(pos); panel.lookAt(bakis.x, pos.y, bakis.z); }

// ---------- Işınlanma ----------
function bakisYaw(from, to) { return Math.atan2(-(to.x - from.x), -(to.z - from.z)); }
function isinlan(pos, bakYaw = null) {
  const xr = renderer.xr.isPresenting;
  if (!xr) {
    rig.position.set(pos.x, 0, pos.z); rig.rotation.y = 0;
    if (bakYaw != null) { yaw = bakYaw; pitch = -0.08; }
  } else {
    const camL = camera.position.clone(); // rig'e göre başın yeri
    if (bakYaw != null) { const camYaw = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ').y; rig.rotation.y = bakYaw - camYaw; }
    const off = new V3(camL.x, 0, camL.z).applyAxisAngle(new V3(0, 1, 0), rig.rotation.y);
    rig.position.set(pos.x - off.x, 0, pos.z - off.z);
  }
  blip(420, 0.12, 'sine', 0.05);
}
function serbest(x, z) {
  const ic = (x > HARIM.x0 + 0.3 && x < HARIM.x1 - 0.3 && z > HARIM.z0 + 0.3 && z < HARIM.z1 - 0.3)
    || (Math.abs(x) < 1.3 && z >= HARIM.z1 - 0.4 && z <= HARIM.z1 + 0.8)
    || (x > AVLU.x0 + 0.3 && x < AVLU.x1 - 0.3 && z > AVLU.z0 + 0.4 && z < AVLU.z1 - 0.3);
  if (!ic) return false;
  for (const e of cami.engeller) {
    if (e.r != null) { if ((x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + 0.15) ** 2) return false; }
    else if (x > e.x0 - 0.15 && x < e.x1 + 0.15 && z > e.z0 - 0.15 && z < e.z1 + 0.15) return false;
  }
  return true;
}
const isinHalka = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 32), new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.8, depthWrite: false }));
isinHalka.rotation.x = -Math.PI / 2; isinHalka.visible = false; scene.add(isinHalka);
cami.zeminler.forEach(z => hedefEkle(z, { tur: 'zemin' }));

// =====================================================================
//  SAYFALAR
// =====================================================================
let sayfa = 'menu', ders = null, adimI = 0, metinI = 0;
const renk = { yesil: 0x0f766e, altin: 0xb7791f, mavi: 0x1e40af, gri: 0x475569, kirmizi: 0xb91c1c, mor: 0x6d28d9 };

function mezhepDegistir() {
  const i = MEZHEPLER.findIndex(m => m.id === mezhep); mezhep = MEZHEPLER[(i + 1) % MEZHEPLER.length].id; sakla('mezhep', mezhep);
  cemaatGuncelle(); goster(sayfa, false);
  if (ders) adimOynat();
}
function sesDegistir() { sesAcik = !sesAcik; sakla('ses', sesAcik ? '1' : '0'); if (!sesAcik) sus(); goster(sayfa, false); }
const sesYazi = () => !hasTTS ? 'Ses: yok' : (seslerYuklendi && !trSes) ? 'Ses: Türkçe yok' : sesAcik ? 'Ses: Açık' : 'Ses: Kapalı';

function goster(s, konumla = true) {
  sayfa = s; panel.visible = true;
  const ortak = [[`Mezhep: ${mz().ad} ▸`, renk.mor, mezhepDegistir], [sesYazi(), renk.gri, sesDegistir], ['Ana menü', renk.gri, () => menuyeDon()]];
  if (s === 'menu') {
    ders = null;
    sayfaCiz = (g, w, h) => {
      bloklar(g, [
        { text: 'Hoş geldin! Esselâmü aleyküm.', size: 64, bold: true, color: '#fde68a', gap: 30 },
        { text: 'Bu dijital camide abdest almayı ve namaz kılmayı adım adım öğrenebilir, bulunduğun yere göre kıble yönünü ve namaz vakitlerini görebilir, uzaktaki arkadaşlarınla aynı camide cemaat olabilirsin.', size: 38, color: '#e2e8f0', gap: 24 },
        { text: 'Mezhep seçimin anlatımı ve eğitmenin hareketlerini değiştirir. Dört mezhebin farklı uyguladığı yerler her adımda ayrıca not edilir.', size: 32, color: '#94a3b8', gap: 22 },
        { text: 'Bilgisayarda: sürükle = bak · WASD = yürü · zemine tıkla = ışınlan · M = menü\nQuest\'te: tetik = seç · zemine tetik = ışınlan · sol çubuk = yürü · sağ çubuk = dön · B/Y = menü', size: 28, color: '#5eead4', box: 'rgba(94,234,212,.08)', gap: 30 },
        { text: 'Rehber\'e dokunursan anlattığını tekrar okur. Bu uygulama öğretim amaçlıdır; sorularında müftülüğe ya da Alo Fetva 190 hattına danışabilirsin.', size: 26, color: '#94a3b8', gap: 22 },
      ], 60, 110, w - 120, h - 30);
    };
    dugmeKur([
      [['Abdest öğren', renk.yesil, () => dersBasla('abdest')], ['Namaz öğren', renk.yesil, () => dersBasla('namaz')], ['Çevrimiçi cemaat', renk.mavi, () => goster('cemaat')]],
      [['Kıble yönü', renk.altin, () => goster('kible')], ['Vakitler ve rekâtlar', renk.altin, () => goster('vakit')], ['Kaynaklar', renk.gri, () => goster('kaynak')]],
      ortak.slice(0, 2),
    ]);
    if (konumla) { egitmenYerlestir('karsilama'); egitmen.play([['kiyam', 3]]); }
  } else if (s === 'ders') {
    sayfaCiz = dersCiz;
    const st = ders.adimlar[adimI], metinler = adimMetinleri(st);
    const satir1 = [['◀ Geri', renk.gri, () => adimGit(-1)], ['Tekrar oku', renk.altin, () => tekrarOku()], [adimI < ders.adimlar.length - 1 ? 'İleri ▶' : 'Bitir ✓', renk.yesil, () => adimGit(1)]];
    if (metinler.length > 1) satir1.splice(2, 0, [`Dua ${metinI + 1}/${metinler.length} ▸`, renk.mavi, () => { metinI = (metinI + 1) % metinler.length; goster('ders', false); }]);
    const satir2 = ders.tur === 'abdest' ? [['Farzlar ve bozanlar', renk.mavi, () => goster('abdestBilgi', false)], ...ortak] : [['Vakit ve rekâtlar', renk.mavi, () => goster('vakit', false)], ...ortak];
    dugmeKur([satir1, satir2]);
  } else if (s === 'abdestBilgi') {
    sayfaCiz = (g, w, h) => {
      const list = [{ text: 'Abdestin farzları', size: 52, bold: true, color: '#fde68a', gap: 26 }];
      for (const m of MEZHEPLER) list.push({ etiket: m.ad, etiketRenk: m.renk, text: ABDEST_FARZ[m.id], size: 30, color: '#e2e8f0', box: m.id === mezhep ? 'rgba(255,255,255,.1)' : null, kenar: m.id === mezhep ? m.renk : null, gap: 10 });
      list.push({ text: 'Abdesti bozan durumlar', size: 44, bold: true, color: '#fde68a', gap: 26 }, { text: ABDEST_BOZAN.ortak, size: 30, color: '#e2e8f0' }, { etiket: mz().ad, etiketRenk: mz().renk, text: ABDEST_BOZAN[mezhep], size: 30, color: '#e2e8f0', box: 'rgba(255,255,255,.08)', kenar: mz().renk });
      bloklar(g, list, 60, 100, w - 120, h - 30);
    };
    dugmeKur([[['◀ Derse dön', renk.yesil, () => goster('ders', false)], ...ortak]]);
  } else if (s === 'vakit') {
    sayfaCiz = vakitCiz;
    dugmeKur([[['Konumumu kullan', renk.yesil, konumIste], [`Şehir: ${konum.ad} ▸`, renk.altin, sehirDegistir], ['Kıble yönü', renk.altin, () => goster('kible', false)]], ders ? [['◀ Derse dön', renk.yesil, () => goster('ders', false)], ...ortak] : ortak]);
  } else if (s === 'kible') {
    sayfaCiz = kibleCiz;
    dugmeKur([[['Konumumu kullan', renk.yesil, konumIste], [`Şehir: ${konum.ad} ▸`, renk.altin, sehirDegistir], ['Pusulaya git', renk.mavi, () => { isinlan(new V3(0.4, 0, 11.1), 0); pitch = -0.55; setTimeout(() => paneliKoy(new V3(2.6, 1.5, 9.9), new V3(0.4, 1.5, 11.1)), 50); }]], [['Vakitler', renk.altin, () => goster('vakit', false)], ...ortak]]);
  } else if (s === 'kaynak') {
    sayfaCiz = (g, w, h) => bloklar(g, [
      { text: 'Kaynaklar ve notlar', size: 52, bold: true, color: '#fde68a', gap: 26 },
      ...KAYNAKLAR.map(k => ({ text: '• ' + k, size: 32, color: '#e2e8f0', gap: 12 })),
      { text: 'Mezhep notları özet niteliğindedir; aynı mezhep içinde farklı görüşler ve özel durumlar (yolculuk, hastalık, mest üzerine mesh, teyemmüm vb.) bulunabilir. Eğitmenin hareketleri yaklaşık bir gösterimdir.', size: 28, color: '#94a3b8', gap: 26 },
      { text: 'Kıble ve vakitler cihazında hesaplanır, konumun hiçbir sunucuya gönderilmez. Çevrimiçi cemaatte yalnızca takma adın, avatar rengin ve camideki yerin paylaşılır.', size: 28, color: '#94a3b8' },
    ], 60, 100, w - 120, h - 30);
    dugmeKur([ortak]);
  } else if (s === 'cemaat') {
    sayfaCiz = cemaatCiz; cemaatDugmeleri();
  }
  pd.yenile();
  if (konumla && s !== 'ders') paneliOnumeKoy();
}
function menuyeDon() { sus(); cami.sadirvan.userData.akit(-1); suAkit(false); goster('menu', false); paneliOnumeKoy(); }

// ---------- Dersler ----------
function adimMetinleri(st) { return [st.ek, st.metin, ...(st.ekler || [])].filter(Boolean); }
function dersBasla(tur) {
  ders = { tur, adimlar: tur === 'abdest' ? ABDEST : NAMAZ }; adimI = 0; metinI = 0;
  egitmenYerlestir(tur);
  const e = egitmen.root.position;
  // izleyici eğitmeni yandan görür; panel bakış yönünden biraz yana, 2 m öteye
  const yerlesim = (izle, aci) => {
    const d = e.clone().sub(izle).setY(0).normalize(), r = d.clone().applyAxisAngle(new V3(0, 1, 0), aci);
    isinlan(izle, bakisYaw(izle, izle.clone().add(d.clone().applyAxisAngle(new V3(0, 1, 0), aci * 0.5))));
    paneliKoy(izle.clone().addScaledVector(r, 2.0).setY(1.5), izle.clone().setY(1.5));
  };
  if (tur === 'abdest') {
    const a = 0.5 / 8 * Math.PI * 2; // komşu taburenin hizası, sütun halkasının içi
    yerlesim(new V3(Math.sin(a) * 2.95, 0, Math.cos(a) * 2.95).add(SADIRVAN), -0.75);
    cami.sadirvan.userData.akit(1);
  } else {
    yerlesim(new V3(-0.1, 0, -3.5), -0.6);
    cami.sadirvan.userData.akit(-1); suAkit(false);
  }
  adimOynat(); goster('ders', false); tekrarOku();
}
function adimOynat() {
  const st = ders.adimlar[adimI];
  egitmen.play(st.poz, { mezhep, adim: st.adim || '', tekrar: st.tekrar || 1 });
  if (ders.tur === 'abdest') suAkit(adimI >= 2 && adimI <= 9 && !/bas_|kulak|boyun/.test(st.poz[0][0]));
}
function adimGit(d) {
  const n = ders.adimlar.length;
  if (d > 0 && adimI === n - 1) {
    soyle(ders.tur === 'abdest' ? 'Tebrikler, abdesti tamamladın. Şimdi namaz öğrenmeye geçebilirsin.' : 'Tebrikler! Namazı adım adım tamamladın. Allah kabul etsin.');
    if (ders.tur === 'abdest') return dersBasla('namaz');
    return menuyeDon();
  }
  adimI = Math.max(0, Math.min(n - 1, adimI + d)); metinI = 0;
  adimOynat(); goster('ders', false); tekrarOku();
}
function tekrarOku() {
  if (!ders) { soyle(sayfa === 'menu' ? 'Esselâmü aleyküm, Dijital Cami\'ye hoş geldin. Menüden abdest ya da namaz öğrenmeyi seçebilirsin.' : ''); return; }
  const st = ders.adimlar[adimI], mt = adimMetinleri(st)[metinI];
  let s = `${st.baslik}. ${st.anlat}`;
  if (mt) s += ` ${METIN[mt].ad} anlamı: ${METIN[mt].meal}`;
  if (st.not) s += ` ${mz().ad} mezhebine göre: ${st.not[mezhep]}`;
  soyle(s);
}
function dersCiz(g, w, h) {
  const st = ders.adimlar[adimI], mt = adimMetinleri(st)[metinI], M = mt && METIN[mt];
  g.fillStyle = '#5eead4'; g.font = `bold 30px ${FONT}`;
  g.fillText(`${ders.tur === 'abdest' ? 'ABDEST' : 'NAMAZ · sabah farzı (2 rekât)'} · ${adimI + 1}/${ders.adimlar.length}`, 60, 140);
  // ilerleme çubuğu
  g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, w - 460, 116, 400, 16, 8); g.fill();
  g.fillStyle = '#5eead4'; rr(g, w - 460, 116, 400 * (adimI + 1) / ders.adimlar.length, 16, 8); g.fill();
  const list = [{ text: st.baslik + (st.farz ? '  · FARZ' : ''), size: 62, bold: true, color: '#fde68a', gap: 26 }, { text: st.anlat, size: 42, color: '#e2e8f0', gap: 18 }];
  if (M) {
    list.push({ etiket: M.ad, etiketRenk: '#d4a24c', text: M.ar, ar: true, size: 62, color: '#fff7e0', box: 'rgba(212,162,76,.12)', gap: 22 });
    list.push({ text: M.ok, size: 38, italic: true, color: '#fcd34d', gap: 14 });
    list.push({ text: 'Anlamı: ' + M.meal, size: 36, color: '#cbd5e1', gap: 10 });
  }
  if (st.not) list.push({ etiket: mz().ad + ' mezhebine göre', etiketRenk: mz().renk, text: st.not[mezhep], size: 38, color: '#f1f5f9', box: 'rgba(255,255,255,.07)', kenar: mz().renk, gap: 22 });
  bloklar(g, list, 60, 150, w - 120, h - 30);
}

// ---------- Kıble ve vakitler ----------
function konumIste() {
  if (!navigator.geolocation) { konumMesaj = 'Bu tarayıcı konum vermiyor; şehir seç.'; return goster(sayfa, false); }
  konumMesaj = 'Konum izni isteniyor…'; goster(sayfa, false);
  navigator.geolocation.getCurrentPosition(p => {
    konum = { ad: 'Konumun', lat: +p.coords.latitude.toFixed(3), lng: +p.coords.longitude.toFixed(3), tz: Intl.DateTimeFormat().resolvedOptions().timeZone };
    sakla('konum', konum); konumMesaj = 'Konumun kullanılıyor (cihazında hesaplandı).'; konumUygula(); goster(sayfa, false);
  }, e => {
    konumMesaj = e.code === 1 ? 'Konum izni verilmedi. "Şehir" düğmesiyle şehrini seçebilirsin.' : 'Konum alınamadı; şehir seç.' + (renderer.xr.isPresenting ? ' (VR içinde izin penceresi açılmayabilir; VR\'a girmeden önce dene.)' : '');
    goster(sayfa, false);
  }, { timeout: 12000, maximumAge: 600000 });
}
function sehirDegistir() {
  const i = SEHIRLER.findIndex(s => s.ad === konum.ad); konum = SEHIRLER[(i + 1) % SEHIRLER.length]; sakla('konum', konum); konumMesaj = '';
  konumUygula(); goster(sayfa, false);
}
function konumUygula() { cami.pusula.userData.ciz(kibleAcisi(konum.lat, konum.lng), konum.ad); htmlSehir.value = konum.ad; }
function kibleCiz(g, w, h) {
  const a = kibleAcisi(konum.lat, konum.lng), km = kabeyeUzaklik(konum.lat, konum.lng);
  const cx = 330, cy = 560, R = 250;
  g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.strokeStyle = '#d4a24c'; g.lineWidth = 10; g.stroke();
  g.strokeStyle = '#8c6b33'; g.lineWidth = 3;
  for (let i = 0; i < 72; i++) { const t = i * Math.PI / 36, r2 = i % 18 === 0 ? R - 50 : i % 2 ? R - 18 : R - 30; g.beginPath(); g.moveTo(cx + Math.sin(t) * (R - 6), cy - Math.cos(t) * (R - 6)); g.lineTo(cx + Math.sin(t) * r2, cy - Math.cos(t) * r2); g.stroke(); }
  g.font = `bold 40px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  [['K', 0, '#b91c1c'], ['D', 90, '#3b2c1e'], ['G', 180, '#3b2c1e'], ['B', 270, '#3b2c1e']].forEach(([t, d, c]) => { const r = d * Math.PI / 180; g.fillStyle = c; g.fillText(t, cx + Math.sin(r) * (R - 80), cy - Math.cos(r) * (R - 80)); });
  const r = a * Math.PI / 180;
  g.save(); g.translate(cx, cy); g.rotate(r);
  g.fillStyle = '#0e3b2e'; g.beginPath(); g.moveTo(0, -R + 40); g.lineTo(30, 0); g.lineTo(-30, 0); g.closePath(); g.fill();
  g.fillStyle = '#94a3b8'; g.beginPath(); g.moveTo(0, R - 70); g.lineTo(18, 0); g.lineTo(-18, 0); g.closePath(); g.fill();
  g.fillStyle = '#1f2937'; g.fillRect(-22, -R + 8, 44, 36); g.strokeStyle = '#d4a24c'; g.lineWidth = 4; g.beginPath(); g.moveTo(-22, -R + 20); g.lineTo(22, -R + 20); g.stroke();
  g.restore();
  g.fillStyle = '#d4a24c'; g.beginPath(); g.arc(cx, cy, 16, 0, 7); g.fill();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  bloklar(g, [
    { text: 'Kıble yönü', size: 54, bold: true, color: '#fde68a', gap: 20 },
    { text: `${konum.ad} için kıble, kuzeyden saat yönünde ${a.toFixed(1)}° (${yonAdi(a)}).`, size: 36, color: '#e2e8f0', gap: 18 },
    { text: `Kâbe'ye kuş uçuşu uzaklık: ${Math.round(km).toLocaleString('tr-TR')} km`, size: 32, color: '#fcd34d', gap: 14 },
    { text: 'Gerçek hayatta: telefon pusulasıyla kuzeyi bul, sonra saat yönünde bu açı kadar dön. Kâbe\'ye giden en kısa yol (büyük daire) hesaplanır.', size: 28, color: '#cbd5e1', gap: 20 },
    { text: 'Bu camide mihrap kıble yönündedir. Avludaki pusula da şehrinin kıble açısına göre çizilir.', size: 28, color: '#94a3b8', gap: 16 },
    { text: konumMesaj || 'Konum izni verirsen kıble cihazında hesaplanır; konumun hiçbir yere gönderilmez.', size: 26, color: '#5eead4', box: 'rgba(94,234,212,.08)', gap: 20 },
  ], 640, 110, w - 700, h - 30);
}
function vakitCiz(g, w, h) {
  const gun = yerelGun(konum.tz), v = vakitler(konum.lat, konum.lng, gun), now = new Date();
  let sonraki = Object.keys(v).find(k => v[k] && v[k] > now);
  let hedef = sonraki ? v[sonraki] : null;
  if (!sonraki) { const yarin = new Date(Date.UTC(gun.y, gun.m - 1, gun.d) + 864e5); const v2 = vakitler(konum.lat, konum.lng, { y: yarin.getUTCFullYear(), m: yarin.getUTCMonth() + 1, d: yarin.getUTCDate() }); sonraki = 'imsak'; hedef = v2.imsak; }
  g.fillStyle = '#fde68a'; g.font = `bold 52px ${FONT}`; g.fillText(`Namaz vakitleri · ${konum.ad}`, 60, 160);
  g.fillStyle = '#94a3b8'; g.font = `28px ${FONT}`; g.fillText(`${String(gun.d).padStart(2, '0')}.${String(gun.m).padStart(2, '0')}.${gun.y} · yaklaşık, Diyanet yöntemiyle hesaplandı`, 60, 206);
  Object.keys(VAKIT_ADLARI).forEach((k, i) => {
    const x = 60 + (i % 3) * 330, y = 232 + Math.floor(i / 3) * 128, on = k === sonraki;
    g.fillStyle = on ? 'rgba(94,234,212,.2)' : 'rgba(255,255,255,.06)'; rr(g, x, y, 310, 112, 18); g.fill();
    if (on) { g.strokeStyle = '#5eead4'; g.lineWidth = 4; g.stroke(); }
    g.fillStyle = '#cbd5e1'; g.font = `30px ${FONT}`; g.fillText(VAKIT_ADLARI[k], x + 22, y + 42);
    g.fillStyle = '#fff'; g.font = `bold 50px ${FONT}`; g.fillText(saat(v[k], konum.tz), x + 22, y + 96);
  });
  if (hedef) {
    const dk = Math.max(0, Math.round((hedef - now) / 60000));
    g.fillStyle = '#5eead4'; g.font = `bold 32px ${FONT}`; g.fillText(`${VAKIT_ADLARI[sonraki]} vaktine ${Math.floor(dk / 60)} sa ${dk % 60} dk`, 1080, 280);
  }
  if (mezhep === 'hanefi') {
    const v2 = vakitler(konum.lat, konum.lng, gun, 2);
    g.fillStyle = '#94a3b8'; g.font = `26px ${FONT}`;
    const s = satirlar(g, `İkindi: Diyanet takvimi gölge 1 boy (asr-ı evvel) kullanır. Ebû Hanîfe'nin görüşü 2 boy (asr-ı sânî): ${saat(v2.ikindi, konum.tz)}`, 440);
    s.forEach((l, i) => g.fillText(l, 1080, 330 + i * 34));
  }
  const list = [{ text: 'Vakitlere göre rekâtlar', size: 40, bold: true, color: '#fde68a', gap: 0 }];
  bloklar(g, list, 60, 500, w - 120, 560);
  REKAT.forEach(([ad, r], i) => {
    const y = 600 + i * 58; g.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(255,255,255,.08)'; g.fillRect(60, y - 40, w - 120, 56);
    g.fillStyle = '#fcd34d'; g.font = `bold 32px ${FONT}`; g.fillText(ad, 80, y); g.fillStyle = '#e2e8f0'; g.font = `32px ${FONT}`; g.fillText(r, 420, y);
  });
  bloklar(g, [{ etiket: mz().ad, etiketRenk: mz().renk, text: REKAT_NOT[mezhep], size: 26, color: '#e2e8f0', box: 'rgba(255,255,255,.07)', kenar: mz().renk }, ...(konumMesaj ? [{ text: konumMesaj, size: 24, color: '#5eead4', gap: 8 }] : [])], 60, 880, w - 120, h - 20);
}

// =====================================================================
//  ÇEVRİMİÇİ CEMAAT
// =====================================================================
const RENKLER = ['#2563eb', '#059669', '#b45309', '#7c3aed', '#be123c', '#0e7490', '#4d7c0f', '#a16207'];
const benimId = Math.random().toString(36).slice(2, 10);
const ben = {
  id: benimId, ad: oku('ad', 'Misafir-' + Math.floor(1000 + Math.random() * 9000)), renk: oku('renk', RENKLER[Math.floor(Math.random() * RENKLER.length)]),
  gorunum: oku('gorunum', 'takke'), mezhep, katilis: 0, imam: false, imamSince: 0, x: 0, z: 0, ry: 0, safta: false, namaz: null,
};
let cemaatDurum = 'Bağlı değil';
const cemaat = new Cemaat({ onDegisim: () => { if (sayfa === 'cemaat') goster('cemaat', false); }, onDurum: d => { cemaatDurum = d; if (sayfa === 'cemaat') { cemaatDugmeleri(); pd.yenile(); } } });
cemaat.ben = ben;
const odaAdi = (new URLSearchParams(location.search).get('oda') || 'genel').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24) || 'genel';
const CEMAAT_ADIMLARI = NAMAZ.slice(1, 14);
const avatarlar = new Map(); // id → {ins, ad, pos, hedef, adimKey}

function cemaatGuncelle() { ben.mezhep = mezhep; ben.ad = htmlAd?.value?.trim().slice(0, 24) || ben.ad; }
function imamBenMi() { return cemaat.imam()?.id === ben.id; }
function namazDurumu() { const i = cemaat.imam(); return i?.namaz || null; }
function benimYerim() {
  if (imamBenMi()) return IMAM_YERI.clone();
  const s = cemaat.saflar().get(ben.id); return s ? safYeri(s.saf, s.sira) : null;
}
function safaGec() {
  ben.safta = true; cemaat.gonder();
  setTimeout(() => { const y = benimYerim(); if (y) { isinlan(y.clone().setY(0), Math.PI * 0 + bakisYaw(y, y.clone().add(new V3(0, 0, -1)))); setTimeout(() => cemaatPaneli(), 30); } }, 50);
}
function cemaatPaneli() {
  const y = benimYerim() || camera.getWorldPosition(new V3());
  paneliKoy(new V3(y.x - 1.9, 1.45, y.z - 1.1), new V3(y.x, 1.45, y.z));
}
function imamAdim(d) {
  const n = ben.namaz;
  if (!n) { ben.namaz = { adim: 0, bas: Date.now(), oto: ben.namaz?.oto ?? true }; }
  else {
    const a = n.adim + d;
    if (a >= CEMAAT_ADIMLARI.length) ben.namaz = null; // namaz bitti
    else ben.namaz = { ...n, adim: Math.max(0, a), bas: Date.now() };
  }
  cemaat.gonder(); goster('cemaat', false);
}
function cemaatDugmeleri() {
  const bagli = cemaat.istek, imam = imamBenMi(), nz = namazDurumu();
  const satirlar = [];
  satirlar.push([
    [bagli ? 'Cemaatten ayrıl' : `Cemaate katıl (oda: ${odaAdi})`, bagli ? renk.kirmizi : renk.yesil, () => {
      if (cemaat.istek) { cemaat.ayril(); ben.imam = false; ben.namaz = null; ben.safta = false; avatarTemizle(); }
      else { cemaatGuncelle(); ben.katilis = Date.now() + Math.random(); cemaat.baglan(odaAdi); }
      goster('cemaat', false);
    }],
    [`Görünüm: ${ben.gorunum === 'ortu' ? 'Başörtülü' : 'Takkeli'} ▸`, renk.mor, () => { ben.gorunum = ben.gorunum === 'ortu' ? 'takke' : 'ortu'; sakla('gorunum', ben.gorunum); cemaat.gonder(); goster('cemaat', false); }],
    ['Renk ▸', renk.gri, () => { ben.renk = RENKLER[(RENKLER.indexOf(ben.renk) + 1) % RENKLER.length]; sakla('renk', ben.renk); cemaat.gonder(); goster('cemaat', false); }, 0.26],
  ]);
  if (bagli) {
    satirlar.push([
      [ben.safta ? 'Safa yeniden geç' : 'Safa geç', renk.yesil, safaGec],
      [imam ? 'İmamlığı bırak' : (cemaat.imam() ? 'İmam var' : 'İmam ol'), renk.altin, () => {
        if (imam) { ben.imam = false; ben.namaz = null; }
        else if (!cemaat.imam()) { ben.imam = true; ben.imamSince = Date.now(); ben.safta = true; }
        cemaat.gonder(); goster('cemaat', false); if (ben.imam) safaGec();
      }],
    ]);
    if (imam) satirlar.push(nz
      ? [['◀', renk.gri, () => imamAdim(-1), 0.2], [`Sonraki hareket ▶`, renk.yesil, () => imamAdim(1)], [`Otomatik: ${nz.oto ? 'Açık' : 'Kapalı'}`, renk.mavi, () => { ben.namaz = { ...ben.namaz, oto: !ben.namaz.oto }; cemaat.gonder(); goster('cemaat', false); }], ['Bitir', renk.kirmizi, () => { ben.namaz = null; cemaat.gonder(); goster('cemaat', false); }, 0.2]]
      : [['Sabah namazı farzını başlat (2 rekât)', renk.yesil, () => imamAdim(0), 0.8]]);
  }
  satirlar.push([[`Mezhep: ${mz().ad} ▸`, renk.mor, mezhepDegistir], [sesYazi(), renk.gri, sesDegistir], ['Ana menü', renk.gri, () => menuyeDon()]]);
  dugmeKur(satirlar);
}
function cemaatCiz(g, w, h) {
  const nz = namazDurumu(), imam = cemaat.imam(), saflar = cemaat.saflar();
  const list = [{ text: 'Çevrimiçi cemaat', size: 52, bold: true, color: '#fde68a', gap: 20 }];
  if (!cemaat.istek) {
    list.push({ text: 'Cemaate katılınca aynı odadaki herkes bu camide avatarıyla görünür. Bir kişi imam olur, diğerleri "Safa geç" ile saflara dizilir. İmam namazı başlatıp hareketleri ilerletir; herkesin avatarı imama uyar.', size: 32, color: '#e2e8f0', gap: 14 },
      { text: `Oda: ${odaAdi} · Takma ad: ${ben.ad}\nArkadaşlarınla ayrı bir odada buluşmak için adresin sonuna ?oda=isim ekleyin (ör. ?oda=aile).`, size: 28, color: '#5eead4', box: 'rgba(94,234,212,.08)', gap: 16 },
      { text: 'Başörtülü avatarlar arkadaki kadınlar saflarına, takkeli avatarlar öndeki saflara yerleşir. Paylaşılan tek şey takma adın, avatar görünümün ve camideki yerindir.', size: 26, color: '#94a3b8', gap: 14 });
  } else {
    list.push({ text: `Durum: ${cemaatDurum}${cemaat.bilgi ? ' · ' + cemaat.bilgi : ''} · Oda: ${odaAdi} · Sen: ${ben.ad}`, size: 28, color: '#5eead4', gap: 10 });
    if (nz) {
      const st = CEMAAT_ADIMLARI[nz.adim];
      list.push({ etiket: `İmam ${imam?.ad || ''} ile namaz · hareket ${nz.adim + 1}/${CEMAAT_ADIMLARI.length}`, etiketRenk: '#fcd34d', text: st.baslik + ' — ' + st.anlat, size: 30, color: '#f1f5f9', box: 'rgba(212,162,76,.12)', gap: 14 });
      const mk = st.metin && METIN[st.metin];
      if (mk) list.push({ text: mk.ar, ar: true, size: 40, color: '#fff7e0', gap: 6 }, { text: mk.ok, size: 26, italic: true, color: '#fcd34d', gap: 4 });
      if (st.not) list.push({ etiket: mz().ad, etiketRenk: mz().renk, text: st.not[mezhep], size: 26, color: '#e2e8f0', box: 'rgba(255,255,255,.07)', kenar: mz().renk, gap: 10 });
    } else {
      list.push({ text: imam ? `İmam: ${imam.ad}. İmamın namazı başlatması bekleniyor.` : 'Henüz imam yok. Biri "İmam ol" diyerek imamlığı üstlenebilir.', size: 32, color: '#e2e8f0', gap: 14 });
    }
    const kisiler = cemaat.hepsi().map(k => {
      const s = saflar.get(k.id), rol = k.id === imam?.id ? 'imam' : s ? `${s.saf + 1}. saf` : 'camide geziyor';
      return `${k.benim ? '▸ ' : '• '}${k.ad} (${MEZHEPLER.find(m => m.id === k.mezhep)?.ad || '?'}) — ${rol}`;
    });
    list.push({ etiket: `Camide ${kisiler.length} kişi`, etiketRenk: '#94a3b8', text: kisiler.slice(0, 12).join('\n') + (kisiler.length > 12 ? `\n… ve ${kisiler.length - 12} kişi daha` : ''), size: 26, color: '#cbd5e1', box: 'rgba(255,255,255,.05)', gap: 14 });
  }
  bloklar(g, list, 60, 100, w - 120, h - 20);
}
function avatarTemizle() { for (const [id, a] of avatarlar) { scene.remove(a.ins.root); } avatarlar.clear(); }
function avatarGuncelle(dt) {
  const kisiler = cemaat.istek ? [...cemaat.kisiler.values()] : [];
  const canli = new Set(kisiler.map(k => k.id));
  for (const [id, a] of avatarlar) if (!canli.has(id)) { scene.remove(a.ins.root); avatarlar.delete(id); }
  const imam = cemaat.imam(), saflar = cemaat.saflar(), nz = imam?.namaz;
  for (const k of kisiler) {
    let a = avatarlar.get(k.id);
    const gorunumKey = k.gorunum + k.renk;
    if (a && a.gorunumKey !== gorunumKey) { scene.remove(a.ins.root); avatarlar.delete(k.id); a = null; }
    if (!a) {
      const c = new THREE.Color(k.renk || '#2563eb');
      const ins = insan({ govde: c.getHex(), alt: c.clone().multiplyScalar(0.45).getHex(), bas: k.gorunum === 'ortu' ? c.clone().lerp(new THREE.Color(0xffffff), 0.5).getHex() : 0xffffff, basTipi: k.gorunum === 'ortu' ? 'ortu' : 'takke' });
      const ad = etiket(k.ad, 0.55, { font: 70, h: 140, bg: 'rgba(15,23,42,.8)' }); ad.position.y = 2.0; ins.root.add(ad);
      ins.root.position.set(k.x, 0, k.z); scene.add(ins.root);
      a = { ins, ad, gorunumKey, adimKey: '' }; avatarlar.set(k.id, a);
    }
    a.ad.setText(k.id === imam?.id ? `${k.ad} · İmam` : k.ad);
    let hedef, ry;
    if (k.id === imam?.id && k.safta) { hedef = IMAM_YERI; ry = Math.PI; }
    else if (k.safta && saflar.has(k.id)) { const s = saflar.get(k.id); hedef = safYeri(s.saf, s.sira); ry = Math.PI; }
    else { hedef = new V3(k.x, 0, k.z); ry = k.ry; }
    a.ins.root.position.lerp(hedef, Math.min(1, dt * 4));
    let fark = ry - a.ins.root.rotation.y; fark = Math.atan2(Math.sin(fark), Math.cos(fark)); a.ins.root.rotation.y += fark * Math.min(1, dt * 5);
    // namazdaki hareket: saftakiler imamın adımına uyar
    const key = nz && k.safta ? `${nz.adim}-${nz.bas}-${k.mezhep}` : 'serbest';
    if (key !== a.adimKey) {
      a.adimKey = key;
      if (nz && k.safta) { const st = CEMAAT_ADIMLARI[nz.adim]; a.ins.play(st.poz, { mezhep: k.mezhep || 'hanefi', adim: st.adim, dongu: false }); }
      else a.ins.setPose('kiyam');
    }
    a.ins.update(dt);
  }
}
// Namaz adımı değişince (imamın komutu) sesli tekbir ve panel
let sonAdimKey = '', otoT = 0;
const SOZ = { tekbir: 'Allâhü ekber', ruku: 'Allâhü ekber', secde: 'Allâhü ekber', celse: 'Allâhü ekber', ikinci: 'Allâhü ekber', oturus: 'Allâhü ekber', kavme: 'Semiallâhü limen hamideh', selam: 'Esselâmü aleyküm ve rahmetullâh' };
function namazTakip(dt) {
  const nz = cemaat.istek ? namazDurumu() : null;
  const key = nz ? `${nz.adim}-${nz.bas}` : '';
  if (key !== sonAdimKey) {
    sonAdimKey = key;
    if (nz) { const st = CEMAAT_ADIMLARI[nz.adim]; if (SOZ[st.adim]) soyle(SOZ[st.adim]); }
    if (sayfa === 'cemaat') goster('cemaat', false);
  }
  // imam: otomatik ilerleme
  if (nz && imamBenMi() && nz.oto) {
    const st = CEMAAT_ADIMLARI[nz.adim], sure = st.poz.reduce((s, p) => s + p[1], 0) * (st.tekrar || 1) + 2.5;
    if (Date.now() - nz.bas > sure * 1000) imamAdim(1);
  }
  // bilgisayarda: saftayken göz yüksekliği imamın hareketine uyar (VR'da gerçek bedenin)
  let hedefY = 1.6;
  if (nz && ben.safta && !renderer.xr.isPresenting) {
    const st = CEMAAT_ADIMLARI[nz.adim]; const t = (Date.now() - nz.bas) / 1000; let acc = 0, poz = st.poz[st.poz.length - 1][0];
    for (const [p, d] of st.poz) { acc += d; if (t < acc) { poz = p; break; } }
    const ad = pozCoz(poz, mezhep, st.adim);
    hedefY = /secde/.test(ad) ? 0.45 : /ruku/.test(ad) ? 1.05 : /iftiras|teverruk|selam|diz/.test(ad) ? 0.95 : 1.6;
  }
  gozY += (hedefY - gozY) * Math.min(1, dt * 3);
}

// =====================================================================
//  GİRİŞ (fare, klavye, VR kumandaları)
// =====================================================================
const raycaster = new THREE.Raycaster(); raycaster.far = 40;
const tmpM = new THREE.Matrix4();
function sec(ray) { raycaster.ray.copy(ray); return raycaster.intersectObjects(hedefler.filter(gorunur), false)[0] || null; }
function tikla(h) {
  if (!h) return;
  const u = h.object.userData;
  if (u.tur === 'ui') u.onClick?.();
  else if (u.tur === 'zemin') { if (serbest(h.point.x, h.point.z)) { isinlan(h.point, null); if (ben.safta && !imamBenMi()) { ben.safta = false; } } else blip(180, 0.1, 'square', 0.04); }
}
const ctrlFab = new XRControllerModelFactory();
const kumandalar = [0, 1].map(i => {
  const c = renderer.xr.getController(i);
  const cizgi = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(), new V3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.8 }));
  cizgi.scale.z = 4; c.add(cizgi); c.userData.cizgi = cizgi;
  c.addEventListener('connected', e => { c.userData.input = e.data; });
  c.addEventListener('disconnected', () => { c.userData.input = null; });
  c.addEventListener('selectstart', () => { audio(); tikla(sec(isinOf(c))); });
  rig.add(c);
  const grip = renderer.xr.getControllerGrip(i); grip.add(ctrlFab.createControllerModel(grip)); rig.add(grip);
  return c;
});
function isinOf(c) { tmpM.identity().extractRotation(c.matrixWorld); const r = new THREE.Ray(); r.origin.setFromMatrixPosition(c.matrixWorld); r.direction.set(0, 0, -1).applyMatrix4(tmpM); return r; }
renderer.xr.addEventListener('sessionstart', () => { setTimeout(() => { if (!ders) paneliOnumeKoy(1.6); }, 300); });
renderer.xr.addEventListener('sessionend', () => { camera.position.set(0, gozY, 0); rig.rotation.y = 0; });

const el = renderer.domElement;
const fare = new THREE.Vector2(-9, -9);
let surukle = false, hareket = 0;
const fareAyarla = e => fare.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
const fareIsini = () => { raycaster.setFromCamera(fare, camera); return raycaster.ray.clone(); };
el.addEventListener('pointerdown', e => { fareAyarla(e); audio(); surukle = true; hareket = 0; });
addEventListener('pointerup', e => { if (surukle && hareket < 6) tikla(sec(fareIsini())); surukle = false; });
el.addEventListener('pointermove', e => {
  fareAyarla(e);
  if (surukle) { hareket += Math.abs(e.movementX) + Math.abs(e.movementY); if (hareket > 6) { yaw -= e.movementX * 0.004; pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.004, -1.4, 1.3); } }
});
el.addEventListener('pointerleave', () => fare.set(-9, -9));
const tuslar = {};
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  tuslar[e.code] = true;
  if (e.code === 'KeyM') { if (panel.visible && sayfa === 'menu') panel.visible = false; else { goster('menu', false); paneliOnumeKoy(); } }
  if (ders && sayfa === 'ders' && (e.code === 'ArrowRight' || e.code === 'PageDown')) adimGit(1);
  if (ders && sayfa === 'ders' && (e.code === 'ArrowLeft' || e.code === 'PageUp')) adimGit(-1);
  if (e.code === 'KeyR') tekrarOku();
});
addEventListener('keyup', e => { tuslar[e.code] = false; });
addEventListener('blur', () => { for (const k in tuslar) tuslar[k] = false; });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

// ---------- HTML kısmı (bilgisayar) ----------
const htmlAd = document.getElementById('ad'), htmlSehir = document.getElementById('sehir');
htmlAd.value = ben.ad;
htmlAd.addEventListener('change', () => { ben.ad = htmlAd.value.trim().slice(0, 24) || ben.ad; htmlAd.value = ben.ad; sakla('ad', ben.ad); cemaat.gonder(); if (sayfa === 'cemaat') goster('cemaat', false); });
SEHIRLER.forEach(s => { const o = document.createElement('option'); o.textContent = s.ad; htmlSehir.appendChild(o); });
if (!SEHIRLER.some(s => s.ad === konum.ad)) { const o = document.createElement('option'); o.textContent = konum.ad; htmlSehir.prepend(o); }
htmlSehir.addEventListener('change', () => { const s = SEHIRLER.find(x => x.ad === htmlSehir.value); if (s) { konum = s; sakla('konum', konum); konumMesaj = ''; konumUygula(); goster(sayfa, false); } });
document.getElementById('menuBtn').addEventListener('click', () => { goster('menu', false); paneliOnumeKoy(); });
document.getElementById('konumBtn').addEventListener('click', () => { goster('kible'); konumIste(); });

// =====================================================================
//  BAŞLANGIÇ ve ANA DÖNGÜ
// =====================================================================
konumUygula();
isinlan(new V3(0, 0, 25.6), 0);
goster('menu', false);
paneliKoy(new V3(0.9, 1.5, 23.9), new V3(0, 1.5, 25.6));

const saat0 = new THREE.Clock();
let uzerinde = new Set(), donusKilit = false, menuTus = false, ileriTus = false, vakitT = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(saat0.getDelta(), 0.05), t = saat0.elapsedTime;
  const xr = renderer.xr.isPresenting;
  if (!xr) {
    camera.position.y = gozY; camera.rotation.set(pitch, yaw, 0);
    const f = ((tuslar.KeyW || tuslar.ArrowUp) ? 1 : 0) - ((tuslar.KeyS || tuslar.ArrowDown) ? 1 : 0), s = (tuslar.KeyD ? 1 : 0) - (tuslar.KeyA ? 1 : 0);
    if (tuslar.KeyQ) yaw += dt * 1.6; if (tuslar.KeyE) yaw -= dt * 1.6;
    if (f || s) {
      const hiz = (tuslar.ShiftLeft ? 3.2 : 1.8) * dt;
      const nx = rig.position.x + (-Math.sin(yaw) * f + Math.cos(yaw) * s) * hiz, nz = rig.position.z + (-Math.cos(yaw) * f - Math.sin(yaw) * s) * hiz;
      if (serbest(nx, rig.position.z)) rig.position.x = nx; if (serbest(rig.position.x, nz)) rig.position.z = nz;
      if (ben.safta && !imamBenMi()) ben.safta = false;
    }
  } else {
    // sol çubuk yürü, sağ çubuk dön; B/Y menü; A/X sonraki adım
    let ax = 0, mx = 0, my = 0, menuBas = false, ileriBas = false;
    for (const c of kumandalar) {
      const inp = c.userData.input, gp = inp?.gamepad; if (!gp) continue;
      const a = gp.axes;
      if (inp.handedness === 'left') { mx = a[2] || 0; my = a[3] || 0; } else { ax = a[2] || 0; }
      if (gp.buttons[5]?.pressed) menuBas = true;
      if (gp.buttons[4]?.pressed) ileriBas = true;
    }
    if (Math.abs(ax) > 0.7 && !donusKilit) {
      const bas = camera.getWorldPosition(new V3());
      rig.rotation.y -= Math.sign(ax) * Math.PI / 6; rig.updateMatrixWorld(true);
      const yeni = camera.getWorldPosition(new V3()); rig.position.x += bas.x - yeni.x; rig.position.z += bas.z - yeni.z;
      donusKilit = true;
    }
    if (Math.abs(ax) < 0.3) donusKilit = false;
    if (Math.hypot(mx, my) > 0.2) {
      const q = camera.getWorldQuaternion(new THREE.Quaternion()), ileri = new V3(0, 0, -1).applyQuaternion(q).setY(0).normalize(), sag = new V3(-ileri.z, 0, ileri.x);
      const d = ileri.multiplyScalar(-my).add(sag.multiplyScalar(mx)).multiplyScalar(dt * 1.8);
      const bas = camera.getWorldPosition(new V3());
      if (serbest(bas.x + d.x, bas.z)) rig.position.x += d.x; if (serbest(bas.x, bas.z + d.z)) rig.position.z += d.z;
      if (ben.safta && !imamBenMi()) ben.safta = false;
    }
    if (menuBas && !menuTus) { goster('menu', false); paneliOnumeKoy(1.6); }
    if (ileriBas && !ileriTus && ders && sayfa === 'ders') adimGit(1);
    menuTus = menuBas; ileriTus = ileriBas;
  }
  rig.updateMatrixWorld(true);

  // ışınlar: üzerine gelme ve ışınlanma halkası
  const isinlar = xr ? kumandalar.filter(c => c.userData.input).map(c => [c, isinOf(c)]) : (fare.x > -2 && !surukle ? [['fare', fareIsini()]] : []);
  const simdi = new Set(); isinHalka.visible = false;
  for (const [src, r] of isinlar) {
    const h = sec(r);
    if (src !== 'fare') src.userData.cizgi.scale.z = h ? h.distance : 4;
    if (!h) continue;
    if (h.object.userData.tur === 'zemin') { isinHalka.visible = true; isinHalka.position.set(h.point.x, h.point.y + 0.01, h.point.z); isinHalka.material.color.set(serbest(h.point.x, h.point.z) ? 0x5eead4 : 0xef4444); }
    else simdi.add(h.object);
  }
  uzerinde.forEach(o => { if (!simdi.has(o)) o.userData.onHover?.(false); });
  simdi.forEach(o => { if (!uzerinde.has(o)) o.userData.onHover?.(true); });
  uzerinde = simdi;
  el.style.cursor = simdi.size ? 'pointer' : isinHalka.visible ? 'crosshair' : 'grab';

  // kendi durumum (cemaat için)
  const bp = camera.getWorldPosition(new V3()), bq = camera.getWorldQuaternion(new THREE.Quaternion());
  ben.x = +bp.x.toFixed(2); ben.z = +bp.z.toFixed(2); ben.ry = +new THREE.Euler().setFromQuaternion(bq, 'YXZ').y.toFixed(2) + Math.PI;
  ben.mezhep = mezhep;
  avatarGuncelle(dt);
  namazTakip(dt);

  // vakit sayfası: geri sayımı tazele
  vakitT -= dt; if (vakitT <= 0) { vakitT = 20; if (sayfa === 'vakit') pd.yenile(); }

  egitmen.update(dt);
  egitmenAd.visible = !!ders || sayfa === 'menu';
  egitmen.root.visible = !(cemaat.istek && namazDurumu());
  // eğitmen kendi kendine bakış: konuşurken başını hafifçe sallar
  if (performance.now() < konusuyor && /kiyam|otur$/.test(egitmen.poseName || '')) egitmen.j.neck.rotation.x += Math.sin(t * 6) * 0.03;
  for (const f of cami.animasyon) f(dt, t);
  renderer.render(scene, camera);
});
window.cami = { goster, dersBasla, adimGit, isinlan, cemaat, ben, egitmen, panel, camera, rig, get yaw() { return yaw; }, set yaw(v) { yaw = v; }, get pitch() { return pitch; }, set pitch(v) { pitch = v; }, safaGec, imamAdim };
