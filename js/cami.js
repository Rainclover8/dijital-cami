// =====================================================================
//  Cami yapısı: harim (iç mekân), mihrap, minber, kürsü, halı saflar,
//  kubbe, avize, avlu, revaklar, şadırvan, minareler.
//  Kıble yönü sahnede −Z'dir (mihrap duvarı z = −10).
// =====================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const HARIM = { x0: -10, x1: 10, z0: -10, z1: 8, h: 9 };
export const AVLU = { x0: -10, x1: 10, z0: 8, z1: 30 };
export const SADIRVAN = new THREE.Vector3(0, 0, 16);
export const SAF = { rugW: 0.8, rugD: 1.3 };
export const IMAM_YERI = new THREE.Vector3(0, 0, -8.35);
// saf n (0'dan), sıradaki kişi i (0 merkez, sonra sağ, sol, sağ...)
export function safYeri(n, i) {
  const k = i === 0 ? 0 : (i % 2 ? (i + 1) / 2 : -i / 2); // +X = kıbleye bakana göre sağ
  return new THREE.Vector3(k * SAF.rugW, 0, HARIM.z0 + (n + 2.5) * SAF.rugD);
}

export function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
// Dokusuz malzemeler paylaşılır (sabit parçalar malzemeye göre birleştirildiği için çizim sayısı düşer)
const matBellek = new Map();
const mat = (color, o = {}) => {
  const yap = () => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
  if (o.map) return yap();
  const k = JSON.stringify([color, o]); if (!matBellek.has(k)) matBellek.set(k, yap()); return matBellek.get(k);
};

// ---------- Desenler ----------
function yildiz(g, cx, cy, r, n = 8, ic = 0.42) {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, rr = i % 2 ? r * ic : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  g.closePath();
}
function cini(g, w, h) { // İznik esintili çini karosu
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1e4b8f'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#1e5aa8'; yildiz(g, w / 2, h / 2, w * 0.36, 8, 0.55); g.fill();
  g.fillStyle = '#f4f1ea'; yildiz(g, w / 2, h / 2, w * 0.2, 8, 0.55); g.fill();
  g.fillStyle = '#c0392b'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.08, 0, 7); g.fill();
  g.fillStyle = '#2a9d8f'; for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) { g.beginPath(); g.arc(x, y, w * 0.16, 0, 7); g.fill(); }
  g.fillStyle = '#1e5aa8'; for (const [x, y] of [[w / 2, 0], [w / 2, h], [0, h / 2], [w, h / 2]]) { g.beginPath(); g.ellipse(x, y, w * 0.06, h * 0.06, 0, 0, 7); g.fill(); }
}
function hali(g, w, h) { // tek kişilik saf seccadesi; üst kenar (kemerin ucu) kıbleye bakar
  g.fillStyle = '#6f1620'; g.fillRect(0, 0, w, h);
  // ince dokuma
  for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? 'rgba(255,220,180,.025)' : 'rgba(0,0,0,.05)'; g.fillRect(0, y, w, 1.5); }
  g.strokeStyle = '#b98a4a'; g.lineWidth = w * 0.012; g.strokeRect(w * 0.045, h * 0.03, w * 0.91, h * 0.9);
  // kenar bordürü
  for (let i = 0; i < 13; i++) for (const x of [0.085, 0.915]) { g.fillStyle = i % 2 ? '#c79a55' : '#2f5a55'; yildiz(g, w * x, h * (0.075 + i * 0.0665), w * 0.02, 4, 0.5); g.fill(); }
  // kemerli alan
  const kemer = (k, renk, cizgi) => { const l = w * (0.13 + k), r = w - l, alt = h * (0.89 - k * 0.6), om = h * (0.33 + k * 0.4), tp = h * (0.075 + k * 0.9);
    g.beginPath(); g.moveTo(l, alt); g.lineTo(l, om); g.bezierCurveTo(l, h * (0.2 + k * 0.6), w * 0.4, h * (0.17 + k * 0.7), w / 2, tp); g.bezierCurveTo(w * 0.6, h * (0.17 + k * 0.7), r, h * (0.2 + k * 0.6), r, om); g.lineTo(r, alt); g.closePath();
    if (renk) { g.fillStyle = renk; g.fill(); } if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = w * 0.01; g.stroke(); } };
  kemer(0, '#4f0e17', '#c79a55'); kemer(0.045, '#611320', 'rgba(199,154,85,.55)');
  // kandil motifi
  g.strokeStyle = '#c79a55'; g.lineWidth = w * 0.006; g.beginPath(); g.moveTo(w / 2, h * 0.12); g.lineTo(w / 2, h * 0.27); g.stroke();
  g.fillStyle = '#c79a55'; g.beginPath(); g.ellipse(w / 2, h * 0.3, w * 0.05, h * 0.03, 0, 0, 7); g.fill(); g.fillStyle = '#2f5a55'; yildiz(g, w / 2, h * 0.3, w * 0.028, 8, 0.5); g.fill();
  // köşe dalları
  g.fillStyle = '#2f5a55'; for (const x of [0.2, 0.8]) { yildiz(g, w * x, h * 0.105, w * 0.045, 8, 0.45); g.fill(); }
  // saf çizgisi (topuk hizası)
  g.fillStyle = '#d8b67a'; g.fillRect(0, h * 0.965, w, h * 0.018);
}
function kubbeDesen(g, w, h) {
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#16325c'); grd.addColorStop(0.35, '#1f4f8a'); grd.addColorStop(1, '#f0e6d2');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  // orta madalyon (tepe)
  g.fillStyle = '#d4a24c'; g.fillRect(0, 0, w, h * 0.06);
  g.fillStyle = '#0f2747'; g.fillRect(0, h * 0.06, w, h * 0.03);
  // ışınsal dilimler
  for (let i = 0; i < 32; i++) {
    const x = i * w / 32; g.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(x, h * 0.09, w / 32, h * 0.5);
    g.fillStyle = '#d4a24c'; g.beginPath(); g.moveTo(x + w / 64, h * 0.12); g.lineTo(x + w / 64 + 8, h * 0.3); g.lineTo(x + w / 64, h * 0.48); g.lineTo(x + w / 64 - 8, h * 0.3); g.fill();
  }
  // yazı kuşağı bandı
  g.fillStyle = '#0f2747'; g.fillRect(0, h * 0.62, w, h * 0.12);
  g.strokeStyle = '#d4a24c'; g.lineWidth = 4; g.strokeRect(-5, h * 0.62, w + 10, h * 0.12);
  g.fillStyle = '#e9c46a'; g.font = `${Math.round(h * 0.08)}px Amiri, serif`; g.textAlign = 'center'; g.direction = 'rtl'; g.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) g.fillText('ٱللَّهُ نُورُ ٱلسَّمَاوَاتِ وَٱلْأَرْضِ', (i + 0.5) * w / 4, h * 0.68);
  g.fillStyle = '#d4a24c'; for (let i = 0; i < 64; i++) { yildiz(g, (i + 0.5) * w / 64, h * 0.8, 9, 8, 0.5); g.fill(); }
}
function duvar(g, w, h) { // açık renk kesme taş
  g.fillStyle = '#efe7d8'; g.fillRect(0, 0, w, h);
  const sat = 4, rh = h / sat;
  for (let r = 0; r < sat; r++) for (let k = -1; k < 3; k++) { const x = (k + (r % 2) * 0.5) * w / 2; g.fillStyle = `rgba(${150 + Math.random() * 40 | 0},${120 + Math.random() * 30 | 0},80,${(0.03 + Math.random() * 0.07).toFixed(3)})`; g.fillRect(x, r * rh, w / 2, rh); }
  g.strokeStyle = 'rgba(120,98,66,.28)'; g.lineWidth = 2;
  for (let r = 0; r <= sat; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(w, r * rh); g.stroke(); if (r < sat) for (let k = 0; k < 3; k++) { const x = (k + (r % 2) * 0.5) * w / 2; g.beginPath(); g.moveTo(x, r * rh); g.lineTo(x, (r + 1) * rh); g.stroke(); } }
  for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(110,86,52,.08)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
}
function mermer(g, w, h) {
  g.fillStyle = '#efece5'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,118,125,${0.05 + Math.random() * 0.13})`; g.lineWidth = 0.6 + Math.random() * 2.4; let x = Math.random() * w, y = -10; g.beginPath(); g.moveTo(x, y); while (y < h + 10) { x += (Math.random() - 0.42) * 26; y += 8 + Math.random() * 18; g.lineTo(x, y); } g.stroke(); }
}
function pencere(g, w, h, gece = false) {
  g.fillStyle = '#3b2c1e'; g.fillRect(0, 0, w, h);
  const top = h * 0.3;
  g.save(); g.beginPath(); g.moveTo(14, h - 6); g.lineTo(14, top); g.quadraticCurveTo(14, 12, w / 2, 8); g.quadraticCurveTo(w - 14, 12, w - 14, top); g.lineTo(w - 14, h - 6); g.closePath(); g.clip();
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#fff6d8'); grd.addColorStop(1, '#bfe3f2'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  // vitray
  const cols = ['#e63946', '#2a9d8f', '#e9c46a', '#457b9d'];
  for (let y = 20; y < top + 20; y += 22) for (let x = 20; x < w; x += 22) { g.fillStyle = cols[(x + y) / 22 % 4 | 0]; g.globalAlpha = 0.55; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  g.strokeStyle = '#3b2c1e'; g.lineWidth = 3;
  for (let x = 14; x < w; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.moveTo(x, 0); g.lineTo(x - h, h); g.stroke(); }
  g.restore();
  g.strokeStyle = '#d4a24c'; g.lineWidth = 5; g.beginPath(); g.moveTo(14, h - 6); g.lineTo(14, top); g.quadraticCurveTo(14, 12, w / 2, 8); g.quadraticCurveTo(w - 14, 12, w - 14, top); g.lineTo(w - 14, h - 6); g.stroke();
}
function levha(g, w, h, yazi) {
  g.fillStyle = '#0e3b2e'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 4, 0, 7); g.fill();
  g.strokeStyle = '#d4a24c'; g.lineWidth = 14; g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 26, 0, 7); g.stroke();
  g.fillStyle = '#e9c46a'; g.font = `bold ${Math.round(w * 0.34)}px Amiri, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  g.fillText(yazi, w / 2, h / 2 + w * 0.04);
}
function tas(g, w, h) {
  g.fillStyle = '#cfc6b4'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a99f8b'; g.lineWidth = 4;
  for (let y = 0; y <= h; y += h / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let r = 0; r < 4; r++) for (let x = (r % 2) * w / 8; x <= w; x += w / 4) { g.beginPath(); g.moveTo(x, r * h / 4); g.lineTo(x, (r + 1) * h / 4); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 500; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
}
function kafes(g, w, h) { // ahşap kafes / oyma (minber yan aynası)
  g.fillStyle = '#e8dcc2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a88b5a'; g.lineWidth = 4;
  for (let y = 0; y < h + 64; y += 64) for (let x = 0; x < w + 64; x += 64) { yildiz(g, x, y, 28, 8, 0.6); g.stroke(); g.strokeRect(x - 10, y - 10, 20, 20); }
}

// =====================================================================
export function kur(scene) {
  const zeminler = [];   // ışınlanılabilir yüzeyler
  const engeller = [];   // {x, z, r} ya da {x0,x1,z0,z1}
  const animasyon = [];  // her karede çağrılacak (dt, t)
  const G = new THREE.Group(); scene.add(G);
  const add = (o, x = 0, y = 0, z = 0, p = G) => { o.position.set(x, y, z); p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, p);
  const cyl = (rt, rb, h, m, x, y, z, seg = 20, p) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), x, y, z, p);

  // ---------- Gökyüzü ve dış zemin ----------
  const skyTex = canvasTex(1024, 512, () => {});
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: skyTex }));
  scene.add(sky);
  const dis = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), mat(0x9a917c, { map: canvasTex(512, 512, tas, { repeat: [60, 60] }) }));
  dis.rotation.x = -Math.PI / 2; dis.position.y = -0.02; G.add(dis);

  // ---------- Malzemeler ----------
  const duvarTex = canvasTex(512, 512, duvar, { repeat: [5, 3] });
  const mDuvar = mat(0xffffff, { map: duvarTex });
  const ciniTex = canvasTex(256, 256, cini, { repeat: [1, 1] });
  const mTas = mat(0xd8cfbd), mKoyuTas = mat(0x8c8270), mKursun = mat(0x7d8690, { roughness: 0.5, metalness: 0.4 });
  const mAltin = mat(0xd4a24c, { metalness: 0.6, roughness: 0.35 }), mMermer = mat(0xffffff, { roughness: 0.35, map: canvasTex(512, 512, mermer, { repeat: [1, 1] }) });
  const mAhsap = mat(0x7a5232, { roughness: 0.6 });

  // ---------- Harim zemini (halı saflar) ----------
  const W = HARIM.x1 - HARIM.x0, D = HARIM.z1 - HARIM.z0;
  const haliTex = canvasTex(320, 520, hali, { repeat: [W / SAF.rugW, D / SAF.rugD] });
  haliTex.offset.set(0, 0);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat(0xffffff, { map: haliTex, roughness: 1 }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.set(0, 0, (HARIM.z0 + HARIM.z1) / 2); G.add(zemin); zeminler.push(zemin);
  // Not: PlaneGeometry'nin uv.v'si −Z'de 1'dir; doku tekrarı z0'dan başlasın diye offset
  haliTex.offset.y = -((D / SAF.rugD) % 1);

  // ---------- Duvarlar ----------
  const T = 0.6, H = HARIM.h;
  const duvarKur = (w, x, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
    box(w, H, T, mDuvar, 0, H / 2, 0, g);
    const ct = ciniTex.clone(); ct.needsUpdate = true; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(w / 1.1, 2);
    box(w, 2.2, 0.04, mat(0xffffff, { map: ct, roughness: 0.3 }), 0, 1.1, T / 2 + 0.02, g);
    box(w, 0.14, 0.08, mAltin, 0, 2.27, T / 2 + 0.03, g);
    return g;
  };
  const pencereTex = canvasTex(256, 512, pencere);
  const pM = new THREE.MeshBasicMaterial({ map: pencereTex });
  const pencereler = [];
  const pencereKoy = (g, x, y, w = 1.2, h = 2.4) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), pM); p.position.set(x, y, T / 2 + 0.05); g.add(p);
    for (const [bw, bh, bx, by] of [[w + 0.3, 0.12, 0, -h / 2 - 0.06], [0.13, h + 0.1, -w / 2 - 0.06, 0], [0.13, h + 0.1, w / 2 + 0.06, 0], [w + 0.3, 0.12, 0, h / 2 + 0.06]]) box(bw, bh, 0.14, mMermer, x + bx, y + by, T / 2 + 0.05, g);
    pencereler.push(p); };
  // kıble duvarı
  const kd = duvarKur(W + T, 0, HARIM.z0 - T / 2, 0);
  for (const x of [-7.5, -4.5, 4.5, 7.5]) { pencereKoy(kd, x, 4); pencereKoy(kd, x, 6.9, 0.9, 1.8); }
  // yan duvarlar
  for (const s of [-1, 1]) {
    const g = duvarKur(D, s * (HARIM.x1 + T / 2), (HARIM.z0 + HARIM.z1) / 2, -s * Math.PI / 2);
    for (const x of [-6, -2, 2, 6]) { pencereKoy(g, x, 4); pencereKoy(g, x, 6.9, 0.9, 1.8); }
  }
  // giriş duvarı (kapı boşluklu)
  const gd = new THREE.Group(); gd.position.set(0, 0, HARIM.z1 + T / 2); gd.rotation.y = Math.PI; G.add(gd);
  const kapiW = 3, kapiH = 4.2;
  for (const s of [-1, 1]) {
    const w = (W + T - kapiW) / 2, x = s * (kapiW / 2 + w / 2);
    box(w, H, T, mDuvar, x, H / 2, 0, gd);
    const ct = ciniTex.clone(); ct.needsUpdate = true; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(w / 1.1, 2);
    box(w, 2.2, 0.04, mat(0xffffff, { map: ct, roughness: 0.3 }), x, 1.1, T / 2 + 0.02, gd);
    pencereKoy(gd, s * 6.5, 4.2); pencereKoy(gd, s * 6.5, 6.9, 0.9, 1.8);
  }
  box(kapiW, H - kapiH, T, mDuvar, 0, kapiH + (H - kapiH) / 2, 0, gd);
  // taç kapı çerçevesi (iki yüzde)
  for (const zz of [T / 2 + 0.06, -T / 2 - 0.06]) {
    box(kapiW + 1.2, 0.5, 0.12, mMermer, 0, kapiH + 0.25, zz, gd);
    for (const s of [-1, 1]) box(0.6, kapiH, 0.12, mMermer, s * (kapiW / 2 + 0.3), kapiH / 2, zz, gd);
    for (let i = 0; i < 5; i++) box(kapiW + 1.2 - i * 0.24, 0.12, 0.16, i % 2 ? mAltin : mMermer, 0, kapiH + 0.56 + i * 0.12, zz, gd);
  }

  // ---------- Tavan ve kubbe ----------
  const R = 8.4;
  const sh = new THREE.Shape(); sh.moveTo(HARIM.x0 - T, HARIM.z0 - T); sh.lineTo(HARIM.x1 + T, HARIM.z0 - T); sh.lineTo(HARIM.x1 + T, HARIM.z1 + T); sh.lineTo(HARIM.x0 - T, HARIM.z1 + T);
  const hole = new THREE.Path(); hole.absarc(0, (HARIM.z0 + HARIM.z1) / 2, R, 0, Math.PI * 2, true); sh.holes.push(hole);
  const tavanGeo = new THREE.ShapeGeometry(sh, 48); tavanGeo.rotateX(Math.PI / 2);
  const tavan = new THREE.Mesh(tavanGeo, mat(0xe9dfca, { side: THREE.DoubleSide })); tavan.position.y = H; G.add(tavan);
  const kz = (HARIM.z0 + HARIM.z1) / 2;
  // kasnak (pencereli)
  const kasnakH = 1.6;
  const kasnak = cyl(R, R, kasnakH, mat(0xefe6d4, { side: THREE.DoubleSide }), 0, H + kasnakH / 2, kz, 48); kasnak.geometry = new THREE.CylinderGeometry(R, R, kasnakH, 48, 1, true);
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, p = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), pM);
    p.position.set(Math.sin(a) * (R - 0.05), H + kasnakH / 2, kz + Math.cos(a) * (R - 0.05)); p.lookAt(0, H + kasnakH / 2, kz); G.add(p);
  }
  const ic = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xffffff, { side: THREE.BackSide, map: canvasTex(2048, 512, kubbeDesen), roughness: 0.9, emissive: 0x222222 }));
  ic.position.set(0, H + kasnakH, kz); G.add(ic);
  // dış kubbe (kurşun kaplı) + alem
  const disK = new THREE.Mesh(new THREE.SphereGeometry(R + 0.35, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), mKursun); disK.position.set(0, H + kasnakH, kz); G.add(disK);
  const kasnakDis = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.36, R + 0.5, kasnakH + 0.1, 48, 1, true), mTas); kasnakDis.position.set(0, H + kasnakH / 2, kz); G.add(kasnakDis);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, kasnakH, 0.5), mTas); b.position.set(Math.sin(a) * (R + 0.55), H + kasnakH / 2, kz + Math.cos(a) * (R + 0.55)); b.rotation.y = a; G.add(b); }
  cyl(0.05, 0.05, 1.2, mAltin, 0, H + kasnakH + R + 0.9, kz);
  for (const [r, y] of [[0.22, 0.6], [0.16, 1.0]]) add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mAltin), 0, H + kasnakH + R + y, kz);
  const hilal = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 24, Math.PI * 1.4), mAltin); hilal.rotation.z = Math.PI * 0.8; add(hilal, 0, H + kasnakH + R + 1.7, kz);
  // dış çatı (düz kurşun) ve köşe kubbecikleri
  const cati = new THREE.Mesh(new THREE.BoxGeometry(W + T * 2 + 0.4, 0.3, D + T * 2 + 0.4), mKursun); cati.position.set(0, H + 0.15, kz); G.add(cati);
  cati.geometry = tavanGeo.clone(); cati.position.set(0, H + 0.02, 0); cati.material = mat(0x7d8690, { side: THREE.DoubleSide, roughness: 0.5, metalness: 0.3 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 8.4, z = kz + sz * 7.4;
    const kk = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), mKursun); kk.position.set(x, H + 0.6, z); G.add(kk);
    cyl(1.42, 1.42, 0.6, mTas, x, H + 0.3, z, 20);
  }

  // ---------- Fil ayakları ----------
  for (const [x, z] of [[-7, -5.5], [7, -5.5], [-7, 4.5], [7, 4.5]]) {
    cyl(0.75, 0.85, H, mMermer, x, H / 2, z, 24);
    cyl(0.95, 0.95, 0.5, mAltin, x, 0.25, z, 24); cyl(1.0, 0.8, 0.6, mMermer, x, H - 0.3, z, 24);
    const ct = ciniTex.clone(); ct.needsUpdate = true; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(4, 2);
    cyl(0.87, 0.87, 2.2, mat(0xffffff, { map: ct, roughness: 0.3 }), x, 1.6, z, 24);
    engeller.push({ x, z, r: 1.1 });
  }

  // ---------- Mihrap ----------
  const mihrap = new THREE.Group(); mihrap.position.set(0, 0, HARIM.z0); G.add(mihrap);
  const nisR = 0.95, nisH = 3.4, DP = 1.05; // DP: mihrap çerçevesinin duvardan taşma derinliği
  const nisTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#0e3b2e'; g.fillRect(0, 0, w, h);
    for (let y = 32; y < h; y += 64) for (let x = 32; x < w; x += 64) { g.fillStyle = '#1d6b54'; yildiz(g, x + (y / 64 % 2) * 32, y, 26, 8, 0.5); g.fill(); g.fillStyle = '#d4a24c'; g.beginPath(); g.arc(x + (y / 64 % 2) * 32, y, 6, 0, 7); g.fill(); }
  }, { repeat: [3, 3] });
  // niş: çerçevenin içine oyulmuş yarım silindir + yarım kubbe (kavsara)
  const nis = new THREE.Mesh(new THREE.CylinderGeometry(nisR, nisR, nisH, 32, 1, true, Math.PI / 2, Math.PI), mat(0xffffff, { map: nisTex, side: THREE.DoubleSide }));
  nis.position.set(0, nisH / 2, DP); mihrap.add(nis);
  const kavsaraTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#0e3b2e'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) { const x = (i + (r % 2) * 0.5) * w / 16, y = h - (r + 0.5) * h / 6; g.fillStyle = r % 2 ? '#d4a24c' : '#1d6b54'; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 14, y + 14); g.lineTo(x - 14, y + 14); g.fill(); }
  });
  const kavsara = new THREE.Mesh(new THREE.SphereGeometry(nisR, 32, 12, Math.PI, Math.PI, 0, Math.PI / 2), mat(0xffffff, { map: kavsaraTex, side: THREE.DoubleSide }));
  kavsara.position.set(0, nisH, DP); kavsara.scale.y = 1.25; mihrap.add(kavsara);
  for (let k = 0; k < 9; k++) { const a = Math.PI / 2 + (k + 0.5) * Math.PI / 9; const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), mAltin); c.position.set(Math.sin(a) * nisR * 0.97, nisH + 0.02, DP + Math.cos(a) * nisR * 0.97); c.rotation.x = Math.PI; mihrap.add(c); }
  // çerçeve
  const fM = mMermer;
  for (const s of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.6, DP), fM); k.position.set(s * (nisR + 0.28), 2.8, DP / 2); mihrap.add(k);
    const sut = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.4, 16), mat(0x1d6b54)); sut.position.set(s * (nisR + 0.05), 1.7, DP + 0.02); mihrap.add(sut);
  }
  const kTepe = nisH + nisR * 1.25; // kavsara tepesi
  const ust = new THREE.Mesh(new THREE.BoxGeometry(nisR * 2 + 1.1, 5.6 - kTepe, DP), fM); ust.position.set(0, kTepe + (5.6 - kTepe) / 2, DP / 2); mihrap.add(ust);
  // kavsaranın köşelerindeki boşlukları kapatan iç dolgu
  const dolgu = new THREE.Mesh(new THREE.BoxGeometry(nisR * 2 + 0.1, kTepe - nisH, 0.05), mat(0x0e3b2e)); dolgu.position.set(0, (kTepe + nisH) / 2, DP - nisR - 0.02); mihrap.add(dolgu);
  const tac = new THREE.Mesh(new THREE.BoxGeometry(nisR * 2 + 1.3, 0.18, DP + 0.1), mAltin); tac.position.set(0, 5.65, DP / 2); mihrap.add(tac);
  const yaziTex = canvasTex(1024, 220, (g, w, h) => { g.fillStyle = '#0e3b2e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d4a24c'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#e9c46a'; g.font = '110px Amiri, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('كُلَّمَا دَخَلَ عَلَيْهَا زَكَرِيَّا الْمِحْرَابَ', w / 2, h / 2 + 6); });
  const yazi = new THREE.Mesh(new THREE.PlaneGeometry(nisR * 2 + 0.9, 0.42), new THREE.MeshBasicMaterial({ map: yaziTex })); yazi.position.set(0, 5.15, DP + 0.005); mihrap.add(yazi);
  const tepe = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.6, 4), mAltin); tepe.position.set(0, 6.0, DP / 2); tepe.rotation.y = Math.PI / 4; mihrap.add(tepe);
  // şamdanlar
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * 2.0, 0, DP + 0.45); mihrap.add(g);
    const parca = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); };
    parca(new THREE.CylinderGeometry(0.2, 0.28, 0.2, 16), mAltin, 0.1);
    parca(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 12), mAltin, 1);
    parca(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 12), mat(0xfff8e7), 2.05);
    const alev = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc46b })); alev.scale.y = 1.8; alev.position.y = 2.38; alev.userData.canli = true; g.add(alev);
    animasyon.push((dt, t) => { alev.scale.y = 1.7 + Math.sin(t * 13 + s) * 0.2; });
    engeller.push({ x: s * 2.0, z: HARIM.z0 + DP + 0.45, r: 0.35 });
  }
  engeller.push({ x0: -1.6, x1: 1.6, z0: HARIM.z0, z1: HARIM.z0 + DP + 0.1 });
  // levhalar
  for (const [x, yz] of [[-5.9, 'ٱللَّه'], [5.9, 'مُحَمَّد']]) {
    const l = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (g, w, h) => levha(g, w, h, yz)) }));
    l.position.set(x, 6.1, HARIM.z0 + 0.04); G.add(l); l.userData.levha = yz;
  }

  // ---------- Minber (mihrabın sağında) ----------
  const minber = new THREE.Group(); minber.position.set(3.2, 0, HARIM.z0); G.add(minber);
  const mbW = 1.0, mbL = 4.2, mbH = 3.0;
  const kafesTex = canvasTex(512, 512, kafes, { repeat: [2, 1.5] });
  const yanShape = new THREE.Shape(); yanShape.moveTo(0, 0); yanShape.lineTo(mbL, 0); yanShape.lineTo(mbL, 0.9); yanShape.lineTo(0.6, mbH + 0.9); yanShape.lineTo(0, mbH + 0.9); yanShape.lineTo(0, 0);
  for (const s of [-1, 1]) {
    const yg = new THREE.ExtrudeGeometry(yanShape, { depth: 0.08, bevelEnabled: false });
    const yan = new THREE.Mesh(yg, mat(0xffffff, { map: kafesTex, side: THREE.DoubleSide }));
    yan.rotation.y = -Math.PI / 2; yan.position.set(s * mbW / 2 + (s < 0 ? 0 : 0.08), 0, 0.6); minber.add(yan);
  }
  const basamak = 12;
  for (let i = 0; i < basamak; i++) {
    const h = (i + 1) * mbH / basamak, z = 0.6 + mbL - (i + 0.5) * (mbL - 0.6) / basamak;
    const b = new THREE.Mesh(new THREE.BoxGeometry(mbW, 0.06, (mbL - 0.6) / basamak + 0.02), mat(0x8e1b1b)); b.position.set(0, h, z); minber.add(b);
  }
  const kosk = new THREE.Group(); kosk.position.set(0, mbH, 0.9); minber.add(kosk);
  kosk.add(new THREE.Mesh(new THREE.BoxGeometry(mbW, 0.08, 0.9), mMermer));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 10), mMermer); c.position.set(sx * 0.42, 1.0, sz * 0.38); kosk.add(c); }
  const kulah = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.2, 8), mat(0x1d6b54)); kulah.position.y = 3.1; kulah.rotation.y = Math.PI / 8; kosk.add(kulah);
  const kalem = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mAltin); kalem.position.y = 4.3; kosk.add(kalem);
  // giriş kapısı (taç)
  const kapi = new THREE.Group(); kapi.position.set(0, 0, 0.6 + mbL); minber.add(kapi);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.2), mMermer); p.position.set(s * (mbW / 2 + 0.04), 1.3, 0); kapi.add(p); }
  const kt = new THREE.Mesh(new THREE.BoxGeometry(mbW + 0.4, 0.5, 0.22), mMermer); kt.position.y = 2.75; kapi.add(kt);
  const ktT = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 4), mAltin); ktT.position.y = 3.25; ktT.rotation.y = Math.PI / 4; kapi.add(ktT);
  engeller.push({ x0: 3.2 - 0.7, x1: 3.2 + 0.7, z0: HARIM.z0, z1: HARIM.z0 + 0.6 + mbL + 0.3 });

  // ---------- Kürsü (sol önde) ----------
  const kursu = new THREE.Group(); kursu.position.set(-5.2, 0, -7.6); kursu.rotation.y = Math.PI * 0.15; G.add(kursu);
  const kAlt = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.1, 6), mAhsap); kAlt.position.y = 0.55; kursu.add(kAlt);
  const kUst = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.1, 6), mat(0x5b3a22)); kUst.position.y = 1.15; kursu.add(kUst);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.8), mat(0xffffff, { map: kafesTex })); p.position.set(Math.sin(a) * 0.87, 0.55, Math.cos(a) * 0.87); p.rotation.y = a; kursu.add(p); }
  const minder = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.8), mat(0x1d6b54)); minder.position.set(0, 1.26, -0.2); kursu.add(minder);
  const rahle = new THREE.Group(); rahle.position.set(0, 1.2, 0.45); kursu.add(rahle);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.42), mAhsap); r.rotation.x = s * 0.6; r.position.set(0, 0.3, s * 0.08); rahle.add(r); }
  const mushaf = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.2), mat(0x7a1d1d)); mushaf.position.set(0, 0.42, -0.08); mushaf.rotation.x = -0.6; rahle.add(mushaf);
  engeller.push({ x: -5.2, z: -7.6, r: 1.25 });

  // ---------- Avize ----------
  const avize = new THREE.Group(); avize.position.set(0, 3.9, kz); G.add(avize);
  const halka = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.035, 6, 96), mAltin); halka.rotation.x = Math.PI / 2; avize.add(halka);
  const halka2 = halka.clone(); halka2.scale.setScalar(0.55); halka2.position.y = 0.6; avize.add(halka2);
  const lambaGeo = new THREE.SphereGeometry(0.055, 8, 6).scale(1, 1.5, 1), lambaM = new THREE.MeshBasicMaterial({ color: 0xffedc2 });
  const n = 64, inst = new THREE.InstancedMesh(lambaGeo, lambaM, n + 32); const mm = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; mm.makeTranslation(Math.sin(a) * 5.2, 0.12, Math.cos(a) * 5.2); inst.setMatrixAt(i, mm); }
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; mm.makeTranslation(Math.sin(a) * 2.86, 0.72, Math.cos(a) * 2.86); inst.setMatrixAt(n + i, mm); }
  avize.add(inst);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const z = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), mKoyuTas); const p0 = new THREE.Vector3(Math.sin(a) * 5.2, 0, Math.cos(a) * 5.2), p1 = new THREE.Vector3(0, H + kasnakH + R - 3.9 - 1, 0); z.position.copy(p0).add(p1).multiplyScalar(0.5); z.scale.y = p0.distanceTo(p1); z.lookAt(p1); z.rotateX(Math.PI / 2); avize.add(z); }
  const avizeIsik = new THREE.PointLight(0xffe2a8, 40, 22, 1.6); avizeIsik.position.set(0, 3.2, kz); G.add(avizeIsik);

  // ---------- Avlu ----------
  const avluZemin = new THREE.Mesh(new THREE.PlaneGeometry(AVLU.x1 - AVLU.x0, AVLU.z1 - AVLU.z0), mat(0xffffff, { map: canvasTex(512, 512, tas, { repeat: [10, 8] }), roughness: 0.9 }));
  avluZemin.rotation.x = -Math.PI / 2; avluZemin.position.set(0, 0.005, (AVLU.z0 + AVLU.z1) / 2); G.add(avluZemin); zeminler.push(avluZemin);
  // revaklar: üç yanda sütunlu, kubbeli galeri
  const revak = (x0, z0, x1, z1, inward) => {
    const len = Math.hypot(x1 - x0, z1 - z0), nn = Math.max(2, Math.round(len / 3.2));
    for (let i = 0; i <= nn; i++) {
      const x = x0 + (x1 - x0) * i / nn, z = z0 + (z1 - z0) * i / nn;
      cyl(0.22, 0.25, 3.4, mMermer, x, 1.7, z, 14); cyl(0.32, 0.32, 0.25, mTas, x, 3.5, z, 14);
      engeller.push({ x, z, r: 0.35 });
      if (i < nn) {
        const mx = x + (x1 - x0) / nn / 2, mz = z + (z1 - z0) / nn / 2, ix = mx + inward[0] * 1.4, iz = mz + inward[1] * 1.4;
        const k = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), mKursun); k.position.set(ix, 3.85, iz); G.add(k);
        const kc = new THREE.Mesh(new THREE.SphereGeometry(1.33, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xefe6d4, { side: THREE.BackSide })); kc.position.set(ix, 3.85, iz); G.add(kc);
      }
    }
    const L = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0) + 0.6, 0.3, Math.abs(z1 - z0) + 0.6), mTas);
    L.position.set((x0 + x1) / 2, 3.7, (z0 + z1) / 2); G.add(L);
    // arka duvar
    const bx = (x0 + x1) / 2 + inward[0] * 2.9, bz = (z0 + z1) / 2 + inward[1] * 2.9;
    const bw = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0) + 0.6 + Math.abs(inward[0]) * 0.4, 4, Math.abs(z1 - z0) + 0.6 + Math.abs(inward[1]) * 0.4), mTas);
    bw.position.set(bx, 2, bz); G.add(bw);
    const rt = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0) + 0.6 + Math.abs(inward[0]) * 2.9, 0.25, Math.abs(z1 - z0) + 0.6 + Math.abs(inward[1]) * 2.9), mTas);
    rt.position.set((x0 + x1) / 2 + inward[0] * 1.45, 3.8, (z0 + z1) / 2 + inward[1] * 1.45); G.add(rt);
  };
  revak(-7.2, 9, -7.2, 27.3, [-1, 0]);
  revak(7.2, 9, 7.2, 27.3, [1, 0]);
  revak(-7.2, 27.3, -1.8, 27.3, [0, 1]); revak(1.8, 27.3, 7.2, 27.3, [0, 1]);
  // avlu kapısı
  for (const s of [-1, 1]) { cyl(0.4, 0.45, 5, mMermer, s * 1.8, 2.5, 27.3, 16); }
  box(4.4, 1.0, 1.0, mMermer, 0, 5.3, 27.3);
  engeller.push({ x0: -10, x1: -7.0, z0: 8, z1: 30 }, { x0: 7.0, x1: 10, z0: 8, z1: 30 });
  engeller.push({ x0: -10, x1: -1.5, z0: 27.1, z1: 30 }, { x0: 1.5, x1: 10, z0: 27.1, z1: 30 });

  // ---------- Şadırvan ----------
  const sd = new THREE.Group(); sd.position.copy(SADIRVAN); G.add(sd);
  const havuz = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.85, 8), mMermer); havuz.position.y = 0.425; sd.add(havuz);
  const su = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.02, 8), new THREE.MeshStandardMaterial({ color: 0x5fb3c9, roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.85 })); su.position.y = 0.82; su.userData.canli = true; sd.add(su);
  const ortaS = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.4, 1.4, 8), mMermer); ortaS.position.y = 1.1; sd.add(ortaS);
  const kase = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mMermer); kase.position.y = 1.85; sd.add(kase);
  const muslukGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), mMusluk = mat(0xb08d57, { metalness: 0.8, roughness: 0.3 });
  const damla = [];
  const damlaGeo = new THREE.SphereGeometry(0.012, 6, 4), damlaM = new THREE.MeshBasicMaterial({ color: 0xbfe9f5, transparent: true, opacity: 0.8 });
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) / 8 * Math.PI * 2, r = 1.76;
    const mus = new THREE.Mesh(muslukGeo, mMusluk); mus.position.set(Math.sin(a) * (r + 0.05), 0.68, Math.cos(a) * (r + 0.05)); mus.rotation.set(Math.PI / 2, a, 0, 'YXZ'); sd.add(mus);
    // taş tabure
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.4, 12), mTas); tb.position.set(Math.sin(a) * 2.45, 0.2, Math.cos(a) * 2.45); sd.add(tb);
    const ayakTasi = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.3), mKoyuTas); ayakTasi.position.set(Math.sin(a) * 2.05, 0.03, Math.cos(a) * 2.05); ayakTasi.rotation.y = a; sd.add(ayakTasi);
  }
  sd.userData.musluk = i => { const a = (i + 0.5) / 8 * Math.PI * 2; return new THREE.Vector3(Math.sin(a) * 1.88, 0.62, Math.cos(a) * 1.88).add(SADIRVAN); };
  sd.userData.tabure = i => { const a = (i + 0.5) / 8 * Math.PI * 2; return { pos: new THREE.Vector3(Math.sin(a) * 2.45, 0, Math.cos(a) * 2.45).add(SADIRVAN), yuz: a + Math.PI }; };
  // su akışı (aktif muslukta)
  let akan = -1;
  for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(damlaGeo, damlaM); d.visible = false; d.userData.t = Math.random(); G.add(d); damla.push(d); }
  sd.userData.akit = i => { akan = i; };
  // çatı: 8 sütun + geniş saçaklı kubbe
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 12), mMermer); c.position.set(Math.sin(a) * 4.3, 1.6, Math.cos(a) * 4.3); sd.add(c); }
  const sacak = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.1, 0.35, 8, 1, true), mat(0x6b4a2e, { side: THREE.DoubleSide })); sacak.position.y = 3.35; sd.add(sacak);
  const sTavan = new THREE.Mesh(new THREE.CircleGeometry(4.6, 8), mat(0xefe6d4, { side: THREE.DoubleSide, map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1e5aa8'; g.fillRect(0, 0, w, h); for (let r = 220; r > 0; r -= 40) { g.fillStyle = r % 80 ? '#e9c46a' : '#f4f1ea'; yildiz(g, w / 2, h / 2, r, 8, 0.55); g.fill(); } }) }));
  sTavan.rotation.x = Math.PI / 2; sTavan.position.y = 3.5; sd.add(sTavan);
  const sKubbe = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mKursun); sKubbe.position.y = 3.5; sKubbe.scale.y = 0.6; sd.add(sKubbe);
  const sAlem = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.6, 8), mAltin); sAlem.position.y = 5.9; sd.add(sAlem);
  engeller.push({ x: SADIRVAN.x, z: SADIRVAN.z, r: 2.05 });
  const tmp = new THREE.Vector3();
  animasyon.push((dt, t) => {
    su.material.color.setHSL(0.53, 0.45, 0.55 + Math.sin(t * 2) * 0.02);
    for (const d of damla) {
      if (akan < 0) { d.visible = false; continue; }
      d.userData.t = (d.userData.t + dt * 1.6) % 1;
      const p = sd.userData.musluk(akan); const a = (akan + 0.5) / 8 * Math.PI * 2;
      tmp.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.06 * d.userData.t);
      d.position.copy(p).add(tmp); d.position.y -= d.userData.t * 0.55; d.visible = true;
    }
  });

  // ---------- Minareler ----------
  for (const s of [-1, 1]) {
    const m = new THREE.Group(); m.position.set(s * 11.6, 0, 8.6); G.add(m);
    const kaide = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 4, 8), mTas); kaide.position.y = 2; m.add(kaide);
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 30, 16), mMermer); govde.position.y = 19; m.add(govde);
    for (const y of [18, 28]) {
      const ser = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 0.9, 0.7, 16), mTas); ser.position.y = y; m.add(ser);
      const kor = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.9, 16, 1, true), mat(0xd8cfbd, { side: THREE.DoubleSide, map: kafesTex })); kor.position.y = y + 0.8; m.add(kor);
    }
    const ust = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 3, 16), mMermer); ust.position.y = 35.5; m.add(ust);
    const kulahM = new THREE.Mesh(new THREE.ConeGeometry(0.95, 6, 16), mKursun); kulahM.position.y = 40; m.add(kulahM);
    const al = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), mAltin); al.position.y = 43.5; m.add(al);
    const hl = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 16, Math.PI * 1.4), mAltin); hl.rotation.z = Math.PI * 0.8; hl.position.y = 44.3; m.add(hl);
  }

  // ---------- Pusula (avluda, kıble yönünü gösterir) ----------
  const pusula = new THREE.Group(); pusula.position.set(0, 0.012, 9.75); G.add(pusula);
  const pusulaTex = canvasTex(1024, 1024, () => {});
  const pDisk = new THREE.Mesh(new THREE.CircleGeometry(1.1, 64), new THREE.MeshStandardMaterial({ map: pusulaTex, roughness: 0.4, metalness: 0.3, transparent: true }));
  pDisk.rotation.x = -Math.PI / 2; pusula.add(pDisk);
  pusula.userData.ciz = (aci, sehir) => {
    const g = pusulaTex.image.getContext('2d'), w = 1024, c = w / 2;
    g.clearRect(0, 0, w, w);
    g.fillStyle = '#c9a15a'; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.fill();
    g.fillStyle = '#efe6d4'; g.beginPath(); g.arc(c, c, c - 40, 0, 7); g.fill();
    g.strokeStyle = '#8c6b33'; g.lineWidth = 3;
    // kıble yukarıda (−Z, mihraba doğru). Kuzey: kıbleden aci kadar saat yönünün tersine
    const kuzey = -aci * Math.PI / 180;
    for (let i = 0; i < 72; i++) { const a = kuzey + i * Math.PI / 36; const r1 = c - 44, r2 = i % 18 === 0 ? c - 110 : i % 2 ? c - 64 : c - 80; g.beginPath(); g.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); g.lineTo(c + Math.sin(a) * r2, c - Math.cos(a) * r2); g.stroke(); }
    g.font = 'bold 64px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [['K', 0, '#b91c1c'], ['D', 90, '#3b2c1e'], ['G', 180, '#3b2c1e'], ['B', 270, '#3b2c1e']].forEach(([t, d, col]) => { const a = kuzey + d * Math.PI / 180; g.fillStyle = col; g.fillText(t, c + Math.sin(a) * (c - 150), c - Math.cos(a) * (c - 150)); });
    // kıble oku
    g.fillStyle = '#0e3b2e'; g.beginPath(); g.moveTo(c, 120); g.lineTo(c + 60, c); g.lineTo(c, c - 40); g.lineTo(c - 60, c); g.closePath(); g.fill();
    g.fillStyle = '#d4a24c'; g.beginPath(); g.arc(c, c, 34, 0, 7); g.fill();
    g.fillStyle = '#0e3b2e'; g.font = 'bold 54px system-ui'; g.fillText('KIBLE', c, 210);
    g.font = 'bold 44px system-ui'; g.fillText(`${sehir} · ${aci.toFixed(1)}°`, c, c + 150);
    g.font = '34px system-ui'; g.fillText('mihrap bu yönde', c, c + 205);
    pusulaTex.needsUpdate = true;
  };
  pusula.userData.ciz(151.6, 'İstanbul');

  // ---------- Avlu dışı: serviler ----------
  const servi = new THREE.InstancedMesh(new THREE.ConeGeometry(1.1, 9, 9), mat(0x2f4a35, { roughness: 1 }), 34), sm = new THREE.Matrix4();
  for (let i = 0; i < 34; i++) { const yan = i % 2 ? 1 : -1, k = Math.floor(i / 2), b = 0.75 + ((i * 7) % 5) * 0.11; const x = k < 12 ? yan * (16 + (k * 5 % 4)) : yan * (3 + (k - 12) * 4.4), z = k < 12 ? -14 + k * 4.4 : 40 + (k % 3) * 2; sm.makeScale(b, b, b).setPosition(x, 4.4 * b, z); servi.setMatrixAt(i, sm); }
  G.add(servi);

  // ---------- Pencerelerden halıya düşen ışık ----------
  const isikTex = canvasTex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,214,150,.0)'); gr.addColorStop(0.25, 'rgba(255,214,150,.55)'); gr.addColorStop(1, 'rgba(255,214,150,.12)'); g.filter = 'blur(6px)'; g.fillStyle = gr; g.beginPath(); g.moveTo(24, h - 14); g.lineTo(24, 80); g.quadraticCurveTo(26, 24, w / 2, 16); g.quadraticCurveTo(w - 26, 24, w - 24, 80); g.lineTo(w - 24, h - 14); g.fill(); });
  const isikM = new THREE.MeshBasicMaterial({ map: isikTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.3, polygonOffset: true, polygonOffsetFactor: -1 });
  const isikG = new THREE.Group(); G.add(isikG); isikG.userData.canli = true;
  for (const z of [-7, -3, 1, 5]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.4), isikM); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - 0.35, 'XYZ'); m.position.set(-5.6, 0.008, z + 1.2 - 0.0); isikG.add(m); }

  // ---------- Işıklar ve ortam ----------
  const yarim = new THREE.HemisphereLight(0xfff6e6, 0x8a7458, 1.1); scene.add(yarim);
  const gunes = new THREE.DirectionalLight(0xfff1d6, 2.6); gunes.position.set(-26, 34, 34); gunes.target.position.set(0, 0, 10); scene.add(gunes, gunes.target);
  gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); gunes.shadow.bias = -0.0006; gunes.shadow.normalBias = 0.05;
  Object.assign(gunes.shadow.camera, { left: -30, right: 30, top: 34, bottom: -30, near: 1, far: 110 });
  const icIsik = new THREE.PointLight(0xfff1d6, 25, 30, 1.4); icIsik.position.set(0, 7.5, -6); G.add(icIsik);
  const mihrapIsik = new THREE.PointLight(0xffc98a, 6, 7, 1.6); mihrapIsik.position.set(0, 2.6, HARIM.z0 + 2.3); G.add(mihrapIsik);

  // Gün evresi: gündüz / akşam / gece
  const EVRE = {
    gunduz: { gok: ['#2a5f9f', '#8fbfe3', '#eddcc0', '#a49a83', '#6b6250'], yarim: [0xfff6e6, 0x8a7458, 1.15], gunes: [0xfff1d6, 2.6, [-26, 34, 34]], ic: 22, avize: 34, pencere: 0xffffff, isik: 0.32, sis: 0xd9d2c2, cevre: 0.45 },
    aksam: { gok: ['#24305e', '#8a5a86', '#f2a066', '#6a5a55', '#3a332f'], yarim: [0xffd9b8, 0x5e4a42, 0.75], gunes: [0xff9a55, 1.9, [-40, 13, 26]], ic: 24, avize: 60, pencere: 0xf2a877, isik: 0.42, sis: 0xb98a78, cevre: 0.32 },
    gece: { gok: ['#050a1c', '#0d1836', '#1d2c4f', '#141a26', '#0a0d14'], yarim: [0x9fb4e0, 0x2c2620, 0.34], gunes: [0x9db7ff, 0.5, [22, 36, 30]], ic: 26, avize: 80, pencere: 0x3b4c78, isik: 0, sis: 0x141c30, cevre: 0.2 },
  };
  let evre = '';
  const ortam = e => {
    if (e === evre) return; evre = e; const o = EVRE[e], g = skyTex.image.getContext('2d'), w = 1024, h = 512;
    const gr = g.createLinearGradient(0, 0, 0, h); [0, 0.36, 0.497, 0.52, 1].forEach((d, i) => gr.addColorStop(d, o.gok[i])); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (e === 'gece') { for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.7})`; const r = Math.random() * 1.1 + 0.2; g.beginPath(); g.arc(Math.random() * w, Math.random() * h * 0.46, r, 0, 7); g.fill(); } g.fillStyle = '#f4efdc'; g.beginPath(); g.arc(300, 95, 9, 0, 7); g.fill(); g.fillStyle = '#081026'; g.beginPath(); g.arc(304.5, 92, 8, 0, 7); g.fill(); }
    else { g.filter = 'blur(7px)'; for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = 110 + Math.random() * 115; g.fillStyle = e === 'aksam' ? 'rgba(255,190,150,.22)' : 'rgba(255,255,255,.4)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 14 - 28, y + Math.sin(k * 2) * 3, 24, 4.5, 0, 0, 7); g.fill(); } } g.filter = 'none'; }
    skyTex.needsUpdate = true;
    yarim.color.set(o.yarim[0]); yarim.groundColor.set(o.yarim[1]); yarim.intensity = o.yarim[2];
    gunes.color.set(o.gunes[0]); gunes.intensity = o.gunes[1]; gunes.position.set(...o.gunes[2]);
    icIsik.intensity = o.ic; avizeIsik.intensity = o.avize; pM.color.set(o.pencere); isikM.opacity = o.isik; isikG.visible = o.isik > 0; scene.fog?.color.set(o.sis); scene.environmentIntensity = o.cevre;
    disLamba.visible = e !== 'gunduz'; golgeYenile = 2;
  };
  // akşam ve gece avlu kandilleri
  const disLamba = new THREE.Group(); disLamba.userData.canli = true; G.add(disLamba);
  const kandil = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd48a }), 20), km = new THREE.Matrix4(); let ki = 0;
  for (const x of [-7.2, 7.2]) for (let z = 10.5; z < 27; z += 3.05) kandil.setMatrixAt(ki++, km.makeTranslation(x, 2.95, z));
  for (const x of [-1, 1]) for (const z of [13, 16, 19]) kandil.setMatrixAt(ki++, km.makeTranslation(x * 2.4, 3.05, z)); kandil.count = ki; disLamba.add(kandil);
  for (const [x, z] of [[0, 16], [0, 24]]) { const l = new THREE.PointLight(0xffc27a, 26, 17, 1.5); l.position.set(x, 3, z); disLamba.add(l); }
  let golgeYenile = 2;

  // ---------- Sabit parçaları birleştir ----------
  G.updateMatrixWorld(true);
  const grup = new Map(), sil = [], canli = o => { while (o && o !== G) { if (o.userData.canli) return true; o = o.parent; } return false; };
  const haric = new Set([...zeminler, ...damla, pDisk]);
  G.traverse(o => { if (!o.isMesh || o.isInstancedMesh || haric.has(o) || canli(o) || o.material.transparent) return; if (!grup.has(o.material)) grup.set(o.material, []); grup.get(o.material).push(o); });
  for (const [m, l] of grup) {
    const geos = l.map(o => { let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.clearGroups(); return g.applyMatrix4(o.matrixWorld); });
    const b = new THREE.Mesh(mergeGeometries(geos), m); b.castShadow = b.receiveShadow = !m.isMeshBasicMaterial; b.matrixAutoUpdate = false; G.add(b); sil.push(...l); geos.forEach(g => g.dispose());
  }
  sil.forEach(o => { o.removeFromParent(); o.geometry.dispose(); });
  zeminler.forEach(z => { z.receiveShadow = true; }); pDisk.receiveShadow = true; servi.castShadow = true;

  // Metal ve mermerin yansıması + gölge haritası (yalnızca ışık değişince yeniden çizilir)
  const hazirla = renderer => {
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    animasyon.push(() => { if (golgeYenile > 0) { golgeYenile--; renderer.shadowMap.needsUpdate = true; } });
  };
  ortam('gunduz');
  return { G, zeminler, engeller, animasyon, sadirvan: sd, pusula, ortam, hazirla };
}
