// =====================================================================
//  DİJİTAL CAMİ · Dini içerik
//  Fâtiha, İhlâs ve Bakara 201 metinleri yayımlanmış mushaf metniyle
//  (alquran.cloud, quran-simple) harf harf karşılaştırıldı.
//  Mezhep notları özettir ve bir ilim ehlince gözden geçirilmelidir.
//  Ayrıntı için ilmihale ya da Diyanet Alo Fetva 190 hattına başvurulur.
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
  veccehtu: {
    ad: 'Veccehtü (Şâfiî istiftah duası, baş kısmı)',
    ar: 'وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمٰوَاتِ وَالْأَرْضَ حَنِيفًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ',
    ok: 'Veccehtü vechiye lillezî fatares-semâvâti vel-arda hanîfen ve mâ ene minel-müşrikîn.',
    meal: 'Yüzümü, hakka yönelerek, gökleri ve yeri yaratana çevirdim; ben ortak koşanlardan değilim.',
  },
  tahiyyat_safii: {
    ad: 'Ettehiyyâtü (İbn Abbâs rivayeti)',
    ar: 'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ ۝ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ السَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰهِ',
    ok: 'Ettehiyyâtül-mübârekâtüs-salevâtüt-tayyibâtü lillâh. Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berakâtüh. Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden rasûlullâh.',
    meal: 'Mübarek selamlar, dualar ve güzel sözler Allah\'a mahsustur. Ey Peygamber! Allah\'ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bizim ve Allah\'ın salih kullarının üzerine olsun. Şahitlik ederim ki Allah\'tan başka ilah yoktur; yine şahitlik ederim ki Muhammed Allah\'ın elçisidir.',
  },
  tahiyyat_maliki: {
    ad: 'Ettehiyyâtü (Hz. Ömer rivayeti)',
    ar: 'التَّحِيَّاتُ لِلّٰهِ الزَّاكِيَاتُ لِلّٰهِ الطَّيِّبَاتُ الصَّلَوَاتُ لِلّٰهِ ۝ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ ۝ السَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ ۝ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    ok: 'Ettehiyyâtü lillâh, ezzâkiyâtü lillâh, ettayyibâtüs-salevâtü lillâh. Esselâmü aleyke eyyühen-nebiyyü ve rahmetullâhi ve berakâtüh. Esselâmü aleynâ ve alâ ibâdillâhis-sâlihîn. Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden abdühû ve rasûlüh.',
    meal: 'Selamlar Allah\'a, temiz ameller Allah\'a, güzel sözler ve dualar Allah\'a mahsustur. Ey Peygamber! Allah\'ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bizim ve Allah\'ın salih kullarının üzerine olsun. Şahitlik ederim ki Allah\'tan başka ilah yoktur; yine şahitlik ederim ki Muhammed O\'nun kulu ve elçisidir.',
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

// Mezhebe göre okunan metin: null = o adımda okunmaz
const METIN_FARK = {
  subhaneke: { safii: 'veccehtu', maliki: null },
  euzu: { maliki: null },
  celse: { hanefi: null },
  tahiyyat: { safii: 'tahiyyat_safii', maliki: 'tahiyyat_maliki' },
};
export const metinSec = (k, mezhep) => { const f = METIN_FARK[k]; return f && mezhep in f ? f[mezhep] : k; };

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

// Gusül ve teyemmüm (kısa bilgi)
export const GUSUL = {
  genel: 'Gusül (boy abdesti), cünüplük, hayız ve nifas sonrasında bütün bedeni yıkamaktır.',
  hanefi: '3 farz: ağza su vermek · burna su vermek · bütün bedeni kuru yer kalmadan yıkamak. Niyet sünnettir.',
  safii: 'Niyet etmek ve bütün bedeni yıkamak farzdır. Ağza ve burna su vermek sünnettir.',
  maliki: 'Niyet, bütün bedeni yıkamak, bedeni ovmak ve ara vermeden yıkamak farzlardandır. Ağza ve burna su vermek sünnettir.',
  hanbeli: 'Niyet gerekir; ağız ve burun dahil bütün beden yıkanır.',
};
export const TEYEMMUM = {
  genel: 'Teyemmüm, su bulunmadığında ya da kullanılamadığında temiz toprak cinsinden bir şeyle yapılır: niyet edilir, eller toprağa vurulup yüz meshedilir, sonra kollar meshedilir.',
  hanefi: 'Ellerin toprağa iki kez vurulması gerekir: ilki yüz, ikincisi dirseklerle birlikte kollar için.',
  safii: 'Ellerin toprağa iki kez vurulması gerekir: ilki yüz, ikincisi dirseklerle birlikte kollar için.',
  maliki: 'İlk vuruş farz, ikincisi sünnettir.',
  hanbeli: 'İlk vuruş farz, ikincisi sünnettir.',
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
    baslik: '3. Kıyamda eller ve açılış duası',
    anlat: 'Kıyamda ellerini mezhebine göre tut ve açılış (istiftah) duasını içinden oku. Hanefî ve Hanbelîler Sübhâneke okur.',
    metin: 'subhaneke', poz: [['bagli', 4]], adim: 'kiyam',
    not: {
      hanefi: 'Erkekler sağ elini sol elinin üzerine koyup göbek altında bağlar, kadınlar göğüs üzerinde. Sübhâneke okunur.',
      safii: 'Eller göğsün altında, göbeğin üstünde bağlanır. Sübhâneke yerine "Veccehtü vechiye..." diye başlayan istiftah duası okunur.',
      maliki: 'Mezhepte meşhur görüşe göre farz namazlarda eller yanlara salınır (bağlanmaz). Farzlarda açılış duası okunmaz.',
      hanbeli: 'Eller göbek altında bağlanır (göğüs altında bağlanacağına dair görüş de vardır). Sübhâneke okunur.',
    },
  },
  {
    baslik: '4. Eûzü-Besmele ve Fâtiha',
    anlat: 'Kıraate başla ve Fâtiha sûresini oku. Sonunda "Âmîn" de. Yalnız kılarken sabah namazında Fâtiha sesli de okunabilir.',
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
    metin: 'ruku', poz: [['bagli', 0.8], ['ref', 0.9], ['ruku', 3.6]], adim: 'ruku',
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
    metin: 'kavme', poz: [['ruku', 0.8], ['ref', 0.9], ['kiyam', 2.6]], adim: 'kavme',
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
    anlat: '"Allâhü ekber" diyerek ayağa kalk. Açılış duası tekrarlanmaz; Fâtiha ve bir sûre okunur. Ardından aynı şekilde rükû, kavme, iki secde yapılır.',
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
    anlat: 'Başını sağa çevirerek "Esselâmü aleyküm ve rahmetullâh" de; ardından sola selâm ver (Mâlikîlerde tek selâm yeterlidir). Namaz tamamlandı. Allah kabul etsin!',
    metin: 'selam', poz: [['oturus', 0.6], ['selam_sag', 1.6], ['selam_sol', 1.6], ['oturus', 1]], adim: 'selam',
    not: {
      hanefi: '"Selâm" sözüyle namazdan çıkmak vaciptir; iki tarafa verilir.',
      safii: 'Birinci selâm farz, ikincisi sünnettir.',
      maliki: 'Tek selâm farzdır; "Esselâmü aleyküm" demek yeterlidir.',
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
  'Kur\'an metinleri (Fâtiha, İhlâs, Bakara 201) yayımlanmış mushaf metniyle harf harf karşılaştırıldı.',
  'Vakitler Diyanet yöntemiyle cihazında hesaplanır. İstanbul ve Ankara\'nın 2026-2027 resmî takviminden 7 günle karşılaştırıldı; fark en çok 2 dakikadır. Oruç ve namaz için resmî takvimi esas al.',
  'Abdest ve gusül farkları, el bağlama ve imamın arkasında okuma konuları açık fetva ve ilmihal sayfalarıyla karşılaştırıldı. Diğer mezhep notları özet bilgidir ve henüz bir hoca tarafından gözden geçirilmedi.',
  'Daha fazlası için: Diyanet İlmihali (I. cilt), Diyanet Namaz Hocası, TDV İslâm Ansiklopedisi, el-Cezîrî\'nin "Dört Mezhebe Göre İslâm Fıkhı", Vehbe ez-Zuhaylî\'nin "İslâm Fıkhı Ansiklopedisi".',
  'Sorularını müftülüğe ya da Diyanet Alo Fetva 190 hattına sorabilirsin.',
];
export const UZAKTAN_NOT = 'Bu bir provadır, namazın yerine geçmez. Din İşleri Yüksek Kurulu, imamla ona uyanların aynı mekânda bulunmasını şart koşar; internetten uzaktaki imama uyarak kılınan namaz geçerli sayılmaz. Vakit namazını ayrıca kıl.';

// ---------------------------------------------------------------------
//  BİRLİKTE NAMAZ · hareket hareket plan
//  Herkes aynı planı üretir; imam yalnızca "kaçıncı hareket" bilgisini yollar.
//  Hareketlerin duruşu her kişide kendi mezhebine göre çözülür.
// ---------------------------------------------------------------------
export const VAKIT_NAMAZI = { sabah: ['Sabah', 2], ogle: ['Öğle', 4], ikindi: ['İkindi', 4], aksam: ['Akşam', 3], yatsi: ['Yatsı', 4] };
const TEKBIR = 'Allâhü ekber';
export function namazPlani(vakit) {
  const [ad, rekat] = VAKIT_NAMAZI[vakit] || VAKIT_NAMAZI.sabah, p = [];
  const ekle = (rk, baslik, bilgi, poz, sure, o = {}) => p.push({ rekat: rk, baslik, bilgi, poz, sure, ...o });
  ekle(1, 'Niyet', `Kıbleye dön ve ${ad.toLocaleLowerCase('tr')} namazının ${rekat} rekât farzına, imama uyarak niyet et.`, [['kiyam', 1]], 8, { adim: 'kiyam', soz: `${ad} namazının ${rekat} rekât farzı. Niyet edelim.` });
  ekle(1, 'İftitah tekbiri', 'İmamla birlikte ellerini kaldır, tekbir al.', [['tekbir', 1.6], ['bagli', 1]], 4.5, { adim: 'tekbir', soz: TEKBIR, metin: ['tekbir'] });
  for (let r = 1; r <= rekat; r++) {
    const sure = r <= 2;
    ekle(r, r === 1 ? 'Açılış duası ve kıraat' : `${r}. rekât: kıyam ve kıraat`, sure ? 'İmam Fâtiha ve bir sûre okur. Cemaatin ne okuyacağı mezhebe göre değişir.' : 'Farzların 3. ve 4. rekâtında yalnızca Fâtiha okunur.', [['bagli', 1]], r === 1 ? 22 : sure ? 18 : 12, { adim: 'kiraat', soz: r > 1 ? TEKBIR : '', metin: [...(r === 1 ? ['subhaneke'] : []), 'fatiha', ...(sure ? ['ihlas'] : [])] });
    ekle(r, 'Rükû', 'Ellerini dizlerine koy, sırtını düz tut; üç kez rükû tesbihi söyle.', [['ref', 0.9], ['ruku', 1]], 7, { adim: 'ruku', soz: TEKBIR, metin: ['ruku'] });
    ekle(r, 'Rükûdan doğrulmak', 'Tam doğrul ve bir an dik dur.', [['ref', 0.9], ['kiyam', 1]], 5, { adim: 'kavme', soz: 'Semiallâhü limen hamideh', metin: ['kavme'] });
    ekle(r, 'Birinci secde', 'Dizlerini, ellerini, alnını ve burnunu yere koy; üç kez secde tesbihi söyle.', [['diz', 0.8], ['secde', 1]], 7, { adim: 'secde', soz: TEKBIR, metin: ['secde'] });
    ekle(r, 'İki secde arası', 'Doğrulup kısa bir süre otur.', [['oturus', 1]], 4.5, { adim: 'celse', soz: TEKBIR, metin: ['celse'] });
    ekle(r, 'İkinci secde', 'Tekrar secdeye var; üç kez secde tesbihi söyle.', [['secde', 1]], 7, { adim: 'secde', soz: TEKBIR, metin: ['secde'] });
    if (r === 2 && rekat > 2) ekle(r, 'İlk oturuş', 'Yalnızca Ettehiyyâtü okunur, sonra ayağa kalkılır.', [['oturus', 1]], 14, { adim: 'ilkoturus', soz: TEKBIR, metin: ['tahiyyat'] });
  }
  ekle(rekat, 'Son oturuş', 'Ettehiyyâtü, salavat duaları ve Rabbenâ âtinâ okunur.', [['oturus', 1]], 26, { adim: 'oturus', soz: TEKBIR, metin: ['tahiyyat', 'salli', 'barik', 'rabbena'] });
  ekle(rekat, 'Sağa selâm', 'Başını sağa çevir.', [['selam_sag', 1]], 4.5, { adim: 'selam', soz: 'Esselâmü aleyküm ve rahmetullâh', metin: ['selam'] });
  ekle(rekat, 'Sola selâm', 'Başını sola çevir. Mâlikîlerde birinci selâm yeterlidir.', [['selam_sol', 1]], 4.5, { adim: 'selam', soz: 'Esselâmü aleyküm ve rahmetullâh', metin: ['selam'] });
  return { ad, rekat, adimlar: p };
}

// İmama uyan kişinin farkları (birlikte namaz panelinde gösterilir)
export const CEMAAT_NOT = {
  kiraat: {
    hanefi: 'İmama uyan kişi Fâtiha ve sûre okumaz, dinler.',
    safii: 'İmama uyan kişi de Fâtiha\'yı içinden okur.',
    maliki: 'Sesli okunan namazlarda imama uyan okumaz, dinler; sessiz okunanlarda okuması uygundur.',
    hanbeli: 'Sesli okunan namazlarda imama uyan dinler; sessiz okunanlarda okuması uygundur.',
  },
  kavme: NAMAZ.find(a => a.adim === 'kavme').not,
  ruku: NAMAZ.find(a => a.adim === 'ruku').not,
  celse: NAMAZ.find(a => a.adim === 'celse').not,
  oturus: NAMAZ.find(a => a.adim === 'oturus').not,
  tekbir: NAMAZ.find(a => a.adim === 'tekbir').not,
};
