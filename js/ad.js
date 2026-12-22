// =====================================================================
//  Takma ad denetimi. Hem tarayıcıda (anında uyarı) hem sunucuda (kesin
//  engel) aynı kurallar çalışır.
//  Harfler sadeleştirilir (ş→s, 1→i, @→a...), tekrarlar teke iner; böylece
//  "S1kk.t1r" gibi gizlemeler de yakalanır. Kısa kelimeler yalnızca tek
//  başına yazılınca engellenir: Işık, Amine, Nazif gibi adlar geçer.
// =====================================================================
export const AD_MIN = 2, AD_MAX = 20;

const HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u', 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', '$': 's', '!': 'i', '€': 'e', '|': 'i' };
export function sadelestir(s) {
  return String(s).replace(/İ/g, 'i').toLowerCase().replace(/./gu, c => HARF[c] ?? c).normalize('NFD').replace(/\p{M}/gu, '');
}
const tekle = s => s.replace(/(.)\1+/g, '$1');

// Kelimenin içinde geçmesi yeterli olanlar
const KOK = ['orospu', 'orosbu', 'orusbu', 'siktir', 'siktim', 'sikerim', 'sikeyim', 'sikiyim', 'sikicem', 'sikis', 'yarak', 'amcik', 'aminako', 'aminago', 'aminakoy', 'aminyum', 'gotver', 'gotune', 'gotunu', 'gotlek', 'pezevenk', 'pezeven', 'kahpe', 'kaltak', 'fahise', 'gavat', 'yavsak', 'serefsiz', 'kancik', 'pust', 'ananisi', 'ananis', 'gerizeka', 'surtuk', 'porno', 'pornhub', 'penis', 'vajina', 'vagina', 'tecavuz', 'fuck', 'fuk', 'bitch', 'niger', 'niga', 'hitler', 'pusy', 'whore', 'cunt', 'dick', 'ashole', 'faget', 'teroris'].map(tekle);
// Yalnızca kelimenin tamamı ise engellenenler
const TAM = ['sik', 'siki', 'sikik', 'sikko', 'sikim', 'am', 'amk', 'amq', 'aq', 'mk', 'aminakoyim', 'amina k', 'got', 'gotu', 'pic', 'pici', 'oc', 'ibne', 'ibneler', 'top', 'seks', 'seksi', 'sex', 'sexy', 'tasak', 'tasakli', 'dalyarak', 'bok', 'boktan', 'sokuk', 'salak', 'aptal', 'gerzek', 'mal', 'dangalak', 'embesil', 'moron', 'kopek', 'it', 'esek', 'esoglesek', 'nazi', 'isid', 'isis', 'shit', 'as', 'ass', 'porn', 'anan', 'anani', 'bacini', 'yarak', 'zikim', 'zikeyim'].map(tekle);
// Cami adabına ya da başkasının yerine geçmeye uygun olmayanlar
const SAYGI = ['allah', 'tanri', 'peygamber', 'resulullah', 'rasulullah', 'hazreti', 'hz', 'seytan', 'iblis', 'deccal', 'admin', 'yonetici', 'moderator', 'diyanet'].map(tekle);
// Kısaltma taramasında yanlış yakalanan gerçek adlar
const IZIN = new Set(['as', 'top', 'it'].map(tekle)); // tek başına ad olarak zararsız; aşağıda yalnız dizilim (a.s) denetlenir

export function adDenetle(ham) {
  const ad = String(ham ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (ad.length < AD_MIN) return { ok: false, ad, neden: `Ad en az ${AD_MIN} harf olmalı.` };
  if ([...ad].length > AD_MAX) return { ok: false, ad, neden: `Ad en çok ${AD_MAX} karakter olabilir.` };
  if (/[^\p{Script=Latin}\d .'_-]/u.test(ad)) {
    // $ ve @ ile gizlenmiş küfürde de aynı kısa cevap verilir
    return { ok: false, ad, neden: 'Yalnızca harf, rakam, boşluk ve . - _ kullanılabilir.' };
  }
  if ((ad.match(/\p{L}/gu) || []).length < 2) return { ok: false, ad, neden: 'Adda en az iki harf olmalı.' };
  if ((ad.match(/\d/g) || []).length > 4) return { ok: false, ad, neden: 'Adda en çok 4 rakam olabilir (telefon numarası yazma).' };
  const uygunsuz = { ok: false, ad, neden: 'Bu ad camiye uygun değil. Lütfen başka bir ad seç.' };

  // Rakamları hem harf yerine hem yok sayarak dene: "s1k" ve "sik123"
  for (const kaynak of [ad, ad.replace(/\d+/g, '')]) {
    const s = sadelestir(kaynak);
    const kelimeler = s.split(/\s+/).map(k => tekle(k.replace(/[^a-z]/g, ''))).filter(Boolean);
    const parcalar = s.split(/[^a-z]+/).map(tekle).filter(Boolean);
    const bitisik = tekle(s.replace(/[^a-z]/g, ''));
    for (const k of [...kelimeler, ...parcalar]) {
      if (KOK.some(x => k.includes(x)) || SAYGI.includes(k)) return uygunsuz;
      if (TAM.includes(k) && !IZIN.has(k)) return uygunsuz;
    }
    // "o r o s p u", "oro spu": harf harf ya da bölerek yazılanlar
    if (KOK.some(x => x.length >= 6 && bitisik.includes(x))) return uygunsuz;
    if (parcalar.length > 1 && parcalar.every(p => p.length === 1) && (TAM.includes(bitisik) || KOK.some(x => bitisik.includes(x)))) return uygunsuz;
  }
  return { ok: true, ad };
}
export const misafirAdi = (tohum = Math.random()) => 'Misafir-' + (1000 + Math.floor((tohum % 1) * 9000));
