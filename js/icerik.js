// =====================================================================
//  DİJİTAL CAMİ · Dini içerik
//  Temel kaynaklar (KAYNAKLAR listesinde de var):
//   - Diyanet İşleri Başkanlığı, İlmihal I: İman ve İbadetler (Hanefî ağırlıklı, mezhep farklarını da verir)
//   - Diyanet İşleri Başkanlığı, Namaz Hocası / Abdest ve Namaz rehberleri
//   - Abdurrahman el-Cezîrî, el-Fıkh ale'l-Mezâhibi'l-Erbaa (dört mezhebin karşılaştırması)
//   - Vehbe ez-Zuhaylî, el-Fıkhu'l-İslâmî ve Edilletüh
//  Mezhep notları özettir. Ayrıntı ve özel durumlar için ilmihale veya
//  Diyanet'in Alo Fetva 190 hattına başvurulmalıdır.
// =====================================================================

export const MEZHEPLER = [
  { id: 'hanefi', ad: 'Hanefî', renk: '#34d399' },
  { id: 'safii', ad: 'Şâfiî', renk: '#60a5fa' },
  { id: 'maliki', ad: 'Mâlikî', renk: '#fbbf24' },
  { id: 'hanbeli', ad: 'Hanbelî', renk: '#f472b6' },
];

// Arapça metin · Türkçe okunuş · Türkçe meal
export const METIN = {
  tekbir: { ad: 'Tekbir', ar: 'اَللّٰهُ أَكْبَرُ', ok: 'Allâhü ekber', meal: 'Allah en büyüktür.' },
  subhaneke: {
    ad: 'Sübhâneke',
    ar: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ',
    ok: 'Sübhânekellâhümme ve bi-hamdik, ve tebârakesmük, ve teâlâ ceddük, ve lâ ilâhe ğayruk.',
    meal: 'Allahım! Seni eksik sıfatlardan tenzih eder, sana hamd ederim. Senin adın mübarektir, şanın yücedir. Senden başka ilah yoktur.',
  },
  euzu: {
    ad: 'Eûzü - Besmele',
    ar: 'أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ ۝ بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ',
    ok: 'Eûzü billâhi mineş-şeytânir-racîm. Bismillâhir-rahmânir-rahîm.',
    meal: 'Kovulmuş şeytandan Allah\'a sığınırım. Rahmân ve Rahîm olan Allah\'ın adıyla.',
  },
  fatiha: {
    ad: 'Fâtiha Sûresi',
    ar: 'الْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    ok: 'Elhamdü lillâhi rabbil-âlemîn. Errahmânir-rahîm. Mâliki yevmid-dîn. İyyâke na\'büdü ve iyyâke neste\'în. İhdinas-sırâtal-müstakîm. Sırâtallezîne en\'amte aleyhim, ğayril-mağdûbi aleyhim ve led-dâllîn. (Âmîn)',
    meal: 'Hamd, âlemlerin Rabbi Allah\'a mahsustur. O Rahmân\'dır, Rahîm\'dir. Din gününün sahibidir. Yalnız sana ibadet eder, yalnız senden yardım dileriz. Bizi doğru yola ilet; nimet verdiklerinin yoluna; gazaba uğrayanların ve sapanların yoluna değil.',
  },
  ihlas: {
    ad: 'İhlâs Sûresi (zamm-ı sûre)',
    ar: 'قُلْ هُوَ اللّٰهُ أَحَدٌ ۝ اللّٰهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
    ok: 'Kul hüvallâhü ehad. Allâhüs-samed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
    meal: 'De ki: O Allah birdir. Allah sameddir; her şey O\'na muhtaçtır, O hiçbir şeye muhtaç değildir. O doğurmamış ve doğurulmamıştır. Hiçbir şey O\'na denk değildir.',
  },
  ruku: { ad: 'Rükû tesbihi', ar: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', ok: 'Sübhâne rabbiyel-azîm (3 kez)', meal: 'Yüce Rabbimi her türlü eksiklikten tenzih ederim.' },
  kavme: {
    ad: 'Rükûdan doğrulurken',
    ar: 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا لَكَ الْحَمْدُ',
    ok: 'Semiallâhü limen hamideh. Rabbenâ lekel-hamd.',
    meal: 'Allah kendisine hamd edeni işitir. Rabbimiz! Hamd sana mahsustur.',
  },
  secde: { ad: 'Secde tesbihi', ar: 'سُبْحَانَ رَبِّيَ الْأَعْلٰى', ok: 'Sübhâne rabbiyel-a\'lâ (3 kez)', meal: 'En yüce olan Rabbimi her türlü eksiklikten tenzih ederim.' },
  celse: { ad: 'İki secde arası duası', ar: 'رَبِّ اغْفِرْ لِي', ok: 'Rabbiğfir lî', meal: 'Rabbim, beni bağışla.' },
  tahiyyat: {
    ad: 'Ettehiyyâtü',
    ar: 'التَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ ۝ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ السَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    ok: 'Ettehiyyâtü lillâhi vessalevâtü vettayyibât. Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berakâtüh. Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
    meal: 'Bütün dualar, ibadetler ve güzel sözler Allah\'a mahsustur. Ey Peygamber! Allah\'ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bizim ve Allah\'ın salih kullarının üzerine olsun. Şahitlik ederim ki Allah\'tan başka ilah yoktur; yine şahitlik ederim ki Muhammed O\'nun kulu ve elçisidir.',
  },
  salli: {
    ad: 'Allâhümme salli',
    ar: 'اللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    ok: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed, kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd.',
    meal: 'Allahım! İbrahim\'e ve ailesine rahmet ettiğin gibi Muhammed\'e ve ailesine de rahmet et. Şüphesiz sen övülmeye layıksın, şanı yücesin.',
  },
  barik: {
    ad: 'Allâhümme bârik',
    ar: 'اللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    ok: 'Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed, kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd.',
    meal: 'Allahım! İbrahim\'i ve ailesini mübarek kıldığın gibi Muhammed\'i ve ailesini de mübarek kıl. Şüphesiz sen övülmeye layıksın, şanı yücesin.',
  },
  rabbena: {
    ad: 'Rabbenâ âtinâ',
    ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    ok: 'Rabbenâ âtinâ fid-dünyâ haseneten ve fil-âhireti haseneten ve kınâ azâben-nâr.',
    meal: 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.',
  },
  selam: { ad: 'Selâm', ar: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ', ok: 'Esselâmü aleyküm ve rahmetullâh', meal: 'Allah\'ın selamı ve rahmeti üzerinize olsun.' },
  sehadet: {
    ad: 'Kelime-i şehâdet',
    ar: 'أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    ok: 'Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
    meal: 'Şahitlik ederim ki Allah\'tan başka ilah yoktur; yine şahitlik ederim ki Muhammed O\'nun kulu ve elçisidir.',
  },
  besmele: { ad: 'Besmele', ar: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ', ok: 'Bismillâhir-rahmânir-rahîm', meal: 'Rahmân ve Rahîm olan Allah\'ın adıyla.' },
};

// ---------------------------------------------------------------------
//  ABDEST · adımlar (Hanefî sırası; farklar notlarda)
//  poz: eğitmenin oynayacağı hareket döngüsü (insan.js'teki poz adları)
// ---------------------------------------------------------------------
export const ABDEST = [
  {
    baslik: 'Abdeste giriş',
    anlat: 'Abdest, namaz için bedenin belirli yerlerini yıkamak ve meshetmektir. Su temiz olmalı, yıkanacak yerlerde suyun deriye ulaşmasına engel olan oje, boya gibi bir şey bulunmamalıdır. Şimdi şadırvanda adım adım abdest alalım.',
    poz: [['otur', 2]],
  },
  {
    baslik: '1. Niyet ve Besmele',
    anlat: 'Kalbinden "Niyet ettim Allah rızası için abdest almaya" diye niyet et, "Bismillâhirrahmânirrahîm" diyerek başla.',
    metin: 'besmele', poz: [['otur', 1.2], ['otur_dua', 2.4]],
    not: {
      hanefi: 'Niyet sünnettir; niyetsiz alınan abdest geçerlidir ama sevabı eksik olur.',
      safii: 'Niyet farzdır; yüzü yıkamaya başlarken kalpte bulunmalıdır.',
      maliki: 'Niyet farzdır.',
      hanbeli: 'Niyet abdestin şartıdır; besmele de (hatırlayan için) vaciptir.',
    },
  },
  {
    baslik: '2. Elleri yıkamak',
    anlat: 'Ellerini bileklerle birlikte üç kez yıka. Parmak aralarını da ovarak yıka; yüzük varsa oynat ki altına su girsin.',
    poz: [['el_yika_a', 0.5], ['el_yika_b', 0.5]], tekrar: 3,
    not: { hanefi: 'Sünnettir.', safii: 'Sünnettir.', maliki: 'Sünnettir.', hanbeli: 'Sünnettir (uykudan kalkınca vaciptir).' },
  },
  {
    baslik: '3. Ağza su vermek',
    anlat: 'Sağ elinle ağzına üç kez su al, her seferinde çalkalayıp boşalt. Oruçlu değilsen iyice gargara yap.',
    poz: [['el_su', 0.6], ['agiz', 0.8]], tekrar: 3,
    not: {
      hanefi: 'Abdestte sünnettir (gusülde farzdır).',
      safii: 'Sünnettir.',
      maliki: 'Sünnettir.',
      hanbeli: 'Farzdır; ağız yüzün bir parçası sayılır.',
    },
  },
  {
    baslik: '4. Burna su vermek',
    anlat: 'Sağ elinle burnuna üç kez su çek, sol elinle sümkürerek temizle.',
    poz: [['el_su', 0.6], ['burun', 0.8]], tekrar: 3,
    not: {
      hanefi: 'Abdestte sünnettir (gusülde farzdır).',
      safii: 'Sünnettir.',
      maliki: 'Sünnettir.',
      hanbeli: 'Farzdır; burun da yüzden sayılır.',
    },
  },
  {
    baslik: '5. Yüzü yıkamak',
    anlat: 'Yüzünü üç kez yıka. Sınırları: alında saçın bittiği yerden çene altına, iki kulak yumuşağına kadar. Sakal varsa parmaklarla hilallenir.',
    poz: [['el_su', 0.6], ['yuz', 0.9]], tekrar: 3, farz: true,
    not: { hanefi: 'Farzdır.', safii: 'Farzdır.', maliki: 'Farzdır; ovarak (delk) yıkamak da farzdır.', hanbeli: 'Farzdır.' },
  },
  {
    baslik: '6. Kolları yıkamak',
    anlat: 'Önce sağ kolunu, sonra sol kolunu dirseklerle birlikte üç kez yıka. Dirsek yıkanacak bölgeye dahildir.',
    poz: [['kol_sag', 0.9], ['kol_sol', 0.9]], tekrar: 3, farz: true,
    not: { hanefi: 'Farzdır; sağdan başlamak sünnettir.', safii: 'Farzdır.', maliki: 'Farzdır.', hanbeli: 'Farzdır.' },
  },
  {
    baslik: '7. Başı meshetmek',
    anlat: 'Ellerini ıslatıp başının üzerinden önden arkaya doğru bir kez sıvazla. Buna mesh denir; yıkamak değil, ıslak elle dokunmaktır.',
    poz: [['bas_on', 0.8], ['bas_arka', 0.8]], farz: true,
    not: {
      hanefi: 'Başın dörtte birini meshetmek farzdır; tamamını meshetmek sünnettir.',
      safii: 'Başın bir kısmını (birkaç saç teline bile) meshetmek farzı yerine getirir.',
      maliki: 'Başın tamamını meshetmek farzdır.',
      hanbeli: 'Başın tamamını meshetmek farzdır.',
    },
  },
  {
    baslik: '8. Kulaklar ve boyun',
    anlat: 'Islak işaret parmaklarınla kulaklarının içini, baş parmaklarınla kulak arkasını meshet. Hanefîlere göre ellerinin dış yüzüyle boynu da meshedebilirsin.',
    poz: [['kulak', 1.2], ['boyun', 1.0]],
    not: {
      hanefi: 'Kulakları meshetmek sünnettir; boynu meshetmek müstehaptır.',
      safii: 'Kulakları meshetmek sünnettir; boyun meshedilmez.',
      maliki: 'Kulakları meshetmek sünnettir; boyun meshedilmez.',
      hanbeli: 'Kulaklar başın parçası sayılır ve onlar da meshedilir; boyun meshedilmez.',
    },
  },
  {
    baslik: '9. Ayakları yıkamak',
    anlat: 'Önce sağ, sonra sol ayağını topuklarla birlikte üç kez yıka. Sol elinin serçe parmağıyla ayak parmaklarının arasını hilalle.',
    poz: [['ayak_sag', 1.0], ['ayak_sol', 1.0]], tekrar: 3, farz: true,
    not: { hanefi: 'Farzdır.', safii: 'Farzdır.', maliki: 'Farzdır.', hanbeli: 'Farzdır.' },
  },
  {
    baslik: '10. Abdest sonrası',
    anlat: 'Abdest bitince kıbleye dönüp kelime-i şehadet getirmek sünnettir. Artık namaza hazırsın!',
    metin: 'sehadet', poz: [['otur_dua', 3]],
  },
];

// Abdestin farzları (mezhebe göre)
export const ABDEST_FARZ = {
  hanefi: '4 farz: yüzü yıkamak · kolları dirseklerle yıkamak · başın dörtte birini meshetmek · ayakları topuklarla yıkamak.',
  safii: '6 farz: niyet · yüzü yıkamak · kolları yıkamak · başın bir kısmını meshetmek · ayakları yıkamak · tertip (sıraya uymak).',
  maliki: '7 farz: niyet · yüz · kollar · başın tamamını meshetmek · ayaklar · muvâlât (ara vermeden almak) · delk (ovarak yıkamak).',
  hanbeli: '6 farz: yüz (ağız ve burun dahil) · kollar · başın tamamını meshetmek (kulaklar dahil) · ayaklar · tertip · muvâlât. Niyet de şarttır.',
};

// Abdesti bozan durumlar: ortak olanlar + farklılıklar
export const ABDEST_BOZAN = {
  ortak: 'Dört mezhepte de bozar: idrar, dışkı, yel çıkması · derin uyku · bayılma, sarhoşluk, akıl kaybı.',
  hanefi: 'Ayrıca bozar: vücuttan kan, irin akması · ağız dolusu kusmak · namazda kahkaha ile gülmek. Karşı cinse dokunmak bozmaz.',
  safii: 'Ayrıca bozar: mahrem olmayan karşı cinse perdesiz dokunmak · avuç içiyle tenasül uzvuna dokunmak. Kan akması ve kusmak bozmaz.',
  maliki: 'Ayrıca bozar: karşı cinse şehvetle dokunmak · avuç içiyle tenasül uzvuna dokunmak. Kan akması ve kusmak bozmaz.',
  hanbeli: 'Ayrıca bozar: çok miktarda kan akması veya kusmak · karşı cinse şehvetle dokunmak · tenasül uzvuna elle dokunmak · deve eti yemek.',
};

// ---------------------------------------------------------------------
//  NAMAZ · örnek: sabah namazının 2 rekâtlık farzı
//  poz anahtarları mezhebe göre çözülür (bagli → mezhebin el duruşu)
// ---------------------------------------------------------------------
export const NAMAZ = [
  {
    baslik: 'Namazın şartları',
    anlat: 'Namazdan önce: abdestli olmak, beden, elbise ve namaz yerinin temiz olması, avret yerlerinin örtülmesi, vaktin girmiş olması, kıbleye yönelmek ve niyet etmek gerekir. Örnek olarak sabah namazının iki rekâtlık farzını kılacağız.',
    poz: [['kiyam', 2]], adim: 'hazirlik',
  },
  {
    baslik: '1. Kıyam ve niyet',
    anlat: 'Kıbleye dön, ayaklarının arası dört parmak kadar açık olsun, gözlerin secde yerine baksın. Kalbinden "Niyet ettim Allah rızası için bugünkü sabah namazının farzını kılmaya" diye niyet et.',
    poz: [['kiyam', 3]], adim: 'kiyam',
    not: {
      hanefi: 'Niyet farzdır; kalple yapılır, dille söylemek güzeldir.',
      safii: 'Niyet rükündür; iftitah tekbiriyle birlikte kalpte bulunmalıdır.',
      maliki: 'Niyet farzdır; tekbirle birlikte olur.',
      hanbeli: 'Niyet şarttır; tekbirden biraz önce de yapılabilir.',
    },
  },
  {
    baslik: '2. İftitah tekbiri',
    anlat: 'Ellerini kaldırıp "Allâhü ekber" diyerek namaza başla. Bu tekbirden sonra namaz dışı söz ve hareketler artık yasaktır.',
    metin: 'tekbir', poz: [['kiyam', 0.8], ['tekbir', 1.6], ['bagli', 1.4]], adim: 'tekbir',
    not: {
      hanefi: 'Erkekler baş parmaklarını kulak yumuşaklarına değdirir; kadınlar ellerini omuz hizasına kaldırır.',
      safii: 'Eller omuz hizasına kaldırılır (baş parmaklar kulak yumuşağı hizasında).',
      maliki: 'Eller omuz hizasına kaldırılır.',
      hanbeli: 'Eller omuz ya da kulak hizasına kaldırılır.',
    },
  },
  {
    baslik: '3. Elleri bağlamak ve Sübhâneke',
    anlat: 'Sağ elini sol elinin üzerine koy ve içinden Sübhâneke duasını oku.',
    metin: 'subhaneke', poz: [['bagli', 4]], adim: 'kiyam',
    not: {
      hanefi: 'Erkekler ellerini göbek altında bağlar, kadınlar göğüs üzerinde. Sübhâneke okunur.',
      safii: 'Eller göğsün altında, göbeğin üstünde bağlanır. Sübhâneke yerine "Veccehtü vechiye..." diye başlayan istiftah duası okunur.',
      maliki: 'Mezhepte meşhur görüşe göre farz namazlarda eller yanlara salınır (bağlanmaz). Farzlarda iftitah duası okunmaz.',
      hanbeli: 'Eller göbek altında bağlanır. Sübhâneke okunur.',
    },
  },
  {
    baslik: '4. Eûzü-Besmele ve Fâtiha',
    anlat: 'Eûzü besmele çekip Fâtiha sûresini oku. Sonunda "Âmîn" de. Yalnız kılarken sabah namazında Fâtiha sesli de okunabilir.',
    metin: 'fatiha', ek: 'euzu', poz: [['bagli', 5]], adim: 'kiraat',
    not: {
      hanefi: 'Fâtiha vaciptir. Cemaatle kılarken imamın arkasında Fâtiha okunmaz, dinlenir. Besmele ve âmîn gizli söylenir.',
      safii: 'Fâtiha her rekâtta farzdır; imamın arkasında da okunur. Besmele Fâtiha\'nın âyetidir, sesli namazlarda sesli okunur. Âmîn sesli söylenir.',
      maliki: 'Fâtiha farzdır. Farz namazlarda eûzü ve besmele okunmaz. Sesli okunan namazlarda imamın arkasında okunmaz. Âmîn gizli söylenir.',
      hanbeli: 'Fâtiha farzdır; imamın arkasında okumak gerekmez, sessiz namazlarda okunması güzeldir. Besmele gizli, âmîn sesli söylenir.',
    },
  },
  {
    baslik: '5. Zamm-ı sûre',
    anlat: 'Fâtiha\'dan sonra Kur\'an\'dan en az üç kısa âyet ya da bir kısa sûre oku. Örnek: İhlâs sûresi.',
    metin: 'ihlas', poz: [['bagli', 4]], adim: 'kiraat',
    not: {
      hanefi: 'İlk iki rekâtta Fâtiha\'ya sûre eklemek vaciptir.',
      safii: 'İlk iki rekâtta sûre eklemek sünnettir.',
      maliki: 'İlk iki rekâtta sûre eklemek sünnettir.',
      hanbeli: 'İlk iki rekâtta sûre eklemek sünnettir.',
    },
  },
  {
    baslik: '6. Rükû',
    anlat: '"Allâhü ekber" diyerek eğil, ellerini dizlerine koy. Sırtın ve başın düz bir çizgide olsun. Üç kez rükû tesbihini söyle.',
    metin: 'ruku', poz: [['bagli', 0.6], ['ruku', 3.4]], adim: 'ruku',
    not: {
      hanefi: 'Rükû farzdır; tesbih sünnettir. Eller sadece iftitah tekbirinde kaldırılır.',
      safii: 'Rükûya giderken ve rükûdan kalkarken eller omuz hizasına kaldırılır (ref\'-i yedeyn).',
      maliki: 'Rükû farzdır; eller sadece iftitah tekbirinde kaldırılır.',
      hanbeli: 'Rükûya giderken ve kalkarken eller kaldırılır. Tesbihi en az bir kez söylemek vaciptir.',
    },
  },
  {
    baslik: '7. Rükûdan doğrulmak (kavme)',
    anlat: '"Semiallâhü limen hamideh" diyerek doğrul, dik durunca "Rabbenâ lekel-hamd" de. Bir an tam dik dur.',
    metin: 'kavme', poz: [['ruku', 0.6], ['kiyam', 2.6]], adim: 'kavme',
    not: {
      hanefi: 'Tam doğrulup bir an durmak (ta\'dîl-i erkân) vaciptir. Cemaat sadece "Rabbenâ lekel-hamd" der.',
      safii: 'Kavme rükündür; imam, cemaat ve yalnız kılan ikisini de söyler.',
      maliki: 'Doğrulmak farzdır. İmam "Semiallâhü...", cemaat "Rabbenâ lekel-hamd" der.',
      hanbeli: 'Doğrulmak rükündür. Cemaat sadece "Rabbenâ lekel-hamd" der.',
    },
  },
  {
    baslik: '8. Secde',
    anlat: '"Allâhü ekber" diyerek secdeye var: önce dizler, sonra eller, sonra burun ve alın yere konur. Ayak parmakları kıbleye bakar. Üç kez secde tesbihini söyle.',
    metin: 'secde', poz: [['kiyam', 0.5], ['diz', 0.7], ['secde', 3]], adim: 'secde',
    not: {
      hanefi: 'Alnı yere koymak farz, burnu da koymak vaciptir. Kadınlar secdede kollarını yanlarına yapıştırır.',
      safii: 'Alın, iki el, iki diz ve iki ayağın parmak içleri olmak üzere yedi organı yere koymak farzdır.',
      maliki: 'Alnı yere koymak farzdır; burnun da konması istenir.',
      hanbeli: 'Yedi organ ve burun yere konur; tesbihi en az bir kez söylemek vaciptir.',
    },
  },
  {
    baslik: '9. İki secde arası (celse)',
    anlat: '"Allâhü ekber" diyerek doğrulup otur, ellerini dizlerinin üzerine koy. Bir tesbih süresi kadar dur.',
    metin: 'celse', poz: [['secde', 0.6], ['oturus', 2.6]], adim: 'celse',
    not: {
      hanefi: 'Celse vaciptir. Farzlarda dua okunmaz; nafilelerde okunabilir.',
      safii: 'Celse rükündür; "Rabbiğfir lî..." duası okunur.',
      maliki: 'Kısa bir oturuş farzdır; dua güzeldir.',
      hanbeli: '"Rabbiğfir lî" demek vaciptir.',
    },
  },
  {
    baslik: '10. İkinci secde',
    anlat: '"Allâhü ekber" diyerek tekrar secdeye var ve üç kez secde tesbihini söyle. Böylece birinci rekât tamamlanır.',
    metin: 'secde', poz: [['oturus', 0.6], ['secde', 3]], adim: 'secde',
  },
  {
    baslik: '11. İkinci rekât',
    anlat: '"Allâhü ekber" diyerek ayağa kalk. Sübhâneke okunmaz; Eûzü-Besmele, Fâtiha ve bir sûre okunur. Ardından aynı şekilde rükû, kavme, iki secde yapılır.',
    poz: [['secde', 0.5], ['diz', 0.6], ['bagli', 2], ['ruku', 1.6], ['kiyam', 1.2], ['diz', 0.5], ['secde', 1.4], ['oturus', 1], ['secde', 1.4]], adim: 'ikinci',
    not: {
      hanefi: 'Doğrudan ayağa kalkılır.',
      safii: 'Kalkmadan önce kısa bir oturuş (celse-i istirâhat) yapmak sünnettir.',
      maliki: 'Doğrudan ayağa kalkılır.',
      hanbeli: 'Doğrudan ayağa kalkılır.',
    },
  },
  {
    baslik: '12. Son oturuş (ka\'de-i ahîre)',
    anlat: 'İkinci rekâtın secdelerinden sonra otur. Sırasıyla Ettehiyyâtü, Allâhümme salli, Allâhümme bârik ve Rabbenâ âtinâ dualarını oku.',
    metin: 'tahiyyat', ekler: ['salli', 'barik', 'rabbena'], poz: [['oturus', 6]], adim: 'oturus',
    not: {
      hanefi: 'Son oturuş farzdır; Ettehiyyâtü vaciptir. Erkekler sol ayağı yatırıp üzerine oturur, sağ ayağı dikler; kadınlar ayaklarını sağa çıkarıp yere oturur.',
      safii: 'Ettehiyyâtü ve salavat son oturuşta farzdır. Son oturuşta ayaklar sağa çıkarılıp yere oturulur (teverrük). Ettehiyyâtü\'nün İbn Abbâs rivayeti okunur.',
      maliki: 'Oturuşların hepsinde teverrük yapılır. Ettehiyyâtü sünnettir; Hz. Ömer\'in öğrettiği lafız okunur.',
      hanbeli: 'Ettehiyyâtü ve salavat son oturuşta rükündür. Sabah gibi tek oturuşlu namazlarda sol ayak üzerine oturulur.',
    },
  },
  {
    baslik: '13. Selâm',
    anlat: 'Önce sağa, sonra sola başını çevirerek "Esselâmü aleyküm ve rahmetullâh" de. Namaz tamamlandı. Allah kabul etsin!',
    metin: 'selam', poz: [['oturus', 0.6], ['selam_sag', 1.6], ['selam_sol', 1.6], ['oturus', 1]], adim: 'selam',
    not: {
      hanefi: '"Selâm" sözüyle namazdan çıkmak vaciptir; iki tarafa verilir.',
      safii: 'Birinci selâm farz, ikincisi sünnettir.',
      maliki: 'Tek selâm (sağa) farzdır.',
      hanbeli: 'Farz namazda iki selâm da rükündür.',
    },
  },
  {
    baslik: 'Ek bilgi: 3 ve 4 rekâtlı namazlar',
    anlat: 'Akşam (3) ve öğle, ikindi, yatsı (4) farzlarında ikinci rekâttan sonra ilk oturuş yapılır, sadece Ettehiyyâtü okunup kalkılır. Farzların 3. ve 4. rekâtlarında sadece Fâtiha okunur. Son rekâtta son oturuş ve selâm yapılır.',
    poz: [['oturus', 2], ['kiyam', 2]], adim: 'bilgi',
    not: {
      hanefi: 'İlk oturuş vaciptir. Vitir namazı vaciptir; 3 rekât tek selâmla kılınır, 3. rekâtta Kunut duaları okunur.',
      safii: 'Sabah namazının 2. rekâtında rükûdan sonra kunut duası okumak sünnettir. Vitir sünnettir.',
      maliki: 'Sabah namazında rükûdan önce gizlice kunut okunması güzel görülür. Vitir sünnettir.',
      hanbeli: 'Kunut vitirde, rükûdan sonra okunur. Vitir sünnettir.',
    },
  },
];

// Namaz vakitleri ve rekâtlar
export const REKAT = [
  ['İmsak / Sabah', '2 sünnet · 2 farz'],
  ['Öğle', '4 ilk sünnet · 4 farz · 2 son sünnet'],
  ['İkindi', '4 sünnet · 4 farz'],
  ['Akşam', '3 farz · 2 sünnet'],
  ['Yatsı', '4 ilk sünnet · 4 farz · 2 son sünnet · 3 vitir'],
];
export const REKAT_NOT = {
  hanefi: 'Tablo Hanefî mezhebine göredir (Diyanet). Vitir vaciptir.',
  safii: 'Farzlar dört mezhepte aynıdır (2-4-4-3-4). Şâfiîlerde müekked sünnetler: sabahtan önce 2, öğleden önce ve sonra 2\'şer, akşamdan ve yatsıdan sonra 2\'şer rekâttır. Vitir sünnettir.',
  maliki: 'Farzlar dört mezhepte aynıdır. Mâlikîlerde sabahtan önceki 2 rekât (fecir) ve vitir öne çıkar; diğer nafileler menduptur.',
  hanbeli: 'Farzlar dört mezhepte aynıdır. Hanbelîlerde müekked sünnetler 10 rekâttır: sabahtan önce 2, öğleden önce ve sonra 2\'şer, akşam ve yatsıdan sonra 2\'şer. Vitir sünnettir.',
};

export const KAYNAKLAR = [
  'Diyanet İşleri Başkanlığı, İlmihal I: İman ve İbadetler',
  'Diyanet İşleri Başkanlığı, Namaz Hocası',
  'Abdurrahman el-Cezîrî, el-Fıkh ale\'l-Mezâhibi\'l-Erbaa',
  'Vehbe ez-Zuhaylî, el-Fıkhu\'l-İslâmî ve Edilletüh',
  'Vakitler: Diyanet yöntemi açıları (imsak 18°, yatsı 17°) ve temkinler; yaklaşık değerlerdir.',
  'Bu uygulama öğretim amaçlıdır. Sorularınız için: Diyanet Alo Fetva 190.',
];
