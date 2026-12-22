import test from 'node:test';
import assert from 'node:assert/strict';
import { adDenetle, misafirAdi } from '../js/ad.js';

const GECER = ['Baran', 'Işık', 'Amine', 'Amina', 'Nazif', 'Nazife', 'Abdullah', 'Habib Necmi', 'Hakkı', 'Ammar', 'Sıtkı', 'Göktuğ', 'Gotham', 'Muhammed Ali', 'Ayşe-Nur', 'Şükrü', 'Seksen', 'İpek', 'Malik', 'Kemal', 'Piraye', 'Ümit Can', 'Ömer 61', 'Topal', 'Sakıp', 'Asiye', 'Misafir-1234', 'Betül K.', 'Ali As'];
const KALIR = ['orospu', 'OROSPU', 'S1ktir', 'sikkktir', 's.i.k.t.i.r', 's i k', 'oro spu', 'amk', 'a.m.k', 'AMK 61', 'yarrak', 'Yarr4k', 'göt', 'piç', 'ibne', 'gerizekalı', 'serefsiz', 'şerefsiz', 'pezevenk', 'fuck you', 'fuuuck', 'n1gger', 'Hitler', 'Allah', 'Peygamber', 'şeytan', 'admin', 'x', '', '12345', '05321234567', '<b>a</b>', 'Аli', '$iktir', 'a'.repeat(21), 'sik123'];
test('uygun adlar geçer', () => { for (const a of GECER) assert.ok(adDenetle(a).ok, a); });
test('uygunsuz adlar kalır', () => { for (const a of KALIR) assert.ok(!adDenetle(a).ok, a); });
test('misafir adları geçer', () => { for (let i = 0; i < 1; i += 0.01) assert.ok(adDenetle(misafirAdi(i)).ok); });
