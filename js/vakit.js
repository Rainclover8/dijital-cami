// =====================================================================
//  Kıble yönü ve namaz vakitleri (cihazda hesaplanır, internete gitmez)
// =====================================================================
export const KABE = { lat: 21.422487, lng: 39.826206 };

export const SEHIRLER = [
  ['İstanbul', 41.0082, 28.9784], ['Ankara', 39.9334, 32.8597], ['İzmir', 38.4237, 27.1428], ['Bursa', 40.1885, 29.061],
  ['Sakarya', 40.7569, 30.3781], ['Kocaeli', 40.7654, 29.9408], ['Antalya', 36.8969, 30.7133], ['Konya', 37.8746, 32.4932],
  ['Adana', 37.0, 35.3213], ['Mersin', 36.8121, 34.6415], ['Gaziantep', 37.0662, 37.3833], ['Şanlıurfa', 37.1591, 38.7969],
  ['Diyarbakır', 37.9144, 40.2306], ['Kayseri', 38.7312, 35.4787], ['Samsun', 41.2867, 36.33], ['Trabzon', 41.0015, 39.7178],
  ['Erzurum', 39.9043, 41.2679], ['Van', 38.4891, 43.4089], ['Eskişehir', 39.7767, 30.5206], ['Malatya', 38.3552, 38.3095],
  ['Denizli', 37.7765, 29.0864], ['Edirne', 41.6771, 26.5557],
].map(([ad, lat, lng]) => ({ ad, lat, lng, tz: 'Europe/Istanbul' })).concat([
  { ad: 'Lefkoşa', lat: 35.1856, lng: 33.3823, tz: 'Asia/Nicosia' },
  { ad: 'Bakü', lat: 40.4093, lng: 49.8671, tz: 'Asia/Baku' },
  { ad: 'Saraybosna', lat: 43.8563, lng: 18.4131, tz: 'Europe/Sarajevo' },
  { ad: 'Berlin', lat: 52.52, lng: 13.405, tz: 'Europe/Berlin' },
  { ad: 'Amsterdam', lat: 52.3676, lng: 4.9041, tz: 'Europe/Amsterdam' },
  { ad: 'Brüksel', lat: 50.8503, lng: 4.3517, tz: 'Europe/Brussels' },
  { ad: 'Viyana', lat: 48.2082, lng: 16.3738, tz: 'Europe/Vienna' },
  { ad: 'Paris', lat: 48.8566, lng: 2.3522, tz: 'Europe/Paris' },
  { ad: 'Londra', lat: 51.5074, lng: -0.1278, tz: 'Europe/London' },
  { ad: 'New York', lat: 40.7128, lng: -74.006, tz: 'America/New_York' },
  { ad: 'Kahire', lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo' },
  { ad: 'Kudüs', lat: 31.7683, lng: 35.2137, tz: 'Asia/Jerusalem' },
  { ad: 'Medine', lat: 24.4672, lng: 39.6111, tz: 'Asia/Riyadh' },
  { ad: 'Taşkent', lat: 41.2995, lng: 69.2401, tz: 'Asia/Tashkent' },
  { ad: 'Tokyo', lat: 35.6762, lng: 139.6503, tz: 'Asia/Tokyo' },
  { ad: 'Sidney', lat: -33.8688, lng: 151.2093, tz: 'Australia/Sydney' },
]);

const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;

// Büyük daire üzerinde kuzeyden saat yönüne kıble açısı (derece)
export function kibleAcisi(lat, lng) {
  const f1 = rad(lat), f2 = rad(KABE.lat), dl = rad(KABE.lng - lng);
  const a = deg(Math.atan2(Math.sin(dl), Math.cos(f1) * Math.tan(f2) - Math.sin(f1) * Math.cos(dl)));
  return (a + 360) % 360;
}
export function kabeyeUzaklik(lat, lng) {
  const R = 6371, f1 = rad(lat), f2 = rad(KABE.lat), df = f2 - f1, dl = rad(KABE.lng - lng);
  const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export function yonAdi(a) {
  return ['Kuzey', 'Kuzeydoğu', 'Doğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Batı', 'Kuzeybatı'][Math.round(a / 45) % 8];
}

// ---------- Namaz vakitleri ----------
// Diyanet yöntemi: imsak 18°, yatsı 17°, ikindi gölge = 1 boy (asr-ı evvel).
// Temkinler (dk): güneş −7, öğle +5, ikindi +4, akşam +7.
const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}
function sunPos(jd) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - RA };
}

// Şehrin yerel takvim günü
export function yerelGun(tz, date = new Date()) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const g = k => +p.find(x => x.type === k).value;
  return { y: g('year'), m: g('month'), d: g('day') };
}

export function vakitler(lat, lng, { y, m, d }, asrFaktor = 1) {
  const jd = julian(y, m, d) - lng / (15 * 24);
  const noon = t => fix(12 - sunPos(jd + t / 24).eqt, 24);
  const angleTime = (angle, t, ccw) => {
    const decl = sunPos(jd + t / 24).decl;
    const c = (-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) / (Math.cos(rad(decl)) * Math.cos(rad(lat)));
    if (c < -1 || c > 1) return NaN; // yüksek enlemde güneş o açıya inmiyor
    const T = deg(Math.acos(c)) / 15;
    return noon(t) + (ccw ? -T : T);
  };
  const asr = (f, t) => {
    const decl = sunPos(jd + t / 24).decl;
    const a = -deg(Math.atan(1 / (f + Math.tan(rad(Math.abs(lat - decl))))));
    return angleTime(a, t);
  };
  // iki tur hesap: ilk tahminle güneşin konumunu düzelt
  let t = { imsak: 5, gunes: 6, ogle: 12, ikindi: 13, aksam: 18, yatsi: 18 };
  for (let i = 0; i < 2; i++) {
    t = {
      imsak: angleTime(18, t.imsak, true), gunes: angleTime(0.833, t.gunes, true), ogle: noon(t.ogle),
      ikindi: asr(asrFaktor, t.ikindi), aksam: angleTime(0.833, t.aksam), yatsi: angleTime(17, t.yatsi),
    };
  }
  const temkin = { imsak: 0, gunes: -7, ogle: 5, ikindi: 4, aksam: 7, yatsi: 0 };
  const out = {};
  for (const k in t) {
    const utcH = t[k] - lng / 15 + temkin[k] / 60;
    out[k] = isNaN(utcH) ? null : new Date(Date.UTC(y, m - 1, d) + utcH * 3600e3);
  }
  return out;
}

export const VAKIT_ADLARI = { imsak: 'İmsak', gunes: 'Güneş', ogle: 'Öğle', ikindi: 'İkindi', aksam: 'Akşam', yatsi: 'Yatsı' };
export const saat = (date, tz) => date ? new Intl.DateTimeFormat('tr-TR', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(date) : '—';
