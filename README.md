# Dijital Cami

Meta Quest ve bilgisayar için WebXR ile yapılmış bir sanal cami. Derleme adımı yok; Three.js 0.170 doğrudan CDN'den yüklenir.

**Canlı:** https://dijital-cami.vercel.app · **Kaynak kod:** https://github.com/Rainclover8/dijital-cami

## Neler var

- **Cami:** harim, mihrap, minber, kürsü, halı saflar, kubbe, avlu, şadırvan ve minareler. Işık, seçilen şehrin namaz vaktine göre gündüz, akşam ya da gece olur.
- **Abdest ve namaz dersi:** Rehber her hareketi gösterir. Gusül ve teyemmüm bilgisi de vardır.
- **Baştan sona prova:** beş vaktin farzı, rehber imamla birlikte kendiliğinden ilerler.
- **Mezhepler:** Hanefî, Şâfiî, Mâlikî, Hanbelî. Notlar, okunan dualar ve hareketler seçime göre değişir.
- **Dualar:** Arapça metin, okunuş ve meal. Anlatım ve meal Türkçe seslidir.
- **Kıble ve vakitler:** konumla ya da şehir seçerek. Vakitler Diyanet yöntemiyle cihazda hesaplanır, 1-2 dakika fark olabilir.
- **Birlikte prova:** aynı odadakiler avatarla görünür, imamla birlikte hareket eder. Özel oda için adrese `?oda=isim` eklenir. Bu bir provadır: Din İşleri Yüksek Kurulu'na göre internetten uzaktaki imama uyularak kılınan namaz geçerli sayılmaz.
- **Adlar:** hesap gerekmez. Uygunsuz adlar hem tarayıcıda hem sunucuda reddedilir (`js/ad.js`).

## Çalıştırma

```bash
npm install
npm run dev   # http://localhost:5173
npm test
```

`dev-server.mjs` statik dosyaları sunar ve `/api/cemaat` WebSocket aktarıcısını çalıştırır. `http://localhost:5173/?iwer=1` adresi Quest 3 öykünücüsüyle açılır.

## Yayın (Vercel)

- `api/cemaat.js`, Vercel Functions üzerinde WebSocket olarak çalışır. Aktarıcı kodu `lib/relay.js` içindedir.
- Vercel bağlantıları farklı fonksiyon örneklerine dağıtabilir. `REDIS_URL` (ya da `KV_URL`) ortam değişkeni tanımlanırsa mesajlar Redis pub/sub ile tüm örneklere iletilir (ör. Marketplace'ten Upstash Redis). Tanımlı değilse yalnızca aynı örneğe düşen kişiler birbirini görür.
- Fonksiyon süresi dolunca bağlantı kapanır (Hobby planında 300 sn). İstemci sessizce yeniden bağlanır.

## Ses dosyaları

`npm run ses`, `ses/` klasörünü macOS'un Yelda sesiyle üretir. Metin değişince yeniden çalıştırılır. Dosyası olmayan metinleri cihazın kendi Türkçe sesi okur.

## Kaynaklar

Kaynaklar uygulamadaki "Kaynaklar" sayfasındadır (`js/icerik.js`). Mezhep notları özettir ve henüz bir hoca tarafından gözden geçirilmemiştir. Uygulama öğretim amaçlıdır; sorular için Diyanet Alo Fetva 190 aranabilir.
