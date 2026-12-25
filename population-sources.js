/* National series and historical reference points. Published count estimates,
   not measurements of every individual. Regional data in knowledge.js remain separate. */
const WildlifePopulationSources = (() => {
  const national = "https://stat.gov.kz/upload/iblock/6b9/ly60el3sepder9o0a1g8pie6xvn1y0xa/%D0%A1-05-%D0%93%20%28%D0%BA%D0%B0%D0%B7%29.pdf#page=132";
  const historical = "https://www.cbd.int/doc/world/kz/kz-nr-05-en.pdf#page=50";
  const sdg = "https://stat.gov.kz/upload/medialibrary/e97/j3rtg21xu4ges5bdtyswd4iacwwqmen/SDG%202015-2019.pdf#page=150";
  const saigaStudy = "https://doi.org/10.1051/bioconf/202410004004";
  const sources = {};
  const add = (id, years, values, source, note, type='published',scope='Қазақстан',unit='дарақ') => {
    (sources[id] ||= []).push({scope,years,values,unit,source,note,type});
  };
  const nationalSeries = {
    'snow-leopard':[170,180,183,189,189],
    'kulan':[4337,4413,4493,4614,4702],
    'goitered-gazelle':[14894,15089,15411,15585,16122],
    'argali':[18863,19730,20316,21182,21586],
    'tian-bear':[599,489,503],
    'marbled-polecat':[77,32,43],
    'turkestan-lynx':[177,359,362],
    'ustyurt-mouflon':[2412,3301,3605,3829,3982],
    'karatau-argali':[711,747,763,867,916],
    'porcupine':[113,247,263],
    'dalmatian-pelican':[3042,3079,3095],
    'saiga':[842000,1318000,1915000,2833600,3978000]
  };
  for(const [id,values] of Object.entries(nationalSeries))
    add(id,values.map((_,i)=>2021+i),values,national,id==='argali'?'Ұлттық статистика бюросы, 11.4-кесте; арқар кіші түрлерінің жиыны.':'Ұлттық статистика бюросы, 11.4-кесте.');
  for(const [id,values] of Object.entries({'stone-marten':[910,923],'pallas':[30,35]}))
    add(id,[2022,2023],values,national,'Ұлттық статистика бюросы, 11.4-кесте.');
  for(const [id,values] of Object.entries({
    'goitered-gazelle':[12054,12100,12623,12888],
    'kulan':[2477,2500,2920,3222],
    'argali':[13246,13597,13872,14525]
  }))add(id,[2010,2011,2012,2013],values,historical,'Биологиялық әртүрлілік туралы конвенция: Қазақстанның бесінші ұлттық баяндамасы.');
  for(const [id,values] of Object.entries({
    'goitered-gazelle':[13197,13218,13727,14055,14391],
    'kulan':[3595,3807,3984,4103,4197],
    'argali':[15710,15979,16802,16980,17954]
  }))add(id,[2015,2016,2017,2018,2019],values,sdg,'Ұлттық статистика бюросы, Тұрақты даму мақсаттарының статистикасы, 2015–2019.');
  add('saiga',[2000,2005,2010,2015,2019],[148500,39600,89600,295470,334400],saigaStudy,'BIO Web of Conferences, 2024. Тарихи популяция кестесі; әр дереккөздегі санақ әдісі өзгеше болуы мүмкін.');
  add('saiga',[2026],[4689000],"https://www.gov.kz/org/ecogeo/press/media/details/90541?lang=kk",'Экология және табиғи ресурстар министрлігі, 2026 жылғы көктемгі әуе санағы.');
  add('snow-leopard',[2000],[105],"https://www.iacoos.kz/news-detail?id=131&lang=en",'2000-жылдардың басындағы 100–110 бағасының ортасы; дәл 2000 жылғы жеке санақ емес.','baseline');
  // Historical sources: national reports, regional studies and period estimates kept separate.
  const yearRange=(start,end)=>Array.from({length:end-start+1},(_,i)=>start+i);
  const traffic='https://www.traffic.org/site/assets/files/4118/saiga_antelope_trade.pdf#page=19';
  const cms='https://www.cms.int/sites/default/files/document/unep-cms_saiga_mos4_outcome2_sustainable-use-saiga-antelopes_e__0.pdf#page=75';
  const report24='https://www.gov.kz/api/v1/public/assets/2024/8/22/37602ad2173112d8ee48d4b4f7656119_original.7044666.pdf#page=99';
  const saigaCMS='https://saiga.cms.int/sites/default/files/document/2025-11/Kazakhstan%2011_03_25-1_0.pdf#page=2';
  const cbd5='https://www.cbd.int/doc/world/kz/kz-nr-05-en.pdf#page=47';
  const cbd6='https://www.cbd.int/doc/nr/nr-06/kz-nr-06-ru.pdf#page=101';
  const bns23='https://stat.gov.kz/upload/iblock/308/t8fd1lqkz090rjjg860nwjs2tiueamun/%D0%A1-05-%D0%93-2019-2023%20%28%D1%80%D1%83%D1%81%29.pdf#page=136';
  const gov20='https://www.gov.kz/api/v1/public/assets/2022/1/21/195d4245b75123a2c2aecce3ed1ccb39_original.38998496.pdf#page=97';
  const rareGov='https://primeminister.kz/ru/news/v-pravitelstve-rassmotreny-voprosy-zashchity-redkikh-i-nakhodyashchikhsya-pod-ugrozoy-ischeznoveniya-vidov-zhivotnykh-uvelichena-chislennost-tugaynogo-olenya-kulana-arkhara-dzheyrana-29484';
  add('saiga',[1971],[1100000],'https://factcheck.kz/articles/pravda-li-chislennost-saygakov-v-kazahstane-prevysila-pogolove-respubliki-pri-sssr','1971 жылғы тарихи жарияланымға сілтеме жасайтын дерек; дөңгелектелген баға.');
  add('saiga',[1974],[1200000],'https://www.gov.kz/memleket/entities/forest/press/news/details/1018871?lang=ru','Орман шаруашылығы және жануарлар дүниесі комитеті: 1974 жылғы 1,2 млн дарақ.');
  add('saiga',[1991,1992,1993,1994,2001,2003,2004,2005,2006],[825000,927000,976000,810000,80000,21207,30775,39616,47300],traffic,'TRAFFIC тарихи кестесі. 2003 жылғы жиынтық толық қамтылмауы мүмкін; санақ әдістері әр жылда бірдей емес.');
  add('saiga',[1998],[570000],'https://portals.iucn.org/library/efiles/documents/2001-024.pdf#page=146','IUCN, 1998 жылғы тарихи бағалау.');
  add('saiga',[2010,2011],[85500,102000],historical,'CBD бесінші ұлттық баяндама, әуе санағы.');
  add('saiga',yearRange(2012,2019),[137500,187000,256700,295470,108300,152600,215100,334400],report24,'Ресми ұлттық есеп, әуе санақтары. 2015 жылғы жаппай қырылудан кейін 2016 жылғы есеп төмендеді.');
  add('saiga',yearRange(1980,1996),[400000,470000,480000,440000,340000,400000,250000,300000,368000,323000,361000,357000,375000,510000,282000,212000,248000],cms,'CMS: Бетпақдала популяциясының тарихи деректері.', 'published','Бетпақдала популяциясы');
  add('saiga',yearRange(1998,2019),[60000,64000,15000,12000,4000,1800,6900,9943,18600,22800,29252,45196,53441,78019,110000,155200,216000,242500,36200,51700,76400,111500],cms,'CMS: Бетпақдала популяциясы, әр жылдағы санақ.', 'published','Бетпақдала популяциясы');
  add('saiga',[2021,2022,2023,2024],[285000,489000,745300,1150000],saigaCMS,'Қазақстанның CMS-ке ұсынған санағы; дөңгелектелген сандар.', 'published','Бетпақдала популяциясы');
  for(const [name,hist,late,recent] of [
    ['Жайық популяциясы',[236000,298000,250000,274000],[20900,26400,39000,51700,70200,98200,135000,217000],[545000,801000,1130000,1620000]],
    ['Үстірт популяциясы',[232000,254000,216000,254000],[6500,5400,1700,1300,1900,2700,3700,5900],[12000,28000,39700,63600]]
  ]){
    add('saiga',yearRange(1991,1994),hist,traffic,'TRAFFIC, жеке популяцияның тарихи деректері.','published',name);
    add('saiga',yearRange(2012,2019),late,report24,'Ұлттық баяндамадағы жеке популяцияның санағы.','published',name);
    add('saiga',yearRange(2021,2024),recent,saigaCMS,'Қазақстан, CMS; дөңгелектелген әуе санағы.','published',name);
  }
  add('snow-leopard',[1980,1990],['180–200','80–100'],'https://www.zakon.kz/obshestvo/6460244-skolko-snezhnykh-barsov-ostalos-v-kazakhstane.html','Министрдің тарихи бағалары: 1980-жылдардың және 1990-жылдардың басы, графикте кезеңнің басы белгіленді.','baseline');
  add('snow-leopard',[2010],['110–130'],'https://www.gov.kz/org/forest/press/news/details/447659?lang=ru','2010-жылдардың басындағы бағалау диапазоны, бір жылдық санақ емес.','baseline');
  add('wolf',[1975],['30000–32000'],'https://besjournals.onlinelibrary.wiley.com/doi/10.1002/pan3.70001','People and Nature ғылыми мақаласы: тарихи 1970-жылдар бағасы; 1975 — кезеңді көрсету үшін.','baseline');
  add('wolf',[2010,2018,2023],[26000,13000,15000],'https://besjournals.onlinelibrary.wiley.com/doi/10.1002/pan3.70001','Ғылыми мақаладағы Қазақстан бойынша шамамен алынған популяция мәндері.');
  const older={
    boar:[18377,19458,20981,23451,27169,29061],musk:[400,351,376,378,466,485],
    'maral-deer':[8234,7930,8486,9312,10771,10860],roe:[62420,61104,60477,65110,69323,74025],
    moose:[2717,2768,2443,2816,3627,4354],ibex:[16207,18903,19002,20763,16688,16773],
    'brown-bear':[1558,1567,1539,1610,1859,2199],sable:[5412,5906,5378,4158,6000,7351],
    polecat:[90006,88433,120542,112959,122014,131367],stoat:[19968,26523,28605,30597,35288,34642],
    badger:[50726,55822,48596,57945,64474,65863],lynx:[636,785,545,800,735,834],
    fox:[140291,131251,129649,139132,137475,155328],corsac:[56551,51837,50434,55678,55196,58389],
    raccoon:[663,946,1222,1377,1608,1533],squirrel:[26830,22948,11779,12217,13659,14974],
    muskrat:[744081,546673,273963,216501,264604,324278],beaver:[2692,2831,3022,3194,2651,2853],
    coot:[7234867,2750766,2625766,2535563,2410045,2449609],quail:[369698,363120,289782,312536,365157,400892]
  };
  for(const [id,values] of Object.entries(older))add(id,yearRange(2008,2013),values,cbd5,'CBD бесінші ұлттық баяндама: аңшылық шаруашылықтардың есептері және бағалары; әдістер жыл сайын өзгеруі мүмкін.');
  const newer={
    'maral-deer':[10860,11179,12496,8599],moose:[4354,4646,4637,4969],ibex:[16773,20861,20323,12733],
    roe:[74025,78051,88364,76986],boar:[29061,35052,32740,34113],'brown-bear':[2199,2230,2017,2206],
    lynx:[834,947,727,970],beaver:[2853,4507,3324,3952],sable:[7351,7740,7386,8684],
    badger:[65863,70118,71657,66902],polecat:[131367,140594,97899,109990],stoat:[34642,37076,36038,32269],
    squirrel:[14974,26808,32952,26854],muskrat:[324278,319507,186841,163312],fox:[155328,154622,120078,110505],
    corsac:[58389,58218,45522,47535],quail:[400892,411247,318651,253459],coot:[2449609,2275663,2521482,2113891],
    musk:[494,445,441,450]
  };
  for(const [id,values] of Object.entries(newer))add(id,yearRange(2014,2017),values,cbd6,'CBD алтыншы ұлттық баяндама, 2014–2017 кестесі. Әдіс пен есеп көлемі әр кезеңде бірдей болмауы мүмкін.');
  add('raccoon',[2016,2017],[801,1348],cbd6,'CBD алтыншы ұлттық баяндама.');
  add('snowcock',yearRange(2008,2013),[4165,4389,4451,4619,5483,3428],cbd5,'CBD бесінші ұлттық баяндама; ұларлар тобы, тек Гималай ұларының саны емес.','published','Қазақстан — ұларлар тобы');
  for(const id of ['hare','brown-hare']){
    add(id,yearRange(2008,2013),[1030129,1046747,805278,804742,866733,861147],cbd5,'Қояндардың барлық түрлерінің жиынтық саны; таңдалған түрдің жеке популяциясы емес.','published','Қазақстан — қояндардың барлық түрлері');
    add(id,yearRange(2014,2017),[861147,896849,1250016,791643],cbd6,'Қояндардың барлық түрлерінің жиынтық саны.','published','Қазақстан — қояндардың барлық түрлері');
  }
  add('marmot',yearRange(2008,2013),[1989133,2066239,1730420,1673265,1783331,1582401],cbd5,'Барлық суыр түрлерінің жиынтығы, жеке түр емес.','published','Қазақстан — суырлардың барлық түрлері');
  add('marmot',yearRange(2014,2017),[1582401,1707632,1567330,1748558],cbd6,'Барлық суыр түрлерінің жиынтығы.','published','Қазақстан — суырлардың барлық түрлері');
  for(const [id,y2005,y2014,y2020] of [['kulan',1112,3420,4255],['argali',8835,14737,18465],['goitered-gazelle',12500,12994,14656]]){
    add(id,[2005],[y2005],rareGov,'Үкіметтің сирек түрлерді қорғау туралы хабарламасындағы тарихи салыстыру.');
    add(id,[2014],[y2014],cbd6,'CBD алтыншы ұлттық баяндамадағы сирек түрлердің саны.');
    add(id,[2020],[y2020],bns23,'Ұлттық статистика бюросы, 2019–2023 жинағы.');
  }
  add('kulan',[2007],[2000],'https://zool.kz/wp-content/uploads/2021/02/red-data-book-rk_v1_1_2010.pdf#page=264','Қазақстанның Қызыл кітабындағы шамамен алынған жалпы саны.');
  add('kulan',[1982],[280],'https://zool.kz/wp-content/uploads/2021/02/red-data-book-rk_v1_1_2010.pdf#page=264','Қызыл кітап: Барсакелмес популяциясы.','published','Барсакелмес қорығы');
  add('kulan',[2003,2004,2005,2007,2008,2021],[667,768,1118,1589,1763,3607],'https://altynemel.kz/index.php/en/about-the-park/animals/mammals','Алтын-Емел ұлттық паркінің тарихы, парк аумағындағы құландар.','published','Алтын-Емел ұлттық паркі');
  add('goitered-gazelle',[1979],[10000],'https://portals.iucn.org/library/efiles/documents/2001-024.pdf','1970-жылдардың аяғындағы шамамен алынған баға; 1979 — кезеңнің шартты белгісі.','baseline');
  add('goitered-gazelle',[1999],['30000–50000'],'https://www.adilet.zan.kz/rus/docs/P050000267_','1990-жылдардың аяғындағы бағалау диапазоны; 1999 — кезеңнің шартты белгісі.','baseline');
  for(const [id,values] of Object.entries({
    boar:[32740,34017,38567,42896,41323],'maral-deer':[12496,8161,14180,14486,11586],
    roe:[88364,76234,84467,86888,85388],moose:[4637,4805,5665,5677,6051],ibex:[20323,13069,23488,23963,16364]
  }))add(id,yearRange(2016,2020),values,gov20,'2016–2020 мемлекеттік баяндама. 2016–2017 мәндері CBD есебінен өзгеше болса, осы кейінгі дерек қолданылды.');
  const sealHist='https://iucn-csg.org/wp-content/uploads/2024/07/mmh2014_vol2pdf.pdf#page=283';
  const sealNow='https://www.ncoc.kz/download/public/publications/ncoc/2024_Assessment_of_the_Caspian_Seal_abundance_and_fertility_in_the.pdf#page=58';
  add('caspian-seal',[1973,1989],[600000,470000],sealHist,'Каспий теңізінің толық популяциясына жасалған тарихи бағалау.','published','Каспий теңізі — жалпы бағалау');
  add('caspian-seal',[2012,2020,2021,2022,2023,2024],[268800,282320,302030,311380,259870,278000],sealNow,'NCOC зерттеуінің жалпы популяцияға бағалауы; тарихи бағалармен әдіснамасы бірдей емес.','published','Каспий теңізі — жалпы бағалау');
  const sealIce='https://www.ncoc.kz/public/publications/ncoc/NCOC_full_eng.pdf#page=221';
  add('caspian-seal',yearRange(2005,2012),[96966,67019,49540,40870,89720,22772,83710,88564],sealIce,'Қысқы маусымда мұз үстінде есептелген итбалықтар; бүкіл Каспий саны емес.','published','Каспийдің Қазақстан секторындағы қыстағы санақ');
  add('white-tailed-eagle',yearRange(2005,2012),[3144,2073,680,1268,1120,544,1831,2469],sealIce,'Каспий мұзында есептелген құстар; ұлттық популяция емес.','published','Каспий мұзындағы маусымдық есеп');
  const flamingo='https://sciup.org/ornitofauna-teniz-korgalzhynskogo-regiona-centralnyj-kazahstan-140157006';
  add('flamingo',[1979],[61000],'https://zool.kz/wp-content/uploads/2020/01/2012-konferencziya-80-let-inst_zool_rk.pdf#page=265','Теңіз көлінде 1979 жылы есептелген ересек қоқиқаздар.','published','Теңіз–Қорғалжын');
  add('flamingo',[1982,1997],['50000–70000','10000–20000'],flamingo,'1980-жылдардың басы және 1988–2006 аралығындағы орташа бағалау диапазоны. Нүктелер кезеңді ғана білдіреді.','baseline','Теңіз–Қорғалжын');
  add('flamingo',[2007,2008,2009,2010,2013,2014,2015,2016],[35000,48000,34000,25000,25000,50000,18000,18000],flamingo,'Теңіз–Қорғалжын орнитофаунасы: жарияланған маусымдық бағалар.','published','Теңіз–Қорғалжын');
  add('relict-gull',[1977,2001],[1200,94],'https://dlib.si/stream/URN%3ANBN%3ASI%3ADOC-M8YZ70T8/363ce8b8-a0fd-48a5-a49b-678c68ea1843/PDF#page=3','Алакөлдегі ұялайтын жұптар, дарақ саны емес.','published','Алакөл — ұялайтын жұптар','жұп');
  add('relict-gull',[2023,2024],[3,5],'https://wild-life.kz/en/reliktovaja-chajka/','Алакөл қорығындағы ұялайтын жұптар.','published','Алакөл — ұялайтын жұптар','жұп');
  const eagle='https://www.brcc.kz/en/projects-and-plans/eagles-of-the-palearctic/eagles-of-the-palearctic-abstracts-s2_247-252_pulikova/';
  add('steppe-eagle',[2018],['20950–31570'],eagle,'Қазақстанда ұялайтын жұптардың бағаланған диапазоны.','published','Қазақстан — ұялайтын жұптар','жұп');
  add('steppe-eagle',[2006,2023],['12273–29566','10000–25000'],eagle,'Батыс Қазақстандағы ұялайтын топқа жасалған бағалау; дарақ емес, жұп.','published','Батыс Қазақстан — ұялайтын жұптар','жұп');
  add('great-bustard',[1993,2015],['0–300','100–1000'],'https://doi.org/10.1017/S095927092200003X','1990–1996 және 2014–2016 кезеңдерінің әдебиеттегі диапазондары; нақты үрдіс белгісіз, жылдар кезеңнің ортасын білдіреді.','baseline','Қазақстан — кезеңдік бағалау');

  const duck='https://backend.selevinia.kz/storage/archives_files/6LQlXx2VjwtrwS9BcsulxzgoC35WqXuGAMafacmT.pdf#page=171';
  add('white-headed-duck',[1970,1973,1974,1975,1976,1977,1978],[30,500,500,500,500,500,500],duck,'Selevinia, 2009, 2-кесте; 1973–1978 жылдары шамамен 500 жұп жыл сайын.','published','Теңіз–Қорғалжын — ұялайтын жұптар','жұп');
  add('white-headed-duck',yearRange(1998,2009),[800,1702,1388,1711,4564,1210,1815,2190,2200,4670,2594,1120],duck,'Selevinia, 2009, 2-кесте: жаздың соңы мен күздегі топталу санағы, өңірлік толық популяция емес.','published','Теңіз–Қорғалжын — маусымдық топталу');
  const karaganda='https://tehranconvention.org/system/files/kazakhstan/ndsos_2016_ru_2.pdf#page=336';
  for(const [id,values] of Object.entries({
    argali:[6460,6528,6852,6900],roe:[4666,4310,5510,5323],'maral-deer':[157,155,183,214],wolf:[2064,1886,1731,1255],
    moose:[225,210,221,237],boar:[3925,5694,5424,6147],lynx:[47,48,52,52],fox:[23358,22626,22722,22986],
    corsac:[8955,9086,7878,8077],badger:[9607,19184,19259,24005],'brown-hare':[135755,128823,128414,141320],
    hare:[58787,31291,55941,59401],marmot:[755767,820390,795956,748046],muskrat:[5127,26177,25966,7601],
    stoat:[19187,19397,19440,21215],polecat:[64382,63020,59534,64554],squirrel:[390,401,412,420],coot:[263797,552047,745433,575813],
    quail:[44946,66158,56845,59546]
  }))add(id,yearRange(2013,2016),values,karaganda,'Қазақстанның 2016 жылғы экологиялық жағдай туралы баяндамасы, 12.8.4–12.8.5 кестелері. Өңір шекарасы 2016 жылға сәйкес.','published','Қарағанды облысы (2016 жылғы шекара)');

  // The official rare-species register records counts, not necessarily exhaustive
  // nation-wide biological estimates (particularly for migratory birds).
  const bnsBirds='https://stat.gov.kz/upload/iblock/308/t8fd1lqkz090rjjg860nwjs2tiueamun/%D0%A1-05-%D0%93-2019-2023%20%28%D1%80%D1%83%D1%81%29.pdf#page=135';
  for(const [id,values] of Object.entries({
    swan:[3269,3274,3281,3413],spoonbill:[269,240,246,264],'black-stork':[269,269,273,288],
    osprey:[57,52,56,58],flamingo:[4958,4965,4984,5011],'white-headed-duck':[8527,8532,8541,8552],
    'steppe-eagle':[504,148,151,143],'golden-eagle':[377,383,387,390],
    'white-tailed-eagle':[119,131,138,141],'great-bustard':[435,430,445,453],'little-bustard':[956,1050,1090,1096],
    'dalmatian-pelican':[4384,3042,3079,3095]
  }))add(id,[2019,2021,2022,2023],values,bnsBirds,'Ұлттық статистика бюросының тіркелген сирек түрлер туралы 11.4-кестесі; толық биологиялық популяцияны міндетті түрде қамтымайды. 2020 мәні жарияланбаған.','published','Қазақстан — ресми тіркелген есеп');
  add('ibisbill',[2021,2022,2023],[16,19,21],bnsBirds,'Ұлттық статистика бюросы, 11.4-кесте; тіркелген дарақтар.','published','Қазақстан — ресми тіркелген есеп');
  add('ustyurt-mouflon',[2019,2020],[2100,2374],bns23,'Ұлттық статистика бюросы, 2019–2023 жинағы.');
  add('karatau-argali',[2019,2020],[643,657],bns23,'Ұлттық статистика бюросы, 2019–2023 жинағы.');
  add('porcupine',[2019],[112],bns23,'Ұлттық статистика бюросы, 2019–2023 жинағы.');
  return sources;
})();
