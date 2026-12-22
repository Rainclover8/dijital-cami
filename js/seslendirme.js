// =====================================================================
//  Seslendirme parçaları. Quest tarayıcısında Türkçe ses motoru olmadığı
//  için metinler önceden seslendirilir (araclar/ses-uret.mjs → ses/).
//  Uygulama ve üretici aynı parçaları ve aynı anahtarı buradan alır.
// =====================================================================
import { MEZHEPLER, METIN, ABDEST, NAMAZ, VAKIT_NAMAZI, namazPlani, metinSec } from './icerik.js';

const DUZELT = [[/\n/g, '. '], [/[·—]/g, ', '], [/[()"]/g, ''], [/(\p{L})['’](\p{L})/gu, '$1$2'], [/°/g, ' derece'], [/^(\d+)\.\s/, '$1. '], [/\s+/g, ' ']];
export const sesMetni = t => DUZELT.reduce((s, [a, b]) => s.replace(a, b), String(t)).trim();
export function anahtar(t) { let a = 0x811c9dc5, b = 0x1000193; for (const c of sesMetni(t)) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 0x01000193) >>> 0; b = Math.imul(b + k, 0x5bd1e995) >>> 0; b ^= b >>> 13; } return a.toString(36) + (b >>> 0).toString(36); }

export const SOZLER = {
  hosgeldin: 'Esselâmü aleyküm, Dijital Cami\'ye hoş geldin. Menüden abdest ya da namaz öğrenmeyi seçebilirsin.',
  abdestBitti: 'Tebrikler, abdesti tamamladın. Şimdi namaz öğrenmeye geçebilirsin.',
  namazBitti: 'Tebrikler, namazı adım adım tamamladın.',
  provaBitti: 'Prova tamamlandı. Allah kabul etsin.',
};
export const adimMetinleri = (st, mezhep) => [st.ek, st.metin, ...(st.ekler || [])].filter(Boolean).map(k => metinSec(k, mezhep)).filter(Boolean);
export function adimParcalari(st, mezhep, metin) {
  const p = [`${st.baslik.replace(/^\d+\.\s*/, '')}. ${st.anlat}`];
  if (metin) p.push(`${METIN[metin].ad.replace(/\(.*\)/, '')} anlamı: ${METIN[metin].meal}`);
  if (st.not) p.push(`${MEZHEPLER.find(m => m.id === mezhep).ad} mezhebine göre: ${st.not[mezhep]}`);
  return p;
}
export function tumParcalar() {
  const s = new Set(Object.values(SOZLER));
  for (const st of [...ABDEST, ...NAMAZ]) for (const m of MEZHEPLER) for (const k of [null, ...adimMetinleri(st, m.id)]) adimParcalari(st, m.id, k).forEach(x => s.add(x));
  for (const v in VAKIT_NAMAZI) namazPlani(v).adimlar.forEach(a => a.soz && s.add(a.soz));
  return [...s];
}
