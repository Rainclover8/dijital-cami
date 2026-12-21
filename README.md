# Dijital Cami

Meta Quest ve bilgisayar için WebXR ile yapılmış bir sanal cami.

**Canlı:** https://dijital-cami.vercel.app · **Kaynak kod:** https://github.com/Rainclover8/dijital-cami
 Derleme adımı yok; Three.js 0.170 doğrudan CDN'den yüklenir.

## Neler var

- **Cami:** harim, mihrap, minber, kürsü, halı saflar, kubbe ve avize, revaklı avlu, şadırvan ve minareler.
- **Abdest dersi:** şadırvanda, 10 adım. Rehber karakter her hareketi gösterir.
- **Namaz dersi:** sabah namazının 2 rekâtlık farzı, 15 adım. Kıyam, tekbir, kıraat, rükû, kavme, secde, celse, oturuş ve selâm.
- **Mezhepler:** Hanefî, Şâfiî, Mâlikî ve Hanbelî. Seçilen mezhebe göre her adımda not çıkar. Eğitmenin el bağlama, tekbir ve oturuş şekli de seçilen mezhebe göre değişir.
- **Dualar:** Arapça metin, Türkçe okunuş ve meal birlikte gösterilir. Açıklamalar ve meal Türkçe sesli okunur.
- **Kıble ve vakitler:** konum izniyle ya da şehir seçerek kıble açısı ve Kâbe'ye uzaklık. Namaz vakitleri Diyanet yöntemiyle (imsak 18°, yatsı 17°, temkinler) cihazda hesaplanır; değerler yaklaşıktır. Avludaki pusula kıble yönünü gösterir.
- **Çevrimiçi cemaat:** aynı odadaki herkes avatarla görünür. Bir kişi imam olur, diğerleri saflara dizilir. İmam namazı başlatır; hareketler herkeste senkron oynar. Başörtülü avatarlar arkadaki kadınlar saflarına yerleşir. Ayrı oda için adresin sonuna `?oda=isim` eklenir.

## Çalıştırma

```bash
npm install
npm run dev   # http://localhost:5173
```

`dev-server.mjs` statik dosyaları sunar ve `/api/cemaat` WebSocket aktarıcısını çalıştırır.

## Yayın (Vercel)

- `api/cemaat.js`, Vercel Functions üzerinde WebSocket olarak çalışır. Aktarıcı kodu `lib/relay.js` içindedir.
- Vercel bağlantıları farklı fonksiyon örneklerine dağıtabilir. `REDIS_URL` ortam değişkeni tanımlanırsa mesajlar Redis pub/sub ile tüm örneklere iletilir (ör. Marketplace'ten Upstash Redis). Tanımlı değilse yalnızca aynı örneğe düşen kişiler birbirini görür.
- Fonksiyon süresi dolunca bağlantı kapanır (Hobby planında 300 sn). İstemci sessizce yeniden bağlanır.

## Kaynaklar

- Diyanet İşleri Başkanlığı, *İlmihal I: İman ve İbadetler*; *Namaz Hocası*
- Abdurrahman el-Cezîrî, *el-Fıkh ale'l-Mezâhibi'l-Erbaa*
- Vehbe ez-Zuhaylî, *el-Fıkhu'l-İslâmî ve Edilletüh*

Mezhep notları özettir; aynı mezhep içinde farklı görüşler ve özel durumlar olabilir. Uygulama öğretim amaçlıdır. Sorular için Diyanet Alo Fetva 190 hattı aranabilir.
