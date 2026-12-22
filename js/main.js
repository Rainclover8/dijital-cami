// =====================================================================
//  DİJİTAL CAMİ · ana uygulama
// =====================================================================
import * as THREE from 'three';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';
import { MEZHEPLER, METIN, ABDEST, ABDEST_FARZ, ABDEST_BOZAN, GUSUL, TEYEMMUM, NAMAZ, REKAT, REKAT_NOT, KAYNAKLAR, UZAKTAN_NOT, CEMAAT_NOT, VAKIT_NAMAZI, namazPlani, metinSec } from './icerik.js';
import { SEHIRLER, kibleAcisi, kabeyeUzaklik, yonAdi, vakitler, yerelGun, VAKIT_ADLARI, saat } from './vakit.js';
import { insan, pozCoz } from './insan.js';
import { kur, HARIM, AVLU, SADIRVAN, IMAM_YERI, safYeri } from './cami.js';
import { Cemaat } from './ag.js';
import { adDenetle, misafirAdi, AD_MAX } from './ad.js';
import { htmlCiz, VRPanel, etiket } from './arayuz.js';
import { SOZLER, sesMetni, anahtar, adimMetinleri, adimParcalari } from './seslendirme.js';

await Promise.race([Promise.all([document.fonts.load('64px Amiri', 'بسم'), document.fonts.load('700 64px Amiri', 'Cami')]).catch(() => {}), new Promise(r => setTimeout(r, 3000))]);

const V3 = THREE.Vector3, $ = id => document.getElementById(id);
const sakla = (k, v) => { try { localStorage.setItem('cami-' + k, JSON.stringify(v)); } catch {} };
const oku = (k, d) => { let v; try { v = localStorage.getItem('cami-' + k); } catch {} if (v == null) return d; try { return JSON.parse(v); } catch { return typeof d === 'string' ? v : d; } };

// ---------- Sahne ----------
const sahneEl = $('sahne');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFoveation(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
sahneEl.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xd9d2c2, 60, 160);
const camera = new THREE.PerspectiveCamera(68, 1, 0.05, 400); camera.position.y = 1.6; camera.rotation.order = 'YXZ';
const rig = new THREE.Group(); rig.add(camera); scene.add(rig);
let yaw = 0, pitch = -0.05, gozY = 1.6;
const cami = kur(scene); cami.hazirla(renderer);
const xrMi = () => renderer.xr.isPresenting;
function boyutla() {
  if (xrMi()) return; const w = Math.max(1, sahneEl.clientWidth), h = Math.max(1, sahneEl.clientHeight);
  renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 78 : 64; camera.updateProjectionMatrix();
}
new ResizeObserver(boyutla).observe(sahneEl); boyutla();

// ---------- Ses ----------
let actx = null;
const audio = () => { if (!actx) try { actx = new AudioContext(); } catch {} if (actx?.state === 'suspended') actx.resume().catch(() => {}); return actx; };
function blip(f = 660, d = 0.07, v = 0.06) {
  if (!actx || actx.state !== 'running') return; const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
  o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(actx.destination); o.start(); o.stop(t + d);
}
let suG = null;
function suAkit(on) {
  const a = actx; if (!a) return;
  if (!suG) {
    const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(); s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.6; suG = a.createGain(); suG.gain.value = 0; s.connect(f).connect(suG).connect(a.destination); s.start();
  }
  suG.gain.setTargetAtTime(on && sesAcik ? 0.035 : 0, a.currentTime, 0.3);
}
// Önce hazır ses dosyası (ses/), yoksa cihazın Türkçe sesi
let sesAcik = String(oku('ses', '1')) !== '0', hazirSes = new Set(), okuma = 0, calan = null;
fetch('ses/manifest.json').then(r => r.ok ? r.json() : []).then(l => { hazirSes = new Set(l); }).catch(() => {});
const bellek = new Map();
const sesGetir = k => { if (!bellek.has(k)) { if (bellek.size > 40) bellek.delete(bellek.keys().next().value); bellek.set(k, fetch(`ses/${k}.m4a`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => actx.decodeAudioData(b)).catch(() => { bellek.delete(k); return null; })); } return bellek.get(k); };
const tts = t => new Promise(ok => {
  if (!('speechSynthesis' in window)) return ok(); const v = speechSynthesis.getVoices().filter(v => /^tr([-_]|$)/i.test(v.lang)); if (!v.length) return ok();
  const u = new SpeechSynthesisUtterance(sesMetni(t)); u.lang = 'tr-TR'; u.voice = v.find(x => /natural|premium|enhanced|google/i.test(x.name)) || v[0]; u.rate = 0.95; u.onend = u.onerror = ok; speechSynthesis.speak(u);
});
function sus() { okuma++; try { calan?.stop(); } catch {} calan = null; try { speechSynthesis?.cancel(); } catch {} }
async function soyle(parcalar) {
  sus(); if (!sesAcik || !audio()) return; const no = okuma; parcalar = [parcalar].flat().filter(Boolean); const ks = parcalar.map(anahtar);
  for (let i = 0; i < parcalar.length; i++) {
    const buf = hazirSes.has(ks[i]) ? await sesGetir(ks[i]) : null; if (no !== okuma) return;
    if (i + 1 < ks.length && hazirSes.has(ks[i + 1])) sesGetir(ks[i + 1]);
    if (buf) await new Promise(ok => { const s = actx.createBufferSource(); s.buffer = buf; s.connect(actx.destination); s.onended = ok; s.start(); calan = s; }); else await tts(parcalar[i]);
    if (no !== okuma) return; await new Promise(r => setTimeout(r, 260)); if (no !== okuma) return;
  }
}

// ---------- Ayarlar ----------
let mezhep = oku('mezhep', 'hanefi'); if (!MEZHEPLER.some(m => m.id === mezhep)) mezhep = 'hanefi';
const mz = () => MEZHEPLER.find(m => m.id === mezhep);
let konum = oku('konum', null) || SEHIRLER[0], konumMesaj = '', isik = oku('isik', 'oto');
const RENKLER = ['#2f5f9e', '#2f7a5f', '#a0612a', '#6c4a93', '#9a3b4a', '#2b7482', '#5d7030', '#8a6a2a'];
const kayitliAd = adDenetle(oku('ad', '')), ilkGelis = !kayitliAd.ok;
const ben = {
  id: Array.from(crypto.getRandomValues(new Uint8Array(10)), x => (x % 36).toString(36)).join(''),
  ad: kayitliAd.ok ? kayitliAd.ad : misafirAdi(), renk: RENKLER.includes(oku('renk', '')) ? oku('renk', '') : RENKLER[Math.random() * RENKLER.length | 0],
  gorunum: oku('gorunum', 'takke') === 'ortu' ? 'ortu' : 'takke', mezhep, katilis: 0, imam: false, imamSince: 0, x: 0, z: 0, ry: 0, safta: false, namaz: null,
};
const kadin = () => ben.gorunum === 'ortu';
const temizOda = s => String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşü]/g, c => 'cgiosu'['çğıöşü'.indexOf(c)]).replace(/[^a-z0-9-]/g, '').slice(0, 24);
let oda = temizOda(new URLSearchParams(location.search).get('oda')) || 'genel';
function adKaydet(a) { const d = adDenetle(a); if (!d.ok) return d.neden; ben.ad = d.ad; sakla('ad', d.ad); cemaat.gonder(); return ''; }
function mezhepSec(id) { mezhep = ben.mezhep = id; sakla('mezhep', id); metinI = 0; if (ders) { adimOynat(); okuAdim(); } aktifAnahtar = ''; goster(); }

// ---------- Rehber ----------
const rehber = insan({ govde: 0xf1ebdc, alt: 0x5d5348, bas: 0xffffff, basTipi: 'sarik', sakal: 0x4a3a2c, ayak: 0xd9a77e }); scene.add(rehber.root);
const rehberAd = etiket('Rehber', 0.62); rehberAd.position.y = 2.12; rehber.root.add(rehberAd);
const rehberHit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.8, 0.6), new THREE.MeshBasicMaterial({ visible: false })); rehberHit.position.y = 0.9; rehber.root.add(rehberHit);
function rehberYer(yer) {
  const r = rehber.root; r.visible = true;
  if (yer === 'abdest') { const t = cami.sadirvan.userData.tabure(1); r.position.copy(t.pos); r.rotation.y = t.yuz; }
  else if (yer === 'namaz') { r.position.set(-2.4, 0, -4.05); r.rotation.y = Math.PI; }
  else if (yer === 'imam') { r.position.copy(IMAM_YERI); r.rotation.y = Math.PI; }
  else { r.position.set(-1.5, 0, 22.3); r.rotation.y = 0.42; rehber.setPose('kiyam'); }
}

// ---------- Seçilebilir hedefler, panel ----------
const hedefler = [];
const hedefEkle = (o, d) => { Object.assign(o.userData, d); hedefler.push(o); return o; };
const hedefSil = o => { const i = hedefler.indexOf(o); if (i >= 0) hedefler.splice(i, 1); uzerinde.delete(o); };
let uzerinde = new Set();
hedefEkle(rehberHit, { tur: 'ui', onClick: () => okuAdim() }); cami.zeminler.forEach(z => hedefEkle(z, { tur: 'zemin' }));
const vr = new VRPanel({ hedefEkle, hedefSil, blip }); scene.add(vr.kok);
const htmlPanel = $('panel');
let sayfa = 'menu', geri = null, metinI = 0;
function goster(s = sayfa, konumla = false) {
  if (!SAYFA[s]) s = 'menu'; sayfa = s; const v = { ad: s, ...SAYFA[s]() };
  if (xrMi()) { vr.ciz(v); vr.kok.visible = true; if (konumla) paneliOnumeKoy(); } else htmlCiz(htmlPanel, v);
}
function paneliOnumeKoy(m = 1.7) {
  rig.updateMatrixWorld(true); const p = camera.getWorldPosition(new V3()), f = new V3(0, 0, -1).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
  vr.koy(p.clone().addScaledVector(f, m).setY(Math.max(1.15, p.y - 0.12)), p);
}

// ---------- Işınlanma ve engeller ----------
const yonYaw = (a, b) => Math.atan2(a.x - b.x, a.z - b.z);
function isinlan(pos, bak = null, egim = -0.08) {
  if (!xrMi()) { rig.position.set(pos.x, 0, pos.z); rig.rotation.y = 0; if (bak != null) { yaw = bak; pitch = egim; } }
  else {
    if (bak != null) rig.rotation.y = bak - new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ').y;
    const o = new V3(camera.position.x, 0, camera.position.z).applyAxisAngle(new V3(0, 1, 0), rig.rotation.y); rig.position.set(pos.x - o.x, 0, pos.z - o.z);
  }
  rig.updateMatrixWorld(true);
}
function serbest(x, z) {
  const ic = (x > HARIM.x0 + 0.3 && x < HARIM.x1 - 0.3 && z > HARIM.z0 + 0.3 && z < HARIM.z1 - 0.3) || (Math.abs(x) < 1.3 && z >= HARIM.z1 - 0.4 && z <= HARIM.z1 + 0.8) || (x > AVLU.x0 + 0.3 && x < AVLU.x1 - 0.3 && z > AVLU.z0 + 0.4 && z < AVLU.z1 - 0.3);
  return ic && !cami.engeller.some(e => e.r != null ? (x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + 0.15) ** 2 : x > e.x0 - 0.15 && x < e.x1 + 0.15 && z > e.z0 - 0.15 && z < e.z1 + 0.15);
}
const halka = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.27, 40), new THREE.MeshBasicMaterial({ color: 0x8fd3c1, transparent: true, opacity: 0.85, depthWrite: false })); halka.rotation.x = -Math.PI / 2; halka.visible = false; scene.add(halka);

// =====================================================================
//  SAYFALAR
// =====================================================================
const D = (t, f, o = {}) => ({ t, f, ...o }), git = s => () => goster(s, true);
const mezhepSatiri = () => MEZHEPLER.map(m => D(m.ad, () => mezhepSec(m.id), { on: m.id === mezhep }));
const sesDugme = () => D(sesAcik ? 'Ses açık' : 'Ses kapalı', () => { sesAcik = !sesAcik; sakla('ses', sesAcik ? '1' : '0'); if (!sesAcik) { sus(); suAkit(false); } goster(); });
const adBlok = () => ({ k: 'giris', id: 'ad', etiket: 'Adın (camide görünür)', deger: ben.ad, enCok: AD_MAX, oto: 'nickname', denetle: a => adDenetle(a).neden, kaydet: a => { adKaydet(a); } });
const gorunumSatiri = () => [D('Takkeli avatar', () => gorunumSec('takke'), { on: !kadin() }), D('Başörtülü avatar', () => gorunumSec('ortu'), { on: kadin() })];
function gorunumSec(g) { ben.gorunum = g; sakla('gorunum', g); aktifAnahtar = ''; cemaat.gonder(); goster(); }
const donus = () => D(ders ? 'Derse dön' : 'Ana menü', () => ders ? goster('ders', true) : anaMenu(), { tip: 'ana' });

const SAYFA = {
  hosgeldin: () => ({
    baslik: 'Dijital Cami\'ye hoş geldin', bloklar: [
      { k: 'p', t: 'Abdesti ve namazı adım adım öğren, kıbleyi bul, arkadaşlarınla birlikte namaz provası yap.' }, adBlok(),
      { k: 'p', kucuk: true, t: 'Hesap gerekmez. Adın yalnızca birlikte namaz odasındaki kişilere görünür; uygunsuz adlar kabul edilmez.' },
      { k: 'h', t: 'Mezhebin' }, { k: 'p', kucuk: true, t: 'Anlatım, dualar ve hareketler buna göre değişir. İstediğin zaman değiştirebilirsin.' },
    ], dugmeler: [mezhepSatiri(), gorunumSatiri(), [D('Camiye gir', () => { const i = $('giris-ad'); if (i && adKaydet(i.value)) { i.dispatchEvent(new Event('input')); i.focus(); return; } audio(); goster('menu', true); soyle(SOZLER.hosgeldin); }, { tip: 'ana' })]],
  }),
  menu: () => ({
    baslik: 'Esselâmü aleyküm', ust: ben.ad, bloklar: [
      ...sonrakiVakitBlok(),
      { k: 'p', t: 'Şadırvanda abdest almayı, mihrabın önünde namaz kılmayı rehberden adım adım öğren. Öğrendiğini baştan sona dene ya da arkadaşlarınla birlikte prova yap.' },
      { k: 'p', kucuk: true, yalnizHtml: true, t: matchMedia('(pointer: coarse)').matches ? 'Camiyi gezmek için sürükleyerek bak, soldaki çubukla yürü, zemine dokunup ışınlan.' : 'Camiyi gezmek için sürükleyerek bak, WASD ile yürü, zemine tıklayıp ışınlan. M: menü, R: tekrar oku.' },
      { k: 'p', kucuk: true, yalnizVR: true, t: 'Tetik: seç ya da ışınlan. Sol çubuk: yürü. Sağ çubuk: dön. B/Y: menü. A/X: sonraki adım.' },
    ], dugmeler: [[D('Abdest öğren', () => dersBasla('abdest'), { tip: 'ana' }), D('Namaz öğren', () => dersBasla('namaz'), { tip: 'ana' })], [D('Baştan sona kıl (prova)', git('prova')), D('Birlikte prova', git('cemaat'))], [D('Kıble', git('kible')), D('Vakitler', git('vakit')), D('Ayarlar', git('ayar')), D('Kaynaklar', git('kaynak'))]],
  }),
  ders: () => {
    const st = ders.adimlar[adimI], ms = adimMetinleri(st, mezhep), M = METIN[ms[metinI]], son = adimI === ders.adimlar.length - 1;
    return {
      ust: `${ders.tur === 'abdest' ? 'Abdest' : 'Namaz (sabahın farzı)'} · ${adimI + 1} / ${ders.adimlar.length}${st.farz ? ' · farz' : ''}`, baslik: st.baslik.replace(/^\d+\.\s*/, ''),
      bloklar: [{ k: 'ilerleme', i: adimI + 1, n: ders.adimlar.length }, { k: 'p', t: st.anlat }, ...(M ? [{ k: 'dua', m: M }] : []), ...(st.not ? [{ k: 'kutu', etiket: `${mz().ad} mezhebine göre`, renk: mz().renk, t: st.not[mezhep], on: true }] : [])],
      dugmeler: [ms.length > 1 ? ms.map((k, i) => D(METIN[k].ad.replace(/ \(.*| Sûresi.*/, '').replace('Allâhümme ', ''), () => { metinI = i; goster(); okuAdim(); }, { on: i === metinI })) : [], mezhepSatiri(),
        [D('Geri', () => adimGit(-1)), D('Tekrar oku', () => okuAdim()), D(son ? 'Bitir' : 'İleri', () => adimGit(1), { tip: 'ana' })], [ders.tur === 'abdest' ? D('Farzlar ve bozanlar', git('abdestBilgi')) : D('Vakitler ve rekâtlar', git('vakit')), sesDugme(), D('Ana menü', () => anaMenu())]],
    };
  },
  abdestBilgi: () => ({
    baslik: 'Abdest, gusül, teyemmüm', ust: `${mz().ad} mezhebine göre`, bloklar: [
      { k: 'kutu', etiket: 'Abdestin farzları', renk: mz().renk, t: ABDEST_FARZ[mezhep] }, { k: 'kutu', etiket: 'Abdesti bozanlar', renk: mz().renk, t: ABDEST_BOZAN.ortak + '\n' + ABDEST_BOZAN[mezhep] },
      { k: 'kutu', etiket: 'Gusül (boy abdesti)', renk: mz().renk, t: GUSUL.genel + '\n' + GUSUL[mezhep] }, { k: 'kutu', etiket: 'Teyemmüm', renk: mz().renk, t: TEYEMMUM.genel + '\n' + TEYEMMUM[mezhep] },
    ], dugmeler: [mezhepSatiri(), [donus()]],
  }),
  vakit: () => {
    const { v, gun, sonraki, dk } = vakitBilgi();
    return {
      baslik: 'Namaz vakitleri', ust: `${konum.ad} · ${hicri(gun)}`, bloklar: [sehirBlok(), { k: 'vakit', l: Object.keys(VAKIT_ADLARI).map(k => [VAKIT_ADLARI[k], saat(v[k], konum.tz), k === sonraki]) },
        ...(sonraki ? [{ k: 'p', t: `${VAKIT_ADLARI[sonraki]} vaktine ${sureYaz(dk)}.` }] : []), { k: 'p', kucuk: true, t: 'Diyanet yöntemiyle hesaplanır, 1-2 dakika fark olabilir. Oruç ve namaz için resmî takvimi esas al.' + (mezhep === 'hanefi' ? ` İkindi asr-ı evvele göredir; Ebû Hanîfe'nin asr-ı sânî görüşünde ${saat(vakitler(konum.lat, konum.lng, gun, 2).ikindi, konum.tz)}.` : '') },
        { k: 'h', t: 'Rekâtlar' }, { k: 'tablo', l: REKAT }, { k: 'kutu', etiket: mz().ad, renk: mz().renk, t: REKAT_NOT[mezhep] }],
      dugmeler: [[D('Konumumu kullan', konumIste), D('Önceki şehir', () => sehirKaydir(-1), { yalnizVR: true }), D('Sonraki şehir', () => sehirKaydir(1), { yalnizVR: true }), D('Kıble', git('kible'))], [donus()]],
    };
  },
  kible: () => {
    const a = kibleAcisi(konum.lat, konum.lng);
    return {
      baslik: 'Kıble yönü', ust: konum.ad, bloklar: [sehirBlok(), { k: 'pusula', aci: a, ad: `Kıble ${a.toFixed(0)} derece` }, { k: 'p', t: `Kıble, kuzeyden saat yönünde ${a.toFixed(1)}° (${yonAdi(a).toLocaleLowerCase('tr')}). Kâbe ${Math.round(kabeyeUzaklik(konum.lat, konum.lng)).toLocaleString('tr-TR')} km uzakta.` },
        { k: 'p', kucuk: true, t: 'Telefonunun pusulasıyla kuzeyi bul, sonra bu açı kadar sağa dön. Metal eşyalar pusulayı şaşırtabilir; en güveniliri yakındaki bir caminin yönüdür.' }, { k: 'p', kucuk: true, t: konumMesaj || 'Hesap cihazında yapılır, konumun hiçbir yere gönderilmez.' }],
      dugmeler: [[D('Konumumu kullan', konumIste), D('Önceki şehir', () => sehirKaydir(-1), { yalnizVR: true }), D('Sonraki şehir', () => sehirKaydir(1), { yalnizVR: true }), D('Avludaki pusula', () => { isinlan(new V3(0.4, 0, 11.4), 0, -0.5); if (xrMi()) vr.koy(new V3(2.4, 1.4, 10.2), new V3(0.4, 1.4, 11.4)); })], [D('Vakitler', git('vakit')), donus()]],
    };
  },
  ayar: () => ({
    baslik: 'Ayarlar', bloklar: [adBlok(), { k: 'p', kucuk: true, yalnizVR: true, t: `Mezhep: ${mz().ad} · Görünüm: ${kadin() ? 'başörtülü' : 'takkeli'} · Şehir: ${konum.ad}` }, { ...sehirBlok(), yalnizHtml: true }, { k: 'p', kucuk: true, t: 'Caminin ışığı "Otomatik"te seçtiğin şehrin namaz vakitlerine göre değişir.' }],
    dugmeler: [mezhepSatiri(), gorunumSatiri(), [['oto', 'Otomatik'], ['gunduz', 'Gündüz'], ['aksam', 'Akşam'], ['gece', 'Gece']].map(([k, t]) => D(t, () => { isik = k; sakla('isik', k); isikGuncelle(); goster(); }, { on: isik === k })),
      [D('Adını yaz', () => yaz('ad'), { yalnizVR: true }), D('Avatar rengi', () => { ben.renk = RENKLER[(RENKLER.indexOf(ben.renk) + 1) % RENKLER.length]; sakla('renk', ben.renk); cemaat.gonder(); goster(); }, { yalnizVR: true }), sesDugme(), D('Ana menü', () => anaMenu(), { tip: 'ana' })]],
  }),
  kaynak: () => ({ baslik: 'Kaynaklar ve notlar', bloklar: [...KAYNAKLAR.map(t => ({ k: 'p', t })), { k: 'kutu', uyari: true, etiket: 'Birlikte prova hakkında', t: UZAKTAN_NOT }, { k: 'p', kucuk: true, t: 'Rehberin hareketleri yaklaşık bir gösterimdir. Birlikte prova odasında yalnızca adın, avatarın, mezhep seçimin ve camideki yerin paylaşılır; kayıt tutulmaz.' }], dugmeler: [[D('Ana menü', () => anaMenu(), { tip: 'ana' })]] }),
  prova: () => {
    const a = aktifNamaz(); if (a?.solo) return namazSayfasi(a, [[D('Geri', () => provaAdim(-1)), D(prova.oto ? 'Duraklat' : 'Sürdür', () => { prova.oto = !prova.oto; prova.bas = Date.now(); goster(); }), D('İleri', () => provaAdim(1), { tip: 'ana' })], [sesDugme(), D('Bitir', () => provaBitir(false), { tip: 'tehlike' })]]);
    return { baslik: 'Baştan sona kıl', bloklar: [{ k: 'p', t: 'Bir vakit seç. Rehber imam olur, sen arkasında saftasın. Hareketler kendiliğinden ilerler; istediğin yerde duraklatabilirsin.' }, { k: 'p', kucuk: true, t: 'Bu bir öğrenme provasıdır, vakit namazının yerine geçmez.' }], dugmeler: [...vakitSatirlari(provaBasla), [D('Ana menü', () => anaMenu())]] };
  },
  cemaat: () => {
    const imam = cemaat.imam(), benim = imam?.id === ben.id, a = aktifNamaz();
    if (!cemaat.istek) return {
      baslik: 'Birlikte namaz provası', bloklar: [{ k: 'p', t: 'Arkadaşlarınla aynı camide buluş. Biri imam olur, diğerleri safa geçer; herkes imamla birlikte hareket eder.' }, { k: 'kutu', uyari: true, etiket: 'Önemli', t: UZAKTAN_NOT }, adBlok(),
        { k: 'giris', id: 'oda', etiket: 'Oda adı', deger: oda, enCok: 24, denetle: o => temizOda(o).length < 2 ? 'En az iki harf ya da rakam yaz.' : adDenetle(temizOda(o).replace(/-/g, ' ').slice(0, 20)).neden?.startsWith('Bu ad') ? 'Bu oda adı uygun değil.' : '', kaydet: o => { odaSec(temizOda(o)); } }, { k: 'p', kucuk: true, t: '"genel" odası herkese açıktır. Arkadaşlarınla buluşmak için özel oda aç ve linki paylaş.' }],
      dugmeler: [[D('Adını yaz', () => yaz('ad'), { yalnizVR: true }), D('Oda adını yaz', () => yaz('oda'), { yalnizVR: true }), D('Özel oda aç', () => { odaSec('oda-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('')); katil(); })], [D('Ana menü', () => anaMenu()), D('Odaya katıl', katil, { tip: 'ana' })]],
    };
    const ayril = D('Ayrıl', () => { cemaat.ayril(); Object.assign(ben, { imam: false, namaz: null, safta: false }); goster(); }, { tip: 'tehlike' });
    if (a && !a.solo) return namazSayfasi(a, benim ? [[D('Geri', () => imamAdim(-1)), D(ben.namaz.oto ? 'Duraklat' : 'Sürdür', () => { ben.namaz = { ...ben.namaz, oto: !ben.namaz.oto, bas: Math.round(cemaat.simdi()) }; cemaat.gonder(); goster(); }), D('İleri', () => imamAdim(1), { tip: 'ana' })], [sesDugme(), D('Namazı bitir', () => { ben.namaz = null; cemaat.gonder(); goster(); }, { tip: 'tehlike' })]] : [[ben.safta ? null : D('Safa geç', safaGec, { tip: 'ana' }), sesDugme(), ayril].filter(Boolean)]);
    const saflar = cemaat.saflar(), kisi = cemaat.hepsi();
    return {
      ust: `${cemaat.durum} · oda: ${oda}`, baslik: kisi.length === 1 ? 'Odada yalnızsın' : `Odada ${kisi.length} kişi var`, bloklar: [
        { k: 'kutu', t: kisi.slice(0, 14).map(k => `${k.ad}${k.benim ? ' (sen)' : ''}: ${k.id === imam?.id ? 'imam' : saflar.has(k.id) ? `${saflar.get(k.id).saf >= 8 ? 'kadınlar, ' + (saflar.get(k.id).saf - 7) : saflar.get(k.id).saf + 1}. saf` : 'geziyor'}`).join('\n') + (kisi.length > 14 ? `\nve ${kisi.length - 14} kişi daha` : '') },
        { k: 'p', t: benim ? 'İmam sensin. Herkes safa geçince bir vakit seçip provayı başlat.' : imam ? `İmam: ${imam.ad}. Safa geç ve provayı başlatmasını bekle.` : 'Henüz imam yok. İstersen imam olabilirsin.' }, ...(mesaj ? [{ k: 'p', kucuk: true, t: mesaj }] : []), { k: 'p', kucuk: true, t: 'Bu bir provadır, vakit namazının yerine geçmez.' }],
      dugmeler: [...(benim ? vakitSatirlari(v => { ben.namaz = { v, adim: 0, bas: Math.round(cemaat.simdi()), oto: true }; cemaat.gonder(); goster(); }) : []), [benim ? D('İmamlığı bırak', () => { ben.imam = false; ben.namaz = null; cemaat.gonder(); goster(); }) : D(ben.safta ? 'Saftasın' : 'Safa geç', safaGec, { tip: ben.safta ? '' : 'ana', on: ben.safta }), imam ? null : D('İmam ol', () => { ben.imam = true; ben.imamSince = Math.round(cemaat.simdi()); safaGec(); })].filter(Boolean), [D('Davet linki', davet, { yalnizHtml: true }), D('Menü', () => goster('menu', true)), ayril]],
    };
  },
  yaz: () => {
    const hata = yazi.hedef === 'ad' ? adDenetle(yazi.t).neden : temizOda(yazi.t).length < 2 ? 'En az iki harf yaz.' : '', buyuk = yazi.hedef === 'ad' && (!yazi.t || yazi.t.endsWith(' '));
    const tus = c => D(buyuk ? c.toLocaleUpperCase('tr') : c, () => { if (yazi.t.length < (yazi.hedef === 'ad' ? AD_MAX : 24)) yazi.t += buyuk ? c.toLocaleUpperCase('tr') : c; goster(); }, { w: 0.108 });
    return { baslik: yazi.hedef === 'ad' ? 'Adını yaz' : 'Oda adını yaz', bloklar: [{ k: 'giris', etiket: yazi.hedef === 'ad' ? 'Camide böyle görüneceksin' : 'Arkadaşlarınla aynı oda adını yazın', deger: (yazi.t || '') + '|' }, { k: 'p', kucuk: true, t: yazi.t ? hata || 'Uygun.' : 'Tetikle harflere dokun.' }],
      dugmeler: [...['1234567890-', 'qwertyuıopğü', 'asdfghjklşi', 'zxcvbnmöç.'].map(r => [...r].map(tus)), [D('Vazgeç', () => goster(yazi.don)), D('Sil', () => { yazi.t = yazi.t.slice(0, -1); goster(); }), D('Boşluk', () => { yazi.t += ' '; goster(); }), D('Tamam', () => { if (hata) return blip(180, 0.15); if (yazi.hedef === 'ad') adKaydet(yazi.t); else odaSec(temizOda(yazi.t)); goster(yazi.don); }, { tip: 'ana' })]] };
  },
};
let yazi = { hedef: 'ad', t: '', don: 'ayar' }, mesaj = '';
function yaz(hedef) { yazi = { hedef, t: hedef === 'ad' ? (ben.ad.startsWith('Misafir-') ? '' : ben.ad) : (oda === 'genel' ? '' : oda), don: sayfa }; goster('yaz'); }
const vakitSatirlari = f => { const l = Object.entries(VAKIT_NAMAZI).map(([k, [ad, r]]) => D(`${ad} (${r})`, () => f(k))); return [l.slice(0, 3), l.slice(3)]; };
const sehirBlok = () => ({ k: 'secim', id: 'sehir', etiket: 'Şehir', deger: konum.ad, l: [...(SEHIRLER.some(s => s.ad === konum.ad) ? [] : [konum.ad]), ...SEHIRLER.map(s => s.ad)], kaydet: ad => { const s = SEHIRLER.find(x => x.ad === ad); if (s) { konum = s; konumMesaj = ''; konumUygula(); goster(); } } });
const sureYaz = dk => dk >= 60 ? `${dk / 60 | 0} saat ${dk % 60} dakika kaldı` : `${dk} dakika kaldı`;
const hicri = g => { try { return new Intl.DateTimeFormat('tr-TR-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(g.y, g.m - 1, g.d))); } catch { return ''; } };
function vakitBilgi() {
  const gun = yerelGun(konum.tz), v = vakitler(konum.lat, konum.lng, gun), now = new Date(); let sonraki = Object.keys(v).find(k => v[k] > now && v[k]), h = v[sonraki];
  if (!sonraki) { const y = new Date(Date.UTC(gun.y, gun.m - 1, gun.d + 1)); h = vakitler(konum.lat, konum.lng, { y: y.getUTCFullYear(), m: y.getUTCMonth() + 1, d: y.getUTCDate() }).imsak; sonraki = h ? 'imsak' : null; }
  return { gun, v, sonraki, dk: h ? Math.max(0, Math.ceil((h - now) / 6e4)) : 0 };
}
function sonrakiVakitBlok() { const { v, sonraki, dk } = vakitBilgi(); return sonraki ? [{ k: 'kutu', etiket: `${konum.ad} · sıradaki vakit`, t: `${VAKIT_ADLARI[sonraki]} ${sonraki === 'imsak' && !(v.imsak > new Date()) ? '' : saat(v[sonraki], konum.tz) + ', '}${sureYaz(dk)}` }] : []; }
function isikGuncelle() {
  let e = isik; if (e === 'oto') { const { v } = vakitBilgi(), n = Date.now(), d = 6e4; e = !v.gunes || !v.aksam ? 'gunduz' : n > +v.gunes + 25 * d && n < +v.aksam - 40 * d ? 'gunduz' : (v.imsak && n > +v.imsak + 20 * d && n <= +v.gunes + 25 * d) || (n >= +v.aksam - 40 * d && n < +(v.yatsi || +v.aksam + 80 * d) - 20 * d) ? 'aksam' : 'gece'; }
  cami.ortam(e);
}
function konumUygula() { sakla('konum', konum); cami.pusula.userData.ciz(kibleAcisi(konum.lat, konum.lng), konum.ad); isikGuncelle(); }
function sehirKaydir(d) { const i = SEHIRLER.findIndex(s => s.ad === konum.ad); konum = SEHIRLER[(i + d + SEHIRLER.length) % SEHIRLER.length] || SEHIRLER[0]; konumMesaj = ''; konumUygula(); goster(); }
function konumIste() {
  if (!navigator.geolocation) { konumMesaj = 'Bu tarayıcı konum vermiyor. Listeden şehrini seç.'; return goster('kible'); }
  konumMesaj = 'Konum izni bekleniyor…'; goster('kible');
  navigator.geolocation.getCurrentPosition(p => { konum = { ad: 'Konumun', lat: +p.coords.latitude.toFixed(2), lng: +p.coords.longitude.toFixed(2), tz: Intl.DateTimeFormat().resolvedOptions().timeZone }; konumMesaj = 'Konumun kullanılıyor; hesap cihazında yapıldı.'; konumUygula(); goster(); },
    e => { konumMesaj = (e.code === 1 ? 'Konum izni verilmedi. ' : 'Konum alınamadı. ') + (xrMi() ? 'VR\'dan çıkıp tekrar dene ya da şehrini seç.' : 'Listeden şehrini seç.'); goster(); }, { timeout: 12000, maximumAge: 6e5 });
}

// ---------- Dersler ----------
let ders = null, adimI = 0;
function anaMenu() { sus(); ders = null; prova = null; aktifAnahtar = ''; cami.sadirvan.userData.akit(-1); suAkit(false); goster('menu', true); }
function dersBasla(tur) {
  audio(); prova = null; ders = { tur, adimlar: tur === 'abdest' ? ABDEST : NAMAZ }; adimI = metinI = 0; rehberYer(tur); rehber.setPose(tur === 'abdest' ? 'otur' : 'kiyam', true); ben.safta = false;
  const e = rehber.root.position, a = 0.5 / 8 * Math.PI * 2, izle = tur === 'abdest' ? new V3(Math.sin(a) * 2.95, 0, Math.cos(a) * 2.95).add(SADIRVAN) : new V3(-0.2, 0, -3.3), y = yonYaw(izle, e);
  isinlan(izle, xrMi() ? y - 0.4 : y, tur === 'abdest' ? -0.22 : -0.2);
  if (xrMi()) { const r = new V3(-Math.sin(y - 0.8), 0, -Math.cos(y - 0.8)); vr.koy(izle.clone().addScaledVector(r, 1.9).setY(1.45), izle.clone().setY(1.45)); }
  cami.sadirvan.userData.akit(tur === 'abdest' ? 1 : -1); adimOynat(); goster('ders'); okuAdim();
}
function adimOynat() {
  const st = ders.adimlar[adimI]; rehber.play(st.poz, { mezhep, adim: st.adim || '', tekrar: st.tekrar || 1 });
  suAkit(ders.tur === 'abdest' && st.poz.some(p => /^(el_|agiz|burun|yuz|kol|ayak)/.test(p[0])));
}
function adimGit(d) {
  const son = d > 0 && adimI === ders.adimlar.length - 1;
  if (son) { if (ders.tur === 'abdest') { dersBasla('namaz'); return; } anaMenu(); soyle(SOZLER.namazBitti); return; }
  adimI = Math.max(0, adimI + d); metinI = 0; adimOynat(); goster('ders'); okuAdim();
}
function okuAdim() {
  if (aktifNamaz()) return; if (!ders) return soyle(SOZLER.hosgeldin);
  const st = ders.adimlar[adimI]; soyle(adimParcalari(st, mezhep, adimMetinleri(st, mezhep)[metinI]));
}

// =====================================================================
//  NAMAZ AKIŞI: tek başına prova (rehber imam) ve birlikte prova
// =====================================================================
const planlar = {}, plan = v => planlar[v] ??= namazPlani(v);
let prova = null, aktifAnahtar = '', davetT = 0;
const cemaat = new Cemaat({
  onDegisim: () => { cemaatKirli = true; }, onDurum: () => { cemaatKirli = true; },
  onAd: m => { ben.ad = m.ad; mesaj = m.neden ? `Adın değiştirildi: ${m.neden}` : ''; cemaatKirli = true; },
});
let cemaatKirli = false; cemaat.ben = ben;
function aktifNamaz() {
  const n = prova || (cemaat.istek ? cemaat.imam()?.namaz : null); if (!n) return null; const p = plan(n.v), i = Math.min(n.adim, p.adimlar.length - 1);
  return { n, p, i, st: p.adimlar[i], solo: !!prova, simdi: prova ? Date.now() : cemaat.simdi() };
}
function namazSayfasi({ p, i, st, solo }, dugmeler) {
  const ms = (st.metin || []).map(k => metinSec(k, mezhep)).filter(Boolean), not = CEMAAT_NOT[st.adim]?.[mezhep], sonraki = p.adimlar[i + 1];
  // imamın arkasındaki Hanefî yalnızca açılış duasını okur
  const gor = st.adim === 'kiraat' && mezhep === 'hanefi' && !ben.imam ? ms.filter(k => k === 'subhaneke') : ms;
  return { ust: `${p.ad} · ${st.rekat}. rekât / ${p.rekat}${solo ? '' : ' · imam ' + (cemaat.imam()?.ad || '')}`, baslik: st.baslik, bloklar: [{ k: 'ilerleme', i: i + 1, n: p.adimlar.length }, { k: 'p', t: st.bilgi }, ...(not ? [{ k: 'kutu', etiket: mz().ad, renk: mz().renk, t: not }] : []), ...gor.map(k => ({ k: 'dua', m: METIN[k] })), { k: 'p', kucuk: true, t: sonraki ? `Sırada: ${sonraki.baslik}` : 'Son hareket' }, { k: 'p', kucuk: true, t: 'Prova: vakit namazının yerine geçmez.' }], dugmeler };
}
function provaBasla(v) {
  audio(); ders = null; if (cemaat.istek) cemaat.ayril(); Object.assign(ben, { imam: false, namaz: null }); cami.sadirvan.userData.akit(-1); suAkit(false); prova = { v, adim: 0, bas: Date.now(), oto: true }; rehberYer('imam');
  const y = safYeri(0, 0); ben.safta = true; isinlan(y, 0, -0.16); if (xrMi()) vr.koy(new V3(y.x + 1.5, 1.4, y.z - 1.3), new V3(y.x, 1.4, y.z)); aktifAnahtar = ''; goster('prova');
}
function provaAdim(d) { const n = plan(prova.v).adimlar.length; if (prova.adim + d >= n) return provaBitir(true); prova = { ...prova, adim: Math.max(0, prova.adim + d), bas: Date.now() }; }
function provaBitir(tamam) { prova = null; ben.safta = false; aktifAnahtar = ''; rehber.setPose('kiyam'); sus(); goster('prova'); if (tamam) soyle(SOZLER.provaBitti); }
function katil() { audio(); ders = null; prova = null; mesaj = ''; cami.sadirvan.userData.akit(-1); suAkit(false); ben.katilis = Date.now(); cemaat.baglan(oda); goster('cemaat'); if (rig.position.z > HARIM.z1) isinlan(new V3((Math.random() - 0.5) * 5, 0, 4 + Math.random() * 2), 0); }
function odaSec(o) { oda = o || 'genel'; const u = new URL(location.href); if (oda === 'genel') u.searchParams.delete('oda'); else u.searchParams.set('oda', oda); history.replaceState(null, '', u); }
async function davet() { const url = location.origin + location.pathname + '?oda=' + oda; try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: 'Dijital Cami', url }); return; } await navigator.clipboard.writeText(url); mesaj = 'Davet linki kopyalandı: ' + url; } catch { mesaj = 'Davet linki: ' + url; } goster(); }
function safaGec() {
  ben.safta = true; cemaat.gonder(); const y = cemaat.imam()?.id === ben.id ? IMAM_YERI : (s => s && safYeri(s.saf, s.sira))(cemaat.saflar().get(ben.id));
  if (y) { isinlan(y, 0, -0.16); if (xrMi()) vr.koy(new V3(y.x + 1.5, 1.4, y.z - 1.3), new V3(y.x, 1.4, y.z)); } goster('cemaat');
}
function imamAdim(d) { const n = ben.namaz; if (!n) return; const a = n.adim + d; ben.namaz = a >= plan(n.v).adimlar.length ? null : { ...n, adim: Math.max(0, a), bas: Math.round(cemaat.simdi()) }; if (!ben.namaz) soyle(SOZLER.provaBitti); cemaat.gonder(); }

const avatarlar = new Map();
function avatarGuncelle(dt) {
  const l = cemaat.istek ? [...cemaat.kisiler.values()] : [], var_ = new Set(l.map(k => k.id));
  for (const [id, a] of avatarlar) if (!var_.has(id)) { a.ad.sil(); a.ins.sil(); avatarlar.delete(id); }
  if (!l.length) return; const imam = cemaat.imam(), saflar = cemaat.saflar(), a0 = prova ? null : aktifNamaz();
  for (const k of l) {
    let a = avatarlar.get(k.id); const g = k.gorunum + k.renk; if (a && a.g !== g) { a.ad.sil(); a.ins.sil(); a = null; }
    const s = saflar.get(k.id), hedef = k.safta && k.id === imam?.id ? IMAM_YERI : k.safta && s ? safYeri(s.saf, s.sira) : new V3(k.x, 0, k.z), ry = k.safta ? Math.PI : k.ry;
    if (!a) {
      const c = new THREE.Color(k.renk), no = [...k.id].reduce((t, x) => t + x.charCodeAt(0), 0), ortu = k.gorunum === 'ortu';
      const ins = insan({ govde: ortu ? c.getHex() : c.clone().lerp(new THREE.Color(0xf1ebdc), 0.35).getHex(), alt: 0x4a443d, ten: [0xe3b48c, 0xd29c72, 0xb98058, 0x93613f][no % 4], bas: ortu ? c.clone().lerp(new THREE.Color(0xfff4e4), 0.62).getHex() : 0xf7f3ea, basTipi: k.gorunum, sakal: !ortu && no % 3 ? [0x2b211a, 0x4a3a2c, 0x8d8780][no % 3] : null });
      const ad = etiket(k.ad, 0.62); ad.position.y = 2.08; ins.root.add(ad); ins.root.position.copy(hedef); ins.root.rotation.y = ry; scene.add(ins.root); avatarlar.set(k.id, a = { ins, ad, g, anahtar: '' });
    }
    a.ad.yaz(k.id === imam?.id ? `${k.ad} · imam` : k.ad, k.id === imam?.id); const p = a.ins.root.position, uz = p.distanceTo(hedef); if (uz > 6) p.copy(hedef); else p.lerp(hedef, 1 - Math.exp(-dt * 5));
    const f = ry - a.ins.root.rotation.y; a.ins.root.rotation.y += Math.atan2(Math.sin(f), Math.cos(f)) * (1 - Math.exp(-dt * 6));
    const an = a0 && k.safta ? `${a0.n.v}${a0.i}${k.mezhep}` : '-'; if (an !== a.anahtar) { a.anahtar = an; if (an === '-') a.ins.setPose('kiyam'); else a.ins.play(a0.st.poz, { mezhep: k.mezhep, adim: poseAdim(a0), dongu: false }); }
    a.ins.update(dt);
  }
}
// Hanbelî: teverrük yalnızca iki oturuşlu namazın son oturuşunda
const poseAdim = a => (a.st.adim === 'oturus' || a.st.adim === 'selam') && a.p.rekat > 2 ? 'oturus4' : a.st.adim;
function namazTakip(dt) {
  let a = aktifNamaz();
  if (a && a.n.oto && (a.solo || cemaat.imam()?.id === ben.id) && a.simdi - a.n.bas > a.st.sure * 1000) { a.solo ? provaAdim(1) : imamAdim(1); a = aktifNamaz(); }
  const an = a ? `${a.solo}${a.n.v}${a.i}` : '';
  if (an !== aktifAnahtar) {
    const vardi = aktifAnahtar; aktifAnahtar = an;
    if (a) { if (a.st.soz) soyle(a.st.soz); if (a.solo) rehber.play(a.st.poz, { mezhep, adim: poseAdim(a), dongu: false }); if (!ders && (a.solo || sayfa !== 'yaz')) goster(a.solo ? 'prova' : 'cemaat'); }
    else if (vardi && sayfa === 'cemaat') goster();
  } else if (cemaatKirli && sayfa === 'cemaat' && document.activeElement?.tagName !== 'INPUT') { if (!a) goster(); }
  cemaatKirli = false;
  // bilgisayarda göz yüksekliği hareketi izler (VR'da gerçek bedenin)
  let h = 1.6; if (a && ben.safta && !xrMi()) { const p = pozCoz(a.st.poz.at(-1)[0], mezhep, poseAdim(a), kadin()); h = /^secde/.test(p) ? 0.32 : p === 'ruku' ? 1.0 : /^(ift|tev|selam)/.test(p) ? 0.85 : 1.6; }
  gozY += (h - gozY) * (1 - Math.exp(-dt * 3.2));
}

// =====================================================================
//  GİRİŞ
// =====================================================================
const isinci = new THREE.Raycaster(); isinci.far = 40;
const gorunur = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
const sec = r => { isinci.ray.copy(r); return isinci.intersectObjects(hedefler.filter(gorunur), false)[0]; };
function yurudu() { if (ben.safta && !prova && !ben.imam) { ben.safta = false; cemaatKirli = true; } }
function tikla(h) {
  if (!h) return; const u = h.object.userData; if (u.tur === 'ui') u.onClick?.();
  else if (u.tur === 'zemin') { if (serbest(h.point.x, h.point.z)) { isinlan(h.point); blip(420, 0.12, 0.04); yurudu(); } else blip(180, 0.1, 0.04); }
}
const fab = new XRControllerModelFactory(), tm = new THREE.Matrix4();
const kumandalar = [0, 1].map(i => {
  const c = renderer.xr.getController(i), l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(), new V3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0xf0d59a, transparent: true, opacity: 0.8 })); l.scale.z = 4; c.add(l); c.userData.cizgi = l;
  c.addEventListener('connected', e => { c.userData.input = e.data; }); c.addEventListener('disconnected', () => { c.userData.input = null; });
  c.addEventListener('selectstart', () => { audio(); tikla(sec(isinOf(c))); c.userData.input?.gamepad?.hapticActuators?.[0]?.pulse?.(0.25, 25); });
  const g = renderer.xr.getControllerGrip(i); g.add(fab.createControllerModel(g)); rig.add(c, g); return c;
});
function isinOf(c) { tm.identity().extractRotation(c.matrixWorld); return new THREE.Ray(new V3().setFromMatrixPosition(c.matrixWorld), new V3(0, 0, -1).applyMatrix4(tm)); }

const vrBtn = $('vrBtn');
navigator.xr?.isSessionSupported('immersive-vr').then(v => { vrBtn.hidden = !v; }).catch(() => {});
vrBtn.addEventListener('click', async () => {
  audio(); const i = $('giris-ad'); if (i) adKaydet(i.value);
  try { const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor'] }); await renderer.xr.setSession(s); } catch (e) { ipucu('VR başlatılamadı: ' + e.message); }
});
renderer.xr.addEventListener('sessionstart', () => { rig.rotation.y = yaw; if (sayfa === 'hosgeldin') sayfa = 'menu'; setTimeout(() => goster(sayfa, true), 400); });
renderer.xr.addEventListener('sessionend', () => { camera.position.set(0, gozY, 0); yaw = rig.rotation.y; rig.rotation.y = 0; vr.kok.visible = false; boyutla(); if (sayfa === 'yaz') sayfa = yazi.don; goster(); });

const el = renderer.domElement, fare = new THREE.Vector2(), isaret = new Map(); let fareVar = false, fareKirli = false, hareket = 0;
const fareAyarla = e => { const r = el.getBoundingClientRect(); fare.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); fareKirli = true; };
const fareIsini = () => { isinci.setFromCamera(fare, camera); return isinci.ray.clone(); };
el.addEventListener('pointerdown', e => { audio(); if (document.activeElement?.blur) document.activeElement.blur(); el.setPointerCapture(e.pointerId); isaret.set(e.pointerId, [e.clientX, e.clientY]); hareket = 0; fareAyarla(e); });
el.addEventListener('pointermove', e => {
  fareAyarla(e); fareVar = e.pointerType === 'mouse'; const p = isaret.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; hareket += Math.abs(dx) + Math.abs(dy);
  if (hareket > 6) { const k = e.pointerType === 'mouse' ? 0.0038 : 0.0052; yaw += dx * k; pitch = THREE.MathUtils.clamp(pitch + dy * k, -1.4, 1.3); }
});
el.addEventListener('pointerup', e => { if (isaret.delete(e.pointerId) && hareket <= 6) { fareAyarla(e); tikla(sec(fareIsini())); } });
el.addEventListener('pointercancel', e => isaret.delete(e.pointerId)); el.addEventListener('pointerleave', () => { fareVar = false; });
const cubuk = $('cubuk'), kol = cubuk.firstElementChild; let cx = 0, cy = 0, cId = null;
const cubukAyar = e => { const r = cubuk.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const m = Math.max(1, Math.hypot(x, y)); cx = x / m; cy = y / m; kol.style.transform = `translate(${cx * R * 0.6}px,${cy * R * 0.6}px)`; };
cubuk.addEventListener('pointerdown', e => { audio(); cId = e.pointerId; cubuk.setPointerCapture(cId); cubukAyar(e); }); cubuk.addEventListener('pointermove', e => { if (e.pointerId === cId) cubukAyar(e); });
for (const t of ['pointerup', 'pointercancel']) cubuk.addEventListener(t, () => { cId = null; cx = cy = 0; kol.style.transform = ''; });
const tus = {};
addEventListener('keydown', e => {
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; tus[e.code] = true;
  if (e.code === 'KeyM') { panelGizle(false); goster('menu'); } if (e.code === 'KeyR') okuAdim();
  if (ders && sayfa === 'ders') { if (e.code === 'ArrowRight' || e.code === 'PageDown') adimGit(1); if (e.code === 'ArrowLeft' || e.code === 'PageUp') adimGit(-1); }
});
addEventListener('keyup', e => { tus[e.code] = false; }); addEventListener('blur', () => { for (const k in tus) tus[k] = false; });
function panelGizle(g) { document.body.classList.toggle('gizli', g); $('kucultBtn').textContent = g ? 'Paneli aç' : 'Gizle'; $('kucultBtn').setAttribute('aria-expanded', String(!g)); }
$('kucultBtn').addEventListener('click', () => panelGizle(!document.body.classList.contains('gizli')));
$('menuBtn').addEventListener('click', () => { panelGizle(false); goster('menu'); });
let ipucuT = 0; function ipucu(t, sn = 6) { $('ipucu').textContent = t; $('ipucu').style.opacity = 1; clearTimeout(ipucuT); ipucuT = setTimeout(() => { $('ipucu').style.opacity = 0; }, sn * 1000); }

// =====================================================================
//  BAŞLANGIÇ VE DÖNGÜ
// =====================================================================
konumUygula(); setInterval(() => { isikGuncelle(); if (sayfa === 'vakit' && document.activeElement?.tagName !== 'SELECT') goster(); }, 30000);
rehberYer('karsilama'); isinlan(new V3(0.3, 0, 25.4), 0.12, 0.04);
goster(ilkGelis ? 'hosgeldin' : new URLSearchParams(location.search).has('oda') ? 'cemaat' : 'menu');
ipucu(matchMedia('(pointer: coarse)').matches ? 'Sürükle: bak · Çubuk: yürü · Zemine dokun: ışınlan' : 'Sürükle: bak · WASD: yürü · Zemine tıkla: ışınlan', 9);

const saat0 = new THREE.Clock(); let donusK = false, menuK = false, ileriK = false;
const basP = new V3(), basQ = new THREE.Quaternion(), eul = new THREE.Euler();
function yuru(fx, fz, dt, hiz) { // fx: sağa, fz: ileri (bakış yönünde)
  camera.getWorldPosition(basP); camera.getWorldQuaternion(basQ); const y = eul.setFromQuaternion(basQ, 'YXZ').y, dx = (-Math.sin(y) * fz + Math.cos(y) * fx) * hiz * dt, dz = (-Math.cos(y) * fz - Math.sin(y) * fx) * hiz * dt;
  if (serbest(basP.x + dx, basP.z)) { rig.position.x += dx; basP.x += dx; } if (serbest(basP.x, basP.z + dz)) rig.position.z += dz; yurudu();
}
renderer.setAnimationLoop(() => {
  const dt = Math.min(saat0.getDelta(), 0.05), t = saat0.elapsedTime, xr = xrMi();
  if (!xr) {
    if (tus.KeyQ) yaw += dt * 1.6; if (tus.KeyE) yaw -= dt * 1.6; camera.position.set(0, gozY, 0); camera.rotation.set(pitch, yaw, 0);
    const oklar = sayfa !== 'ders', f = (tus.KeyW || tus.ArrowUp ? 1 : 0) - (tus.KeyS || tus.ArrowDown ? 1 : 0) - cy, s = (tus.KeyD || (oklar && tus.ArrowRight) ? 1 : 0) - (tus.KeyA || (oklar && tus.ArrowLeft) ? 1 : 0) + cx; if (Math.hypot(f, s) > 0.12) yuru(s, f, dt, tus.ShiftLeft ? 3.4 : 1.9);
  } else {
    let ax = 0, mx = 0, my = 0, mb = false, ib = false;
    for (const c of kumandalar) { const i = c.userData.input, g = i?.gamepad; if (!g) continue; if (i.handedness === 'left') { mx = g.axes[2] || 0; my = g.axes[3] || 0; } else ax = g.axes[2] || 0; mb ||= !!g.buttons[5]?.pressed; ib ||= !!g.buttons[4]?.pressed; }
    if (Math.abs(ax) > 0.7 && !donusK) { camera.getWorldPosition(basP); rig.rotation.y -= Math.sign(ax) * Math.PI / 6; rig.updateMatrixWorld(true); const y = camera.getWorldPosition(new V3()); rig.position.x += basP.x - y.x; rig.position.z += basP.z - y.z; donusK = true; } if (Math.abs(ax) < 0.3) donusK = false;
    if (Math.hypot(mx, my) > 0.2) yuru(mx, -my, dt, 1.8);
    if (mb && !menuK) goster(aktifNamaz() || ders ? sayfa : 'menu', true); if (ib && !ileriK) { if (ders && sayfa === 'ders') adimGit(1); else if (prova) provaAdim(1); else if (ben.namaz) imamAdim(1); } menuK = mb; ileriK = ib;
  }
  rig.updateMatrixWorld(true);
  if (xr || fareKirli || !fareVar) {
    fareKirli = false; const yeni = new Set(); halka.visible = false;
    for (const [src, r] of xr ? kumandalar.filter(c => c.userData.input).map(c => [c, isinOf(c)]) : fareVar && !isaret.size ? [[null, fareIsini()]] : []) {
      const h = sec(r); if (src) src.userData.cizgi.scale.z = h ? h.distance : 4; if (!h) continue;
      if (h.object.userData.tur === 'zemin') { halka.visible = true; halka.position.set(h.point.x, 0.02, h.point.z); halka.material.color.set(serbest(h.point.x, h.point.z) ? 0x8fd3c1 : 0xd9604a); } else yeni.add(h.object);
    }
    for (const o of uzerinde) if (!yeni.has(o)) o.userData.onHover?.(false); for (const o of yeni) if (!uzerinde.has(o)) o.userData.onHover?.(true); uzerinde = yeni;
    if (!xr) el.style.cursor = isaret.size ? 'grabbing' : yeni.size ? 'pointer' : halka.visible ? 'crosshair' : 'grab';
  }
  camera.getWorldPosition(basP); camera.getWorldQuaternion(basQ);
  ben.x = +basP.x.toFixed(1); ben.z = +basP.z.toFixed(1); const by = eul.setFromQuaternion(basQ, 'YXZ').y + Math.PI; ben.ry = +Math.atan2(Math.sin(by), Math.cos(by)).toFixed(1);
  namazTakip(dt); avatarGuncelle(dt); rehber.root.visible = !(cemaat.istek && !prova && !ders); rehber.update(dt);
  for (const f of cami.animasyon) f(dt, t); renderer.render(scene, camera);
});
if (location.hostname === 'localhost') window.cami = { goster, dersBasla, adimGit, isinlan, cemaat, ben, rehber, vr, camera, rig, renderer, scene, provaBasla, provaAdim, safaGec, imamAdim, katil, yaz, ortam: cami.ortam, avatarlar, get sayfa() { return sayfa; }, get prova() { return prova; }, bak: (y, p) => { yaw = y; pitch = p; } };
