// =====================================================================
//  Eklemli insan figürü: rehber ve cemaat avatarları
//  Bütün gövde tek bir "skinned mesh"tir (kişi başına tek çizim çağrısı);
//  eklemler yumuşak bükülür. Figür kendi uzayında +Z'ye bakar.
//  Kollar açıyla değil hedefle tanımlanır: "el dizin üstünde, avuç aşağı"
//  gibi. Açılar açılışta ters kinematikle bir kez çözülür.
// =====================================================================
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const X = V(1, 0, 0), Y = V(0, 1, 0);
const J = ['spine', 'neck', 'lSh', 'lEl', 'lWr', 'rSh', 'rEl', 'rWr', 'lTh', 'lKn', 'lAn', 'rTh', 'rKn', 'rAn'];
const L = { spine: 0.59, shX: 0.19, shY: 0.5, up: 0.29, fore: 0.25, el: 0.07, thX: 0.095, thY: -0.02, th: 0.44, sh: 0.44 };

// ---------------------------------------------------------------------
//  Poz kurma
// ---------------------------------------------------------------------
// bacak: [öne/arkaya, dışa, kendi ekseninde dönüş], diz, bilek
const dondur = (x = 0, y = 0, z = 0, t = 0) => Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')).multiply(Q().setFromAxisAngle(Y, t));

// İki kemikli kol: bilek hedefe, dirsek ipucu yönüne; el f (parmak) ve n (avuç) yönlerine
function kolCoz(s, hedef, dirsek, f, n) {
  const omuz = V(s * L.shX, L.shY, 0), bilek = hedef.clone().addScaledVector(f, -L.el);
  const d = bilek.clone().sub(omuz); let m = Math.min(d.length(), (L.up + L.fore) * 0.999); m = Math.max(m, 0.06); d.normalize();
  const a = Math.acos(THREE.MathUtils.clamp((L.up ** 2 + m * m - L.fore ** 2) / (2 * L.up * m), -1, 1));
  const yan = dirsek.clone().sub(omuz); yan.addScaledVector(d, -yan.dot(d)).normalize();
  const u = d.clone().multiplyScalar(Math.cos(a)).addScaledVector(yan, Math.sin(a)).normalize(); // üst kol yönü
  const on = omuz.clone().addScaledVector(d, m).sub(omuz.clone().addScaledVector(u, L.up)).normalize(); // ön kol yönü
  // dirsek yalnızca X ekseninde bükülür: ön kolun yönü üst kolun −Y / +Z düzleminde kalır
  const z = on.clone().addScaledVector(u, -on.dot(u)); if (z.lengthSq() < 1e-6) z.set(0, 0, 1).addScaledVector(u, -u.z); z.normalize();
  const y = u.clone().negate(), x = y.clone().cross(z);
  const sh = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const el = Q().setFromAxisAngle(X, -Math.acos(THREE.MathUtils.clamp(on.dot(u), -1, 1)));
  const nn = n.clone().addScaledVector(f, -n.dot(f)).normalize();
  const son = new THREE.Matrix4().makeBasis(f, nn, f.clone().cross(nn));
  const ilk = new THREE.Matrix4().makeBasis(V(0, -1, 0), V(-s, 0, 0), V(0, -1, 0).cross(V(-s, 0, 0)));
  const el0 = Q().setFromRotationMatrix(son.multiply(ilk.transpose()));
  return { sh, el, wr: sh.clone().multiply(el).invert().multiply(el0) };
}
function poz(o = {}) {
  const p = {}; for (const k of J) p[k] = Q();
  const sp = dondur(...(Array.isArray(o.spine) ? o.spine : [o.spine || 0])); p.spine.copy(sp);
  p.neck.copy(dondur(...(Array.isArray(o.neck) ? o.neck : [o.neck || 0])));
  for (const s of ['l', 'r']) {
    const y = s === 'l' ? 1 : -1, b = o[s + 'Bacak'] || o.bacak || [[0, 0, 0.02], 0, 0];
    const [t, k, a] = b, ayna = b === o.bacak || !o[s + 'Bacak'] ? y : 1;
    p[s + 'Th'].copy(dondur(t[0], (t[1] || 0) * ayna, (t[2] || 0) * ayna, (t[3] || 0) * ayna));
    p[s + 'Kn'].copy(dondur(k)); p[s + 'An'].copy(dondur(a || 0));
    // kol: {h: el, d: dirsek ipucu, f: parmak yönü, n: avuç yönü, kalca: hedef kalça uzayında mı}
    const kk = o[s + 'Kol'] || o.kol || { h: [0.225, -0.088, 0.035], d: [0.3, 0.2, -0.4], f: [0, -1, 0.08], n: [-1, 0, 0] };
    const ky = o[s + 'Kol'] ? 1 : y, v = a => V(a[0] * ky, a[1], a[2]);
    const h = v(kk.h), d = v(kk.d), f = v(kk.f).normalize(), n = v(kk.n).normalize();
    if (kk.kalca) { const i = sp.clone().invert(); h.applyQuaternion(i); f.applyQuaternion(i); n.applyQuaternion(i); d.applyQuaternion(i); }
    const c = kolCoz(y, h, d, f, n); p[s + 'Sh'].copy(c.sh); p[s + 'El'].copy(c.el); p[s + 'Wr'].copy(c.wr);
  }
  return p;
}

const UYLUK = { kalca: true, h: [0.11, 0.075, 0.27], d: [0.34, 0.3, -0.1], f: [-0.05, -0.12, 1], n: [0, -1, 0] }; // eller uyluk üstünde
const IFT = { lBacak: [[-1.42, 0.12, 0], 2.9, 1.15], rBacak: [[-1.42, -0.16, 0], 2.86, -0.95] };            // sol ayak yatık, sağ ayak dik
const TEV = { lBacak: [[-1.5, 0.3, 0, 1.15], 2.35, 0.9], rBacak: [[-1.42, -0.1, 0, 0.75], 2.45, 0.3] };  // ayaklar sağa, kalça yerde
const OTUR = { bacak: [[-1.5, 0.12, 0], 1.5, 0] };                                                          // taburede
const secde = (kapali) => {
  const th = kapali ? -0.62 : -0.3, h = 0.07 + 0.44 * Math.cos(th) - L.thY; // kalçanın yerden yüksekliği
  // alın yere değecek gövde eğimini bul
  let sp = 1.6; const bas = 2.3;
  for (; sp < 2.6; sp += 0.002) if (h + L.spine * Math.cos(sp) + 0.2 * Math.cos(bas) - 0.1 * Math.sin(bas) < 0.012) break;
  const z = L.spine * Math.sin(sp) + 0.2 * Math.sin(bas) + 0.1 * Math.cos(bas);
  return poz({ spine: sp, neck: bas - sp, bacak: [[th, 0.08, 0], Math.PI / 2 - th, -1.05],
    kol: { kalca: true, h: [kapali ? 0.17 : 0.21, -h + 0.02, z - 0.02], d: kapali ? [0.16, -h + 0.05, z - 0.35] : [0.5, -h + 0.28, z - 0.3], f: [-0.08, 0, 1], n: [0, -1, 0] } });
};
const BAGLI = (y, z) => poz({ neck: 0.22,
  lKol: { h: [-0.035, y, z], d: [0.42, y + 0.08, -0.06], f: [-1, -0.05, 0.12], n: [0, 0, -1] },
  rKol: { h: [0.03, y + 0.015, z + 0.035], d: [-0.42, y + 0.08, -0.06], f: [1, -0.05, 0.05], n: [0, 0, -1] } });
const TEKBIR = (x, y, z) => poz({ kol: { h: [x, y, z], d: [0.42, 0.2, 0.02], f: [0, 1, 0.02], n: [0, 0, 1] } });
const YUZ = -0.02; // yüzün önü için küçük pay

export const POZ = {
  kiyam: poz({ neck: 0.12 }),
  tekbir_kulak: TEKBIR(0.17, 0.72, 0.05),
  tekbir_omuz: TEKBIR(0.23, 0.6, 0.08),
  bagli_gobek: BAGLI(0.07, 0.165),
  bagli_gogus: BAGLI(0.24, 0.155),
  bagli_ust: BAGLI(0.37, 0.15),
  ruku: poz({ spine: 1.45, neck: -0.12, kol: { kalca: true, h: [0.115, -0.42, 0.1], d: [0.4, -0.05, 0.35], f: [0, -1, 0.1], n: [0, -0.1, -1] } }),
  cok: poz({ spine: 0.55, bacak: [[-1.5, 0.1, 0], 2.15, -0.65], kol: { kalca: true, h: [0.14, 0.08, 0.38], d: [0.4, 0.2, 0], f: [0, -0.5, 1], n: [0, -1, -0.3] } }),
  diz: poz({ spine: 0.12, bacak: [[-0.05, 0.08, 0], 1.62, -1.05], kol: { h: [0.17, 0.02, 0.17], d: [0.36, 0.2, -0.1], f: [0, -1, 0.3], n: [-0.3, 0, -1] } }),
  secde: secde(false), secde_k: secde(true),
  iftiras: poz({ ...IFT, spine: 0.03, neck: 0.25, kol: UYLUK }),
  teverruk: poz({ ...TEV, spine: 0.03, neck: 0.25, kol: UYLUK }),
  // abdest (taburede, musluğa dönük)
  otur: poz({ ...OTUR, kol: UYLUK }),
  otur_dua: poz({ ...OTUR, neck: -0.1, kol: { h: [0.07, 0.42, 0.25], d: [0.32, 0.12, 0.02], f: [-0.1, 0.8, 0.55], n: [-0.1, 0.5, -0.8] } }),
  el_yika_a: poz({ ...OTUR, spine: 0.35, neck: 0.3, lKol: { h: [0.03, 0.2, 0.42], d: [0.4, 0.15, 0.1], f: [-0.35, -0.1, 1], n: [-1, 0, -0.3] }, rKol: { h: [-0.01, 0.22, 0.4], d: [-0.4, 0.15, 0.1], f: [0.35, -0.1, 1], n: [1, 0, -0.3] } }),
  el_yika_b: poz({ ...OTUR, spine: 0.35, neck: 0.3, lKol: { h: [0.03, 0.2, 0.36], d: [0.4, 0.15, 0.1], f: [-0.6, -0.1, 1], n: [-1, 0, -0.5] }, rKol: { h: [-0.01, 0.23, 0.45], d: [-0.4, 0.15, 0.1], f: [0.6, -0.1, 1], n: [1, 0, -0.5] } }),
  el_su: poz({ ...OTUR, spine: 0.4, neck: 0.2, lKol: { kalca: true, h: [0.12, 0.08, 0.26], d: [0.34, 0.3, -0.1], f: [0, -0.1, 1], n: [0, -1, 0] }, rKol: { h: [-0.04, 0.2, 0.46], d: [-0.34, 0.12, 0.1], f: [0.25, 0, 1], n: [0.2, 1, 0] } }),
  agiz: poz({ ...OTUR, spine: 0.15, neck: 0.1, lKol: UYLUK, rKol: { h: [-0.03, 0.7, 0.16 + YUZ], d: [-0.36, 0.3, 0.16], f: [0.75, 0.55, -0.1], n: [0.1, 0.3, -1] } }),
  burun: poz({ ...OTUR, spine: 0.15, neck: 0.1, lKol: { h: [0.05, 0.68, 0.17 + YUZ], d: [0.36, 0.3, 0.16], f: [-0.6, 0.7, 0], n: [-0.2, 0, -1] }, rKol: { h: [-0.04, 0.73, 0.17 + YUZ], d: [-0.36, 0.3, 0.16], f: [0.6, 0.7, -0.05], n: [0.2, 0, -1] } }),
  yuz: poz({ ...OTUR, spine: 0.22, neck: 0.1, kol: { h: [0.055, 0.75, 0.15 + YUZ], d: [0.34, 0.32, 0.2], f: [-0.1, 1, -0.1], n: [-0.35, 0, -1] } }),
  yuz_alt: poz({ ...OTUR, spine: 0.22, neck: 0.1, kol: { h: [0.06, 0.66, 0.15 + YUZ], d: [0.34, 0.3, 0.2], f: [-0.1, 1, -0.05], n: [-0.4, 0, -1] } }),
  kol_sag: poz({ ...OTUR, spine: 0.3, neck: [0.25, -0.2, 0], rKol: { h: [-0.1, 0.3, 0.46], d: [-0.3, 0.05, 0.1], f: [0.1, 0.15, 1], n: [0, 1, 0] }, lKol: { h: [-0.13, 0.31, 0.33], d: [0.35, 0.2, 0.15], f: [-1, 0.1, 0.4], n: [0, -1, 0] } }),
  kol_sag2: poz({ ...OTUR, spine: 0.3, neck: [0.25, -0.2, 0], rKol: { h: [-0.1, 0.32, 0.46], d: [-0.3, 0.05, 0.1], f: [0.1, 0.15, 1], n: [0, 1, 0] }, lKol: { h: [-0.21, 0.25, 0.14], d: [0.35, 0.2, 0.15], f: [-1, 0, 0.2], n: [0, -0.4, -1] } }),
  kol_sol: poz({ ...OTUR, spine: 0.3, neck: [0.25, 0.2, 0], lKol: { h: [0.1, 0.3, 0.46], d: [0.3, 0.05, 0.1], f: [-0.1, 0.15, 1], n: [0, 1, 0] }, rKol: { h: [0.13, 0.31, 0.33], d: [-0.35, 0.2, 0.15], f: [1, 0.1, 0.4], n: [0, -1, 0] } }),
  kol_sol2: poz({ ...OTUR, spine: 0.3, neck: [0.25, 0.2, 0], lKol: { h: [0.1, 0.32, 0.46], d: [0.3, 0.05, 0.1], f: [-0.1, 0.15, 1], n: [0, 1, 0] }, rKol: { h: [0.21, 0.25, 0.14], d: [-0.35, 0.2, 0.15], f: [1, 0, 0.2], n: [0, -0.4, -1] } }),
  bas_on: poz({ ...OTUR, neck: 0.1, kol: { h: [0.055, 0.87, 0.09], d: [0.42, 0.62, 0.12], f: [-0.5, 0.35, -0.6], n: [0, -0.8, -0.6] } }),
  bas_arka: poz({ ...OTUR, neck: 0.25, kol: { h: [0.06, 0.82, -0.11], d: [0.44, 0.7, 0], f: [-0.6, -0.3, -0.5], n: [-0.1, -0.2, 1] } }),
  kulak: poz({ ...OTUR, kol: { h: [0.13, 0.75, 0.0], d: [0.44, 0.38, 0.06], f: [-0.1, 1, -0.15], n: [-1, 0, 0] } }),
  boyun: poz({ ...OTUR, neck: 0.25, kol: { h: [0.07, 0.65, -0.075], d: [0.44, 0.5, 0], f: [-0.8, 0.1, -0.5], n: [0.2, 0, -1] } }),
  ayak_sag: poz({ spine: 0.95, neck: -0.2, lBacak: [[-1.5, 0.15, 0], 1.5, 0], rBacak: [[-1.35, -0.12, 0], 0.95, 0.1], lKol: { kalca: true, h: [-0.12, -0.28, 0.68], d: [0.4, 0, 0.5], f: [-0.7, -0.6, 0.3], n: [-0.3, -0.5, -0.4] }, rKol: { kalca: true, h: [-0.2, -0.2, 0.62], d: [-0.4, 0.1, 0.4], f: [0.1, -1, 0.3], n: [0.6, 0, -0.6] } }),
  ayak_sol: poz({ spine: 0.95, neck: -0.2, rBacak: [[-1.5, -0.15, 0], 1.5, 0], lBacak: [[-1.35, 0.12, 0], 0.95, 0.1], rKol: { kalca: true, h: [0.12, -0.28, 0.68], d: [-0.4, 0, 0.5], f: [0.7, -0.6, 0.3], n: [0.3, -0.5, -0.4] }, lKol: { kalca: true, h: [0.2, -0.2, 0.62], d: [0.4, 0.1, 0.4], f: [-0.1, -1, 0.3], n: [-0.6, 0, -0.6] } }),
};
for (const [o, t] of [['iftiras', 'ift'], ['teverruk', 'tev']]) for (const [y, a] of [['sag', -1.05], ['sol', 1.05]]) POZ[`selam_${y}_${t}`] = { ...POZ[o], neck: dondur(0.08, a, 0) };

// Genel hareket adını mezhebe ve görünüme göre somut poza çevir (null: bu mezhepte yok)
export function pozCoz(ad, mezhep = 'hanefi', adim = '', kadin = false) {
  if (ad === 'bagli') return mezhep === 'maliki' ? 'kiyam' : mezhep === 'safii' ? 'bagli_gogus' : mezhep === 'hanefi' && kadin ? 'bagli_ust' : 'bagli_gobek';
  if (ad === 'tekbir') return mezhep === 'hanefi' && !kadin ? 'tekbir_kulak' : 'tekbir_omuz';
  if (ad === 'ref') return mezhep === 'safii' || mezhep === 'hanbeli' ? 'tekbir_omuz' : null; // rükûda el kaldırma
  const tev = mezhep === 'maliki' || (mezhep === 'safii' && /^(oturus4?|selam)$/.test(adim)) || (mezhep === 'hanefi' && kadin)
    || (mezhep === 'hanbeli' && adim === 'oturus4');
  if (ad === 'oturus') return tev ? 'teverruk' : 'iftiras';
  if (ad === 'selam_sag') return tev ? 'selam_sag_tev' : 'selam_sag_ift';
  if (ad === 'selam_sol') return mezhep === 'maliki' ? 'teverruk' : tev ? 'selam_sol_tev' : 'selam_sol_ift';
  if (ad === 'secde') return kadin ? 'secde_k' : 'secde';
  return POZ[ad] ? ad : 'kiyam';
}
const ALCAK = /^(secde|iftiras|teverruk|selam|diz)/, AYAKTA = /^(kiyam|bagli|tekbir|ruku)/;

// ---------------------------------------------------------------------
//  Gövde örgüsü
// ---------------------------------------------------------------------
const KEMIK = ['hips', ...J], KI = Object.fromEntries(KEMIK.map((k, i) => [k, i]));
const yum = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
class Orgu {
  constructor() { this.p = []; this.c = []; this.si = []; this.sw = []; this.ix = []; }
  nokta(x, y, z, renk, w) {
    this.p.push(x, y, z); this.c.push(renk.r, renk.g, renk.b);
    const l = Object.entries(w).filter(e => e[1] > 0.001).sort((a, b) => b[1] - a[1]).slice(0, 4), t = l.reduce((s, e) => s + e[1], 0);
    for (let i = 0; i < 4; i++) { this.si.push(l[i] ? KI[l[i][0]] : 0); this.sw.push(l[i] ? l[i][1] / t : 0); }
    return this.p.length / 3 - 1;
  }
  // halkalar: [x, y, z, rx, rz, renk]; ağırlık her noktanın konumundan hesaplanır
  tup(halkalar, agirlik, seg = 14, kapak = true) {
    let onceki = null, ilk = null;
    for (const [x, y, z, rx, rz, renk] of halkalar) {
      const h = []; for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, px = x + Math.sin(a) * rx, pz = z + Math.cos(a) * rz; h.push(this.nokta(px, y, pz, renk, agirlik(px, y, pz))); }
      if (onceki) for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; this.ix.push(onceki[i], h[i], h[j], onceki[i], h[j], onceki[j]); }
      ilk ??= h; onceki = h;
    }
    if (kapak) {
      const [a, b] = [halkalar[0], halkalar.at(-1)];
      const m = this.nokta(a[0], a[1], a[2], a[5], agirlik(a[0], a[1], a[2])), n = this.nokta(b[0], b[1], b[2], b[5], agirlik(b[0], b[1], b[2]));
      for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; this.ix.push(m, ilk[i], ilk[j], n, onceki[j], onceki[i]); }
    }
  }
  kure(x, y, z, rx, ry, rz, renk, w, { seg = 14, hal = 9, egim = 0, ust = 0, alt = Math.PI } = {}) {
    const ca = Math.cos(egim), sa = Math.sin(egim), s = []; const wf = typeof w === 'string' ? () => ({ [w]: 1 }) : w;
    for (let r = 0; r <= hal; r++) {
      const t = ust + (alt - ust) * r / hal, h = [];
      for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, X0 = Math.sin(t) * Math.sin(a) * rx, y0 = Math.cos(t) * ry, z0 = Math.sin(t) * Math.cos(a) * rz; const yy = y0 * ca - z0 * sa, zz = y0 * sa + z0 * ca; h.push(this.nokta(x + X0, y + yy, z + zz, renk, wf(x + X0, y + yy, z + zz))); }
      if (r) for (let i = 0; i < seg; i++) { const j = (i + 1) % seg, o = s[r - 1]; this.ix.push(o[i], h[i], h[j], o[i], h[j], o[j]); }
      s.push(h);
    }
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.ix); g.computeVertexNormals(); return g;
  }
}
function orguKur({ govde, alt, ten, bas, basTipi, sakal, ayak }) {
  const C = c => new THREE.Color(c), G = C(govde), G2 = C(govde).multiplyScalar(0.82), A = C(alt), T = C(ten), B = C(bas), S = C(sakal ?? 0x3a2a1e), F = C(ayak), KOYU = C(0x1f1712), DUDAK = C(ten).multiply(C(0xe09a8c));
  const o = new Orgu(), kadin = basTipi === 'ortu', etek = kadin ? -0.72 : -0.4; if (kadin) A.copy(G2);
  // --- gövde + entari ---
  const wGovde = (x, y, z) => { // eteğin arkası kalçadan sarkar, önü uylukları örter
    const s = yum(-0.06, 0.12, y), t = yum(-0.05, -0.24, y) * yum(-0.16, 0.02, z), sol = yum(-0.09, 0.09, x), d = yum(-0.42, -0.56, y); // d: diz altı
    return { spine: s, hips: (1 - s) * (1 - t), lTh: (1 - s) * t * sol * (1 - d), rTh: (1 - s) * t * (1 - sol) * (1 - d), lKn: (1 - s) * t * sol * d, rKn: (1 - s) * t * (1 - sol) * d };
  };
  const h = [[0, 0.605, -0.005, 0.058, 0.056, G2], [0, 0.59, -0.005, 0.075, 0.07, G], [0, 0.565, 0, 0.13, 0.085, G], [0, 0.535, 0, 0.175, 0.098, G], [0, 0.48, 0.004, 0.192, 0.112, G], [0, 0.4, 0.008, 0.19, 0.122, G], [0, 0.3, 0.008, 0.178, 0.122, G], [0, 0.2, 0.008, 0.17, 0.12, G], [0, 0.12, 0.008, 0.17, 0.122, G], [0, 0.05, 0.004, 0.176, 0.128, G], [0, -0.02, 0, 0.186, 0.135, G], [0, -0.1, 0, 0.196, 0.142, G], [0, -0.2, 0, 0.205, 0.148, G]];
  for (let y = -0.3; y > etek + 0.03; y -= 0.09) h.push([0, y, 0, 0.21 + (-0.2 - y) * 0.08, 0.152 + (-0.2 - y) * 0.09, G]);
  h.push([0, etek, 0, kadin ? 0.25 : 0.222, kadin ? 0.19 : 0.155, G2], [0, etek - 0.004, 0, 0.2, 0.13, G2]);
  o.tup(h.reverse(), wGovde, 22, false);
  if (!kadin) for (const y of [0.52, 0.45, 0.38, 0.31]) o.kure(0, y, 0.108 + (0.52 - y) * 0.09, 0.008, 0.008, 0.005, G2, 'spine', { seg: 6, hal: 4 }); // düğmeler
  // --- bacaklar ve ayaklar ---
  for (const s of ['l', 'r']) {
    const x = (s === 'l' ? 1 : -1) * L.thX, dz = L.thY - L.th, bl = dz - L.sh, w = (_, y) => { const k = yum(dz + 0.07, dz - 0.07, y); return { [s + 'Th']: 1 - k, [s + 'Kn']: k }; };
    o.tup([[x, bl + 0.02, 0, 0.055, 0.058, A], [x, bl + 0.1, -0.003, 0.058, 0.062, A], [x, bl + 0.25, -0.008, 0.063, 0.068, A], [x, dz - 0.08, -0.004, 0.064, 0.067, A], [x, dz - 0.03, 0, 0.066, 0.068, A], [x, dz + 0.03, 0.002, 0.068, 0.07, A], [x, dz + 0.06, 0, 0.07, 0.073, A], [x, dz + 0.062, 0, 0.076, 0.08, G], [x, dz + 0.12, 0, 0.08, 0.084, G], [x, dz + 0.25, 0, 0.088, 0.093, G], [x, L.thY + 0.02, 0, 0.09, 0.105, G]], w, 12);
    o.kure(x, dz, 0.004, 0.062, 0.062, 0.062, A, s + 'Th', { seg: 10, hal: 6 });
    o.kure(x, bl + 0.0, 0, 0.036, 0.06, 0.04, F, s + 'An', { seg: 10, hal: 6 });
    o.kure(x, bl - 0.03, 0.055, 0.042, 0.03, 0.12, F, s + 'An', { seg: 12, hal: 8 });
  }
  // --- kollar ve eller ---
  for (const s of ['l', 'r']) {
    const y = s === 'l' ? 1 : -1, x = y * L.shX, dy = L.shY - L.up, by = dy - L.fore;
    const w = (px, py) => { const k = yum(dy + 0.055, dy - 0.055, py), u = yum(L.shY + 0.045, L.shY - 0.06, py); return { spine: (1 - u) * 0.7, [s + 'Sh']: (1 - k) * (0.3 + 0.7 * u), [s + 'El']: k }; };
    o.tup([[x, by + 0.005, 0, 0.034, 0.034, G2], [x, by - 0.012, 0, 0.05, 0.05, G2], [x, by + 0.03, 0, 0.049, 0.049, G], [x, by + 0.12, 0, 0.05, 0.05, G], [x, dy - 0.05, 0, 0.051, 0.052, G], [x, dy, 0, 0.052, 0.054, G], [x, dy + 0.05, 0, 0.053, 0.056, G], [x, dy + 0.15, 0, 0.058, 0.062, G], [x, L.shY - 0.03, 0, 0.061, 0.068, G], [x - y * 0.012, L.shY + 0.025, 0, 0.052, 0.06, G], [x - y * 0.03, L.shY + 0.05, 0, 0.03, 0.036, G]], w, 12);
    const el = s + 'Wr';
    o.tup([[x, by - 0.03, 0, 0.019, 0.026, T], [x, by + 0.03, 0, 0.022, 0.026, T]], () => ({ [el]: 0.6, [s + 'El']: 0.4 }), 8, false);
    o.kure(x, by - 0.06, 0, 0.0155, 0.045, 0.038, T, el, { seg: 10, hal: 6 });
    for (let i = 0; i < 4; i++) o.kure(x, by - [0.122, 0.13, 0.126, 0.113][i], 0.026 - i * 0.0175, 0.0085, 0.036, 0.0088, T, el, { seg: 6, hal: 5 });
    o.kure(x - y * 0.006, by - 0.066, 0.043, 0.0095, 0.034, 0.0105, T, el, { seg: 6, hal: 5, egim: -0.55 });
  }
  // --- boyun ve baş ---
  const n = L.spine, bw = 'neck';
  o.tup([[0, n - 0.03, -0.005, 0.054, 0.054, T], [0, n + 0.03, -0.003, 0.049, 0.05, T], [0, n + 0.09, 0.0, 0.05, 0.054, T]], (x, y) => { const k = yum(n - 0.02, n + 0.05, y); return { spine: 1 - k, neck: k }; }, 12, false);
  o.kure(0, n + 0.185, 0.004, 0.084, 0.112, 0.098, T, bw, { seg: 20, hal: 14 });                                  // kafatası
  o.kure(0, n + 0.125, 0.022, 0.06, 0.058, 0.07, T, bw, { seg: 14, hal: 8 });                                     // çene
  o.kure(0, n + 0.168, 0.104, 0.0125, 0.024, 0.0165, T, bw, { seg: 8, hal: 6, egim: -0.25 });                      // burun
  for (const y of [1, -1]) {
    o.kure(y * 0.032, n + 0.196, 0.0915, 0.0115, 0.0055, 0.0075, C(0xf0e9df), bw, { seg: 8, hal: 5 });
    o.kure(y * 0.032, n + 0.196, 0.0975, 0.0056, 0.0054, 0.0042, KOYU, bw, { seg: 6, hal: 5 });
    o.kure(y * 0.033, n + 0.216, 0.0935, 0.018, 0.0038, 0.006, S, bw, { seg: 8, hal: 4 });                         // kaş
    if (!kadin) o.kure(y * 0.085, n + 0.18, -0.002, 0.0095, 0.027, 0.017, T, bw, { seg: 8, hal: 6 });              // kulak
  }
  o.kure(0, n + 0.128, 0.0905, 0.021, 0.0052, 0.007, DUDAK, bw, { seg: 8, hal: 4 });                               // ağız
  if (!kadin) {
    o.kure(0, n + 0.2, -0.012, 0.0885, 0.106, 0.094, S, bw, { seg: 16, hal: 7, ust: 0.2, alt: 1.75, egim: -0.32 }); // saç
    if (sakal != null) { o.kure(0, n + 0.108, 0.03, 0.0665, 0.056, 0.071, S, bw, { seg: 16, hal: 8, ust: 1.2, egim: 0.2 }); o.kure(0, n + 0.1435, 0.094, 0.027, 0.006, 0.0085, S, bw, { seg: 8, hal: 4 }); }
  }
  if (basTipi === 'takke') o.tup([[0, n + 0.232, -0.006, 0.0905, 0.1015, B], [0, n + 0.262, -0.008, 0.0885, 0.099, B], [0, n + 0.29, -0.01, 0.079, 0.088, B], [0, n + 0.307, -0.01, 0.052, 0.058, B], [0, n + 0.312, -0.01, 0.012, 0.014, B]], () => ({ neck: 1 }), 18);
  if (basTipi === 'sarik') {
    for (let i = 0; i < 4; i++) o.kure(0, n + 0.232 + i * 0.019, -0.006, 0.108 - Math.abs(i - 1.2) * 0.006, 0.0155, 0.118 - Math.abs(i - 1.2) * 0.006, B, bw, { seg: 20, hal: 6, egim: i % 2 ? 0.1 : -0.07 });
    o.kure(0, n + 0.278, -0.01, 0.076, 0.056, 0.082, C(0x8c1c1c), bw, { seg: 16, hal: 8, alt: 1.6 });
  }
  if (kadin) { // yüz açık, omuzlara inen örtü
    const D = C(bas).multiplyScalar(0.85), seg = 22, hal = [[0.322, 0.004, 0.004, 0], [0.318, 0.03, 0.033, 0], [0.304, 0.06, 0.067, 0], [0.275, 0.084, 0.09, 0], [0.235, 0.1, 0.106, 0.5], [0.19, 0.103, 0.108, 0.78], [0.145, 0.099, 0.104, 0.7], [0.1, 0.092, 0.096, 0.25], [0.05, 0.1, 0.098, 0], [0.0, 0.142, 0.118, 0], [-0.05, 0.196, 0.132, 0], [-0.12, 0.215, 0.142, 0], [-0.2, 0.208, 0.146, 0]];
    let on = null; for (const [y, rx, rz, ac] of hal) {
      const r = []; for (let i = 0; i <= seg; i++) { const a = ac + (Math.PI * 2 - ac * 2) * i / seg, k = yum(-0.06, 0.07, y); r.push(o.nokta(Math.sin(a) * rx, n + y, Math.cos(a) * rz - 0.004, y < -0.18 ? D : B, { neck: k, spine: 1 - k })); }
      if (on) for (let i = 0; i < seg; i++) o.ix.push(on[i], r[i], r[i + 1], on[i], r[i + 1], on[i + 1]); on = r;
    }
  }
  return o.geo();
}

// Yere düşen yumuşak gölge (hepsi aynı dokuyu paylaşır)
let golgeM = null;
function golge() {
  if (!golgeM) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(0.5, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    golgeM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), golgeM); m.rotation.x = -Math.PI / 2; m.position.y = 0.014; m.renderOrder = 1; return m;
}

const malzeme = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide });
export function insan({ govde = 0xf5f0e6, alt = 0x5b5148, ten = 0xd9a77e, bas = 0xffffff, basTipi = 'takke', sakal = null, ayak = 0xe9e2d2 } = {}) {
  const root = new THREE.Group(); root.scale.setScalar(0.95);
  const j = { hips: new THREE.Bone() };
  const kemik = (ad, ata, x, y, z) => { const b = j[ad] = new THREE.Bone(); b.position.set(x, y, z); j[ata].add(b); };
  kemik('spine', 'hips', 0, 0, 0); kemik('neck', 'spine', 0, L.spine, 0);
  for (const s of ['l', 'r']) {
    const y = s === 'l' ? 1 : -1;
    kemik(s + 'Sh', 'spine', y * L.shX, L.shY, 0); kemik(s + 'El', s + 'Sh', 0, -L.up, 0); kemik(s + 'Wr', s + 'El', 0, -L.fore, 0);
    kemik(s + 'Th', 'hips', y * L.thX, L.thY, 0); kemik(s + 'Kn', s + 'Th', 0, -L.th, 0); kemik(s + 'An', s + 'Kn', 0, -L.sh, 0);
  }
  const mesh = new THREE.SkinnedMesh(orguKur({ govde, alt, ten, bas, basTipi, sakal, ayak }), malzeme);
  mesh.add(j.hips); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(KEMIK.map(k => j[k]))); mesh.frustumCulled = false;
  root.add(mesh); const gm = golge(); root.add(gm);
  // yere değebilecek noktalar: [kemik, konum, yarıçap]
  const temas = [['neck', V(0, 0.2, 0.1), 0], ['hips', V(0, -0.1, -0.05), 0.02]];
  for (const s of ['l', 'r']) temas.push([s + 'Kn', V(0, 0, 0), 0.066], [s + 'An', V(0, -0.035, 0.165), 0.02], [s + 'An', V(0, -0.045, -0.04), 0.02], [s + 'Wr', V(0, -0.09, 0), 0.012]);

  const bas0 = {}; for (const k of J) bas0[k] = POZ.kiyam[k].clone();
  let hedef = POZ.kiyam, gecis = 1, sure = 0.8, dizi = null, di = 0, dt0 = 0, dongu = true, uyku = false;
  const git = (ad, sn) => { for (const k of J) bas0[k].copy(j[k].quaternion); hedef = POZ[ad] || POZ.kiyam; gecis = 0; sure = sn; uyku = false; api.poseName = ad; };
  const v = V(0, 0, 0);
  const oturt = () => {
    j.hips.position.y = 1; j.hips.updateMatrix(); mesh.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert(); let min = Infinity;
    for (const [k, p, r] of temas) { v.copy(p).applyMatrix4(j[k].matrixWorld).applyMatrix4(inv); min = Math.min(min, v.y - r); }
    j.hips.position.y = 1 - min + api.yerOffset;
    // gölgeyi gövdenin altına al
    v.setFromMatrixPosition(j.neck.matrixWorld).applyMatrix4(inv); gm.position.z = v.z * 0.5; gm.scale.set(0.95, 0.95 + Math.abs(v.z) * 1.1, 1);
  };
  const api = {
    root, j, mesh, poseName: 'kiyam', yerOffset: 0, kadin: basTipi === 'ortu',
    setPose(ad, aninda = false) { dizi = null; git(ad, aninda ? 0.001 : 0.9); },
    play(seq, { mezhep = 'hanefi', adim = '', tekrar = 1, dongu: d = true } = {}) {
      let l = []; for (let i = 0; i < tekrar; i++) l.push(...seq);
      l = l.map(([a, s]) => [pozCoz(a, mezhep, adim, api.kadin), s]).filter(x => x[0]);
      // yere inerken ve yerden kalkarken çömelme ara hareketi
      const out = []; let once = d ? null : api.poseName;
      for (const [a, s] of l) {
        if (once && AYAKTA.test(once) && ALCAK.test(a)) out.push(['cok', 0.55], ...(a === 'diz' ? [] : [['diz', 0.45]]));
        if (once && ALCAK.test(once) && AYAKTA.test(a)) out.push(['diz', 0.45], ['cok', 0.5]);
        out.push([a, s]); once = a;
      }
      dizi = out; di = 0; dt0 = 0; dongu = d; git(out[0][0], Math.min(0.95, out[0][1]));
    },
    update(dt) {
      if (dizi && (dt0 += dt) > dizi[di][1]) {
        dt0 = 0; di++;
        if (di >= dizi.length) { if (dongu) di = 0; else dizi = null; }
        if (dizi && (dizi.length > 1 || di)) git(dizi[di][0], Math.min(0.95, dizi[di][1]));
      }
      if (uyku) return;
      gecis = Math.min(1, gecis + dt / sure); const e = yum(0, 1, gecis);
      for (const k of J) j[k].quaternion.slerpQuaternions(bas0[k], hedef[k], e);
      oturt(); if (gecis >= 1) uyku = true;
    },
    sil() { root.removeFromParent(); mesh.geometry.dispose(); mesh.skeleton.dispose(); gm.geometry.dispose(); },
  };
  api.setPose('kiyam', true); api.update(1);
  return api;
}
