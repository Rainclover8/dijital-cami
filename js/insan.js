// =====================================================================
//  Basit eklemli insan figürü: eğitmen ve çevrimiçi cemaat avatarları
//  Figür kendi uzayında +Z'ye bakar. Pozlar eklem açılarıdır (radyan);
//  her karede figür, en alçak temas noktası yere değecek şekilde oturtulur.
// =====================================================================
import * as THREE from 'three';

const J = ['spine', 'neck', 'lSh', 'lEl', 'rSh', 'rEl', 'lTh', 'lKn', 'lAn', 'rTh', 'rKn', 'rAn'];
// Varsayılan (ayakta, kollar yanda)
const BASE = { spine: [0, 0, 0], neck: [0, 0, 0], lSh: [0, 0, 0.07], lEl: [-0.08, 0, 0], rSh: [0, 0, -0.07], rEl: [-0.08, 0, 0], lTh: [0, 0, 0.02], lKn: [0, 0, 0], lAn: [0, 0, 0], rTh: [0, 0, -0.02], rKn: [0, 0, 0], rAn: [0, 0, 0] };
// Kol değerleri sol kol için yazılır; sağ kol aynalanır (y ve z işaret değiştirir)
function P(o) {
  const p = {}; for (const k of J) p[k] = [...BASE[k]];
  for (const k in o) {
    if (k === 'arms') { p.lSh = [...o.arms[0]]; p.lEl = [o.arms[1], 0, 0]; p.rSh = [o.arms[0][0], -o.arms[0][1], -o.arms[0][2]]; p.rEl = [o.arms[1], 0, 0]; }
    else if (k === 'legs') { p.lTh = [...o.legs[0]]; p.lKn = [o.legs[1], 0, 0]; p.lAn = [o.legs[2] || 0, 0, 0]; p.rTh = [o.legs[0][0], -o.legs[0][1], -o.legs[0][2]]; p.rKn = [o.legs[1], 0, 0]; p.rAn = [o.legs[2] || 0, 0, 0]; }
    else p[k] = Array.isArray(o[k]) ? [...o[k]] : [o[k], 0, 0];
  }
  return p;
}
const SIT = { legs: [[-1.5, 0, 0.12], 1.5, 0] };           // tabureye oturmuş
const KNEEL = [[-0.05, 0, 0.06], 1.57, 1.0];                // diz üstü
const IFTIRAS = [[-1.42, 0, 0.1], 2.95, 1.2];
export const POZ = {
  kiyam: P({}),
  tekbir_kulak: P({ arms: [[-0.5, -0.15, 0.5], -2.45] }),
  tekbir_omuz: P({ arms: [[-0.22, 0, 0.28], -2.4] }),
  bagli_gobek: P({ arms: [[-0.3, -0.6, 0.1], -1.4] }),
  bagli_gogus: P({ arms: [[-0.25, -0.75, 0.12], -1.75] }),
  ruku: P({ spine: 1.45, neck: -0.05, arms: [[-0.35, 0, 0.1], -0.1] }),
  diz: P({ spine: 0.15, legs: KNEEL, arms: [[-0.35, 0, 0.1], -0.55] }),
  secde: P({ spine: 2.15, neck: -0.25, legs: [[-0.35, 0, 0.1], 1.95, 1.4], arms: [[-2.55, 0, 0.32], -0.5] }),
  iftiras: P({ spine: 0.08, legs: IFTIRAS, arms: [[-0.55, 0, 0.1], -0.6] }),
  teverruk: P({ spine: 0.12, lTh: [-1.5, 0.35, 0.25], lKn: [2.95, 0, 0], rTh: [-1.4, 0.25, -0.05], rKn: [2.9, 0, 0], arms: [[-0.55, 0, 0.12], -0.6] }),
  // abdest (tabureye oturarak)
  otur: P({ ...SIT, arms: [[-0.55, 0, 0.1], -0.6] }),
  otur_dua: P({ ...SIT, arms: [[-0.35, -0.2, 0.2], -1.75] }),
  el_yika_a: P({ ...SIT, spine: 0.25, arms: [[-0.7, -0.5, 0.1], -1.2] }),
  el_yika_b: P({ ...SIT, spine: 0.25, arms: [[-0.85, -0.6, 0.05], -1.0] }),
  el_su: P({ ...SIT, spine: 0.3, lSh: [-0.5, 0, 0.1], lEl: [-0.6, 0, 0], rSh: [-1.15, 0, -0.1], rEl: [-0.35, 0, 0] }),
  agiz: P({ ...SIT, lSh: [-0.5, 0, 0.1], lEl: [-0.6, 0, 0], rSh: [-0.45, 0.6, -0.2], rEl: [-2.35, 0, 0] }),
  burun: P({ ...SIT, lSh: [-0.6, -0.6, 0.2], lEl: [-2.2, 0, 0], rSh: [-0.55, 0.6, -0.2], rEl: [-2.45, 0, 0] }),
  yuz: P({ ...SIT, neck: -0.15, arms: [[-0.55, -0.55, 0.22], -2.4] }),
  kol_sag: P({ ...SIT, spine: 0.2, rSh: [-0.75, 0, -0.05], rEl: [-1.0, 0, 0], lSh: [-0.85, -0.6, 0.05], lEl: [-1.25, 0, 0] }),
  kol_sol: P({ ...SIT, spine: 0.2, lSh: [-0.75, 0, 0.05], lEl: [-1.0, 0, 0], rSh: [-0.85, 0.6, -0.05], rEl: [-1.25, 0, 0] }),
  bas_on: P({ ...SIT, neck: 0.15, arms: [[-2.65, 0, 0.35], -1.35] }),
  bas_arka: P({ ...SIT, neck: 0.25, arms: [[-2.2, 0, 0.55], -2.25] }),
  kulak: P({ ...SIT, arms: [[-0.2, 0, 0.35], -2.7] }),
  boyun: P({ ...SIT, neck: 0.2, arms: [[-0.1, 0, 0.55], -2.6] }),
  ayak_sag: P({ spine: 0.75, neck: -0.4, lTh: [-1.5, 0, 0.12], lKn: [1.5, 0, 0], rTh: [-1.25, 0, -0.18], rKn: [0.9, 0, 0], lSh: [-0.75, -0.35, 0.05], lEl: [-0.35, 0, 0], rSh: [-0.6, 0, -0.1], rEl: [-0.3, 0, 0] }),
  ayak_sol: P({ spine: 0.75, neck: -0.4, rTh: [-1.5, 0, -0.12], rKn: [1.5, 0, 0], lTh: [-1.25, 0, 0.18], lKn: [0.9, 0, 0], rSh: [-0.75, 0.35, -0.05], rEl: [-0.35, 0, 0], lSh: [-0.6, 0, 0.1], lEl: [-0.3, 0, 0] }),
};
POZ.selam_sag = P({ ...structuredClone({ spine: 0.08, legs: IFTIRAS, arms: [[-0.55, 0, 0.1], -0.6] }), neck: [0, -0.95, 0] });
POZ.selam_sol = P({ ...structuredClone({ spine: 0.08, legs: IFTIRAS, arms: [[-0.55, 0, 0.1], -0.6] }), neck: [0, 0.95, 0] });

// Mezhebe ve adıma göre genel poz adını çöz
export function pozCoz(ad, mezhep, adim) {
  if (ad === 'bagli') return mezhep === 'maliki' ? 'kiyam' : mezhep === 'safii' ? 'bagli_gogus' : 'bagli_gobek';
  if (ad === 'tekbir') return mezhep === 'hanefi' ? 'tekbir_kulak' : 'tekbir_omuz';
  if (ad === 'oturus') return (mezhep === 'maliki' || (mezhep === 'safii' && adim === 'oturus')) ? 'teverruk' : 'iftiras';
  if (ad === 'selam_sag' || ad === 'selam_sol') return ad;
  return POZ[ad] ? ad : 'kiyam';
}

const L = { torso: 0.55, up: 0.29, fore: 0.27, th: 0.44, sh: 0.44 };

export function insan({ govde = 0xf5f0e6, alt = 0x5b5148, ten = 0xd9a77e, bas = 0xffffff, basTipi = 'takke' } = {}) {
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
  const mG = M(govde), mA = M(alt), mT = M(ten), mB = M(bas);
  const cyl = (rt, rb, h, m, y) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 14), m); o.position.y = y; o.castShadow = true; return o; };
  const ball = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m);
  const root = new THREE.Group();
  const hips = new THREE.Group(); root.add(hips);
  const j = {};
  j.spine = new THREE.Group(); hips.add(j.spine);
  const pelvis = ball(0.16, mA); pelvis.scale.set(1.1, 0.7, 0.85); hips.add(pelvis);
  const torso = cyl(0.17, 0.165, L.torso, mG, L.torso / 2); torso.scale.z = 0.72; j.spine.add(torso);
  const chest = ball(0.17, mG); chest.scale.set(1.05, 0.55, 0.76); chest.position.y = L.torso - 0.04; j.spine.add(chest);
  // cüppe eteği (gövdeyle döner)
  const skirt = cyl(0.17, 0.2, 0.22, mG, -0.05); skirt.scale.z = 0.8; j.spine.add(skirt);
  j.neck = new THREE.Group(); j.neck.position.y = L.torso + 0.04; j.spine.add(j.neck);
  j.neck.add(cyl(0.05, 0.055, 0.1, mT, 0.03));
  const head = ball(0.105, mT); head.scale.set(0.92, 1.08, 1); head.position.y = 0.17; j.neck.add(head);
  if (basTipi === 'takke') { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.2), mB); cap.position.y = 0.2; cap.scale.set(1, 0.8, 1.06); j.neck.add(cap); }
  else if (basTipi === 'sarik') { const s = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.04, 10, 20), mB); s.rotation.x = Math.PI / 2; s.position.y = 0.235; j.neck.add(s); const top = ball(0.085, mB); top.scale.y = 0.6; top.position.y = 0.26; j.neck.add(top); }
  else if (basTipi === 'ortu') { const o = ball(0.125, mB); o.scale.set(1, 1.12, 1.05); o.position.set(0, 0.17, -0.012); j.neck.add(o); const fr = new THREE.Mesh(new THREE.CircleGeometry(0.072, 20), mT); fr.scale.y = 1.25; fr.position.set(0, 0.165, 0.118); j.neck.add(fr); const sh = cyl(0.12, 0.2, 0.16, mB, 0.02); j.neck.add(sh); }
  // gözler (sade)
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x2b211b });
  for (const x of [-0.035, 0.035]) { const e = ball(0.012, eyeM); e.position.set(x, 0.18, 0.096); j.neck.add(e); }
  const markers = {};
  const fh = new THREE.Object3D(); fh.position.set(0, 0.2, 0.1); j.neck.add(fh); markers.fh = fh;
  for (const s of ['l', 'r']) {
    const sx = s === 'l' ? 1 : -1;
    const sh = j[s + 'Sh'] = new THREE.Group(); sh.position.set(sx * 0.21, L.torso - 0.05, 0); j.spine.add(sh);
    sh.add(ball(0.055, mG)); sh.add(cyl(0.05, 0.045, L.up, mG, -L.up / 2));
    const el = j[s + 'El'] = new THREE.Group(); el.position.y = -L.up; sh.add(el);
    el.add(ball(0.045, mG)); el.add(cyl(0.044, 0.036, L.fore, mG, -L.fore / 2));
    const hand = ball(0.042, mT); hand.scale.set(0.8, 1.2, 0.55); hand.position.y = -L.fore - 0.04; el.add(hand); markers[s + 'Hand'] = hand;
    const th = j[s + 'Th'] = new THREE.Group(); th.position.set(sx * 0.095, -0.02, 0); hips.add(th);
    th.add(cyl(0.075, 0.06, L.th, mA, -L.th / 2));
    const kn = j[s + 'Kn'] = new THREE.Group(); kn.position.y = -L.th; th.add(kn);
    kn.add(ball(0.06, mA)); kn.add(cyl(0.058, 0.045, L.sh, mA, -L.sh / 2)); markers[s + 'Knee'] = kn;
    const an = j[s + 'An'] = new THREE.Group(); an.position.y = -L.sh; kn.add(an);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, 0.23), M(0x3b3129)); foot.position.set(0, -0.03, 0.06); an.add(foot);
    const toe = new THREE.Object3D(); toe.position.set(0, -0.06, 0.17); an.add(toe); markers[s + 'Toe'] = toe;
    const heel = new THREE.Object3D(); heel.position.set(0, -0.06, -0.05); an.add(heel); markers[s + 'Heel'] = heel;
  }
  for (const k of J) j[k].rotation.order = 'YXZ';
  const cur = structuredClone(POZ.kiyam);
  const tgt = { p: POZ.kiyam };
  const tmp = new THREE.Vector3();
  const api = {
    root, j, cur, hips,
    seq: null, seqI: 0, seqT: 0, hiz: 1, mezhep: 'hanefi', adim: '', yerOffset: 0,
    setPose(name) { tgt.p = POZ[name] || POZ.kiyam; api.seq = null; api.poseName = name; },
    play(seq, { mezhep = api.mezhep, adim = '', tekrar = 1, dongu = true } = {}) {
      api.mezhep = mezhep; api.adim = adim;
      const list = []; for (let i = 0; i < tekrar; i++) list.push(...seq);
      api.seq = list.map(([n, d]) => [pozCoz(n, mezhep, adim), d]); api.seqI = 0; api.seqT = 0; api.dongu = dongu;
      tgt.p = POZ[api.seq[0][0]]; api.poseName = api.seq[0][0];
    },
    update(dt) {
      if (api.seq) {
        api.seqT += dt;
        if (api.seqT > api.seq[api.seqI][1]) {
          api.seqT = 0; api.seqI++;
          if (api.seqI >= api.seq.length) { if (api.dongu) api.seqI = 0; else { api.seqI = api.seq.length - 1; api.seq = null; } }
          if (api.seq) { tgt.p = POZ[api.seq[api.seqI][0]]; api.poseName = api.seq[api.seqI][0]; }
        }
      }
      const k = 1 - Math.exp(-dt * 7 * api.hiz);
      for (const n of J) { const a = cur[n], b = tgt.p[n]; for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k; j[n].rotation.set(a[0], a[1], a[2]); }
      // yere oturt
      hips.position.y = 1;
      root.updateMatrixWorld(true);
      let minY = Infinity;
      const inv = root.matrixWorld.clone().invert();
      for (const m of Object.values(markers)) { tmp.setFromMatrixPosition(m.matrixWorld).applyMatrix4(inv); minY = Math.min(minY, tmp.y - (m === markers.lKnee || m === markers.rKnee ? 0.06 : 0)); }
      hips.position.y = 1 - minY + api.yerOffset;
    },
  };
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return api;
}
