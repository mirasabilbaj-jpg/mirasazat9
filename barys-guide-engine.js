/* Local, deterministic navigation guide. All links are constrained to existing
   site routes. It never generates unsourced animal counts. */
const BarysGuideEngine = (() => {
  const getLang = lang => ['kk','ru','en'].includes(lang)?lang:'kk';
  const say = (lang,kk,ru,en) => ({kk,ru,en}[getLang(lang)]);
  const pageNames = {
    home:['Басты бет','Главная','Home'],catalog:['Жануарлар каталогы','Каталог животных','Animal Catalogue'],
    map:['Қазақстан картасы','Карта Казахстана','Habitat Map'],reserves:['Қорықтар картасы','Карта заповедников','Nature Reserves Map'],
    redbook:['Қызыл кітап','Красная книга','Red Book'],analytics:['Аналитика','Аналитика','Analytics'],
    population:['Жануарлар популяциясының динамикасы','Динамика популяций животных','Animal Population Dynamics'],
    compare:['Жануарларды салыстыру','Сравнение животных','Compare Animals'],
    table:['Динамикалық кесте','Динамическая таблица','Catalogue Table'],
    assistant:['AI ассистент','AI-ассистент','AI Assistant'],quiz:['Quiz','Викторина','Quiz'],authors:['Авторлар туралы','Об авторах','About the Authors'],
    feedback:['Кері байланыс','Обратная связь','Feedback'],links:['Қосымша құралдар','Дополнительные инструменты','Additional Tools'],videos:['Бейнороликтер','Видеоролики','Videos']
  };
  const pageRoute = {home:'index.html',catalog:'index.html',map:'map.html',reserves:'reserves.html',redbook:'redbook.html',analytics:'analytics.html',population:'analytics.html',compare:'analytics.html',table:'analytics.html',assistant:'assistant.html',quiz:'quiz.html',authors:'authors.html',feedback:'authors.html',links:'analytics.html',videos:'redbook.html'};
  const name = (a,lang)=>wildlifeKnowledge[a.id]?.names?.[getLang(lang)]||a.name;
  const pageName=(key,lang)=>say(lang,...(pageNames[key]||pageNames.home));
  const labels = {
    home:['Басты бетке өту','На главную','Open Home'],catalog:['Каталогты ашу','Открыть каталог','Open Animal Catalogue'],
    map:['Мекен ету картасы','Карта обитания','Explore Habitat Map'],
    reserves:['Қорықтар картасын ашу','Открыть карту заповедников','Explore Nature Reserves'],
    redbook:['Қызыл кітапты ашу','Открыть Красную книгу','Open Red Book'],
    analytics:['Аналитиканы ашу','Открыть аналитику','Open Analytics'],
    population:['Популяция графигін ашу','Открыть график популяции','View Population Dynamics'],
    compare:['Жануарларды салыстыру','Сравнить животных','Compare Animals'],
    table:['Кестені ашу','Открыть таблицу','Open Catalogue Table'],
    assistant:['AI ассистентке өту','Перейти к AI-ассистенту','Open AI Assistant'],
    quiz:['Quiz тестін ашу','Открыть викторину','Open Quiz'],
    authors:['Авторлар туралы','Об авторах','Meet the Authors'],
    feedback:['Кері байланыс формасын ашу','Открыть обратную связь','Open feedback form'],
    links:['Қосымша құралдарды ашу','Открыть дополнительные инструменты','Open Additional Tools'],
    videos:['Бейнороликтерді ашу','Открыть видеоролики','Watch Videos']
  };
  const action=(key,lang,a=null,b=null,extra={})=>({key,label:say(lang,...labels[key]),animal:a?.id||'',second:b?.id||'',...extra});
  const byId=id=>animals.find(a=>a.id===id);
  const norm = v=>String(v??'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[қғңөұүәіһё]/g,c=>({қ:'к',ғ:'г',ң:'н',ө:'о',ұ:'у',ү:'у',ә:'а',і:'и',һ:'х',ё:'е'}[c])).replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
  const aliases={
    'snow-leopard':['барс','ирбис','барыс','snowleopard','ounce'],'saiga':['ақбөкен','акбокен','сайга','сайгаки','киктер','киіктер','saigas','saiга','saiga'],
    wolf:['wolf','wolves','волки'],'fox':['fox','лисица','лиса'], 'brown-bear':['bear','медведь','аю','brown bear'],
    'argali':['арқар','архар','mountain sheep'],'ibex':['козерог','горный козел','тау теке'],
    'goitered-gazelle':['газель','қара құйрық','gazelle'],'kulan':['құлан','кулан','onager'],
    'golden-eagle':['беркут','golden eagle'],'caspian-seal':['итбалық','тюлень','seal','каспийский тюлень'],
    sturgeon:['осетр','осётр','sturgeon'],'flamingo':['фламинго','flamingo'],
    'steppe-tortoise':['тасбақа','черепаха','tortoise'],'gray-monitor':['варан','monitor lizard'],
    lynx:['рысь','lynx'],'maral-deer':['марал','red deer'],'great-bustard':['дрофа','bustard'],
    'dalmatian-pelican':['пеликан','pelican'],'beaver':['бобр','beaver'],'boar':['кабан','boar'],
    roe:['косуля','roe deer'],moose:['лось','elk'],musk:['кабарга'],raccoon:['raccoon dog','енотовидная собака'],
    corsac:['корсак','corsac'],badger:['борсук','badger'],weasel:['ласка','weasel'],stoat:['горностай','ermine'],
    polecat:['хорек','хорёк'],'hare':['беляк','mountain hare'],'brown-hare':['русак','brown hare'],
    marmot:['сурок','marmot','суыр'],'steppe-eagle':['steppe eagle','дала кыраны'],coot:['лысуха','coot'],
    swan:['аққу','лебедь','swan'],pallas:['манул','манул кот','pallas cat','manul'],caracal:['каракал'],
    honey:['медоед','honey badger'],jackal:['шакал','jackal'],carp:['карп','carp'],pike:['щука','pike'],
    'little-bustard':['стрепет'],quail:['перепел','quail'],shoveler:['широконоска','shoveler'],
    grebe:['чомга','grebe'],rook:['грач','rook'],porcupine:['дикобраз','porcupine'],
    'black-stork':['аист','stork'],'stone-marten':['куница','marten'],snowcock:['ұлар','улар','snowcock'],
    ibisbill:['серпоклюв'], 'white-tailed-eagle':['орлан','white tailed eagle'], 'sand-cat':['барханный кот'],
    'white-headed-duck':['савка'],spoonbill:['колпица'],lenok:['майқан','ленок','ускуч'],sable:['соболь'],
    osprey:['скопа'], 'markakol-gudgeon':['теңге балық','пескарь'], 'ustyurt-mouflon':['муфлон','urial'],
    'marbled-polecat':['перевязка'],leopard:['леопард','қабылан','persian leopard'],
    squirrel:['белка','squirrel'],'altai-pika':['пищуха','pika'],taimen:['таймень'],
    'relict-gull':['реликтовая чайка'],cormorant:['баклан','cormorant'],muskrat:['ондатра'],
    'tian-bear':['тянь шань аюы','тянь шаньский медведь'], 'turkestan-lynx':['туркестанская рысь'],
    'karatau-argali':['каратау архар'], 'grass-snake':['обыкновенный уж'], 'dice-snake':['водяной уж'],
    'dione-ratsnake':['узорчатый полоз'], 'steppe-viper':['степная гадюка'], 'pallas-ratsnake':['палласов полоз']
  };
  const skip=new Set(['about','find','where','what','how','show','open','animal','animals','population','data','information','about','the','can','please','tell','me','view','and','compare','which','map','book','red','how','many','number','where','look','бар','туралы','кайда','кайдан','малимет','акпарат','жануар','жануарлар','корсет','канша','саны','немен','калай','корек','санын','кору','кызыл','китап','карта','болим','болими','салыстыр','мен','жане','про','где','как','найти','можно','информация','информацию','животное','животных','популяция','популяцию','численность','книга','книге','карта','сравни','покажи','скажи','сколько','данные','пожалуйста','есть','мне','другой'].map(norm));
  function variants(a){
    const k=wildlifeKnowledge[a.id]?.names||{};
    const raw=[a.name,a.latin,a.id,...Object.values(k),...(aliases[a.id]||[])].filter(Boolean);
    const parts=raw.flatMap(s=>[s,...String(s).split(/[\/()]/).filter(Boolean)]);
    return [...new Set(parts.map(norm).filter(s=>s.length>=3&&!skip.has(s)))];
  }
  const catalogue=animals.map(a=>({a,terms:variants(a)}));
  function dist(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];}
  // Recognize full names before shorter overlapping names; fuzzy matching
  // only applies to non-generic words, with conservative edit distances.
  function matches(q){
    const s=norm(String(q).replace(/^\s*(?:барыс|barys|барс)\s*[,!：:]\s*/i,'')), words=s.split(' ').filter(Boolean);
    const hits=[];
    for(const {a,terms} of catalogue){
      let best=null;
      for(const term of terms){
        const ws=term.split(' ');const n=ws.length;
        for(let i=0;i+n<=words.length;i++){
          const piece=words.slice(i,i+n).join(' ');
          let score=0;
          if(piece===term)score=120+Math.min(45,term.length*2);
          else if(n===1&&term.length>=3&&piece.startsWith(term)&&piece.length-term.length<=5 && /[а-я]/u.test(piece)) score=100+term.length;
          else if(n>1&&piece.startsWith(term)&&piece.length-term.length<=4)score=110+term.length;
          else if(n>1&&term.length>=8&&Math.abs(piece.length-term.length)<=2&&ws.some((w,j)=>w.length>=3&&w===words[i+j])){
            const d=dist(term,piece); if(d<=2)score=94+Math.min(24,term.length)-d*3;
          }
          else if(n===1&&!skip.has(piece)&&term.length>=4&&piece.length>=4&&Math.abs(piece.length-term.length)<=2){
            const d=dist(term,piece);
            if(d<= (term.length>=8?2:1))score=68+term.length-d*5;
          }
          if(score&&(!best||score>best.score))best={a,start:i,end:i+n,score};
        }
      }
      if(best)hits.push(best);
    }
    hits.sort((a,b)=>b.score-a.score||a.start-b.start);
    const keep=[];
    for(const h of hits){if(keep.some(k=>h.start<k.end&&h.end>k.start))continue;keep.push(h);}
    // Ignore fuzzy noise when an unambiguous direct match already exists,
    // but keep a second plausible match when the user requests comparison.
    const comparison=/салыстыр|сравн|compare|versus|\bvs\b/.test(s);
    const direct=keep.filter(x=>x.score>=100);
    const selected=(direct.length&&!comparison?direct:keep.filter(x=>!direct.length||x.score>=100||comparison)).sort((a,b)=>a.start-b.start).slice(0,3);
    return selected.map(h=>h.a);
  }
  const pageKey=path=>({'index.html':'home','map.html':'map','reserves.html':'reserves','redbook.html':'redbook','analytics.html':'analytics','assistant.html':'assistant','quiz.html':'quiz','authors.html':'authors'}[(path.replace(/\/+$/,'').split('/').pop()||'index').replace(/(?:\.html)?$/,'.html')]||'home');
  function intent(q){
    const t=norm(q);
    if(/quiz|викторин|тест/.test(t))return 'quiz';
    if(/салыстыр|салыстыру|сравн|compare|comparison|versus|\bvs\b/.test(t))return 'compare';
    if(/популяц|попул|динамик|числен|population|numbers|how many|сколько|количеств|поголов|канша|саны|санын|санак|график|chart|trend|1970|2026|история числ/.test(t))return 'population';
    if(/кызыл кит|красн\w* книг|red book|endangered|сирек|жойыл|редкие/.test(t))return 'redbook';
    if(/корык|заповед|reserve|protected area|national park/.test(t))return 'reserves';
    if(/карта|map|мекен|тарал|обита|ареал|habitat|distribution|where.*live|кайда.*мекен|кайда.*кездес/.test(t))return 'map';
    if(/автор|резюме|author|creator|who made|who created|кто создал|ким жасады|portfolio|resume|команд|team|мирас|азат/.test(t))return 'authors';
    if(/youtube|ютуб|видео|video|бейне/.test(t))return 'videos';
    if(/косымша курал|дополнительн.*инструмент|additional tools|google|гугл|слайд|slide|сайтс|telegram|телеграм|презентац/.test(t))return 'links';
    if(/кесте|таблиц|table/.test(t))return 'table';
    if(/аи ассистент|ai assistant|ai ассистент|чат бот|чатбот|искусственн|assistant|жасанды интеллект/.test(t))return 'assistant';
    if(/аналитик|analytics|статистик/.test(t))return 'analytics';
    if(/каталог|catalog|басты бет|главн|home page|home/.test(t))return 'catalog';
    return 'general';
  }
  const hints = {
    home:['77 жануардың каталогын зерттеуге болады.','Изучите каталог 77 животных.','Explore the catalogue of 77 animals.'],
    map:['Облысты таңдап, каталогтағы жануарлардың таралуын қараңыз.','Выберите область и изучите распространение животных каталога.','Select a region to explore the catalogue’s habitat map.'],
    reserves:['Картадан 10 қорықтың бірін таңдаңыз.','Выберите один из 10 заповедников на карте.','Select one of the 10 nature reserves on the map.'],
    redbook:['Қызыл кітапты ашып, сирек жануарлардың жеке парақтарын қараңыз.','Откройте Красную книгу и изучите страницы редких животных.','Open the Red Book and explore individual pages for rare species.'],
    analytics:['Жануарларды салыстырып, 1970–2026 жылдар графигін зерттеңіз.','Сравните животных и изучите графики за 1970–2026 годы.','Compare animals and explore population charts from 1970–2026.'],
    assistant:['Жануарлар туралы толық сұрақты AI ассистентке жазыңыз.','Задайте подробный вопрос AI-ассистенту.','Ask the AI Assistant a detailed wildlife question.'],
    quiz:['Quiz бөлімінде 20 сұраққа 10 минут беріледі. Лақап атыңызды енгізіп, тестті бастаңыз.','В викторине 20 вопросов на 10 минут. Введите псевдоним и начните тест.','The Quiz includes 20 questions in 10 minutes. Enter a nickname and start.'],
    authors:['Жоба авторлары, түйіндемелері және жобалары туралы оқыңыз.','Узнайте об авторах, их резюме и проектах.','Meet the authors and explore their résumés and projects.']
  };
  function suggestions(page,lang){
    const a={home:['catalog','map','population'],map:['map','catalog','reserves'],reserves:['reserves','redbook','map'],redbook:['redbook','videos','population'],analytics:['population','compare','table'],assistant:['assistant','catalog','population'],quiz:['quiz','catalog','map'],authors:['authors','links','catalog']}[page]||['catalog','population','map'];
    return {text:say(lang,...hints[page]||hints.home),actions:a.map(k=>action(k,lang))};
  }
  function generic(key,lang){
    const txt={
      home:hints.home,catalog:hints.home,map:hints.map,reserves:hints.reserves,redbook:hints.redbook,analytics:hints.analytics,
      population:['Аналитика → «Жануарлар популяциясының динамикасы» бөлімін ашыңыз. 1970–2026 жылдарды және қажетті жануарды таңдауға болады. Жарияланған санақ, есептік баға және шартты индекс бөлек белгіленген.','Откройте «Аналитика → Динамика популяций животных». Выберите вид и год с 1970 по 2026 год. Опубликованные учёты, расчётные значения и условный индекс обозначены отдельно.','Open Analytics → Animal Population Dynamics. Select a species and a year from 1970 to 2026. Published observations, modelled values and illustrative indices are labelled separately.'],
      compare:['Аналитикадағы салыстыру кестесінде 2 немесе 3 жануар таңдап, өлшемін, қорегін, мекенін және популяциясын салыстырыңыз.','В разделе сравнения в аналитике выберите 2–3 животных и сравните размеры, рацион, обитание и популяции.','In Analytics, select 2 or 3 animals to compare their size, diet, habitat and population.'],
      table:['Аналитикада каталог кестесін ашып, іздеу мен сүзгілерді қолданыңыз.','В аналитике откройте таблицу каталога и используйте поиск и фильтры.','Open the catalogue table in Analytics and use the search and filters.'],
      assistant:hints.assistant,quiz:hints.quiz,authors:hints.authors,
      links:['Аналитикадағы Қосымша құралдар бөлімінде Google Sites, презентация және басқа жоба сілтемелері бар.','В разделе дополнительных инструментов в аналитике есть Google Sites, презентация и другие ссылки проекта.','Additional Tools in Analytics contains the Google Sites, presentation and other project links.'],
      videos:['Бейнороликтер мен YouTube арнасына сілтеме «Қызыл кітап» бетінде орналасқан.','Видеоролики и ссылка на YouTube-канал находятся на странице Красной книги.','Videos and the YouTube channel link are on the Red Book page.']
    };
    return txt[key]?{text:say(lang,...txt[key]),actions:[action(key,lang)]}:null;
  }
  function answer(q,lang,page='home',previous=[]){
    lang=getLang(lang);
    const key=intent(q), normalized=norm(q);
    let found=matches(q);
    // Follow-up context only for a clear reference to the last selected species.
    if(!found.length&&previous.length&&/\b(it|its|them|their|this|that)\b|о нем|о ней|его|ее|их|осы|онын|олардын|сол жануар|оны|ал популяц|а популяц|and the population/.test(normalized))found=previous.map(byId).filter(Boolean);
    if(!found.length&&previous.length&&['population','map','redbook','compare','reserves'].includes(key)&&(/^(ал |а |and |its |его |осы )/.test(normalized)||normalized.split(' ').length<=2))found=previous.map(byId).filter(Boolean);
    if(!found.length){
      const g=generic(key,lang);if(g)return {...g,ids:[]};
      if(/салем|саламат|привет|здравств|hello|\bhi\b|hey\b/.test(normalized))return {...suggestions(page,lang),ids:[]};
      return {text:say(lang,'Мен сайт бөлімдерін табуға көмектесемін. Жануардың атауын жазыңыз (мысалы, «Киік») немесе каталог, карта, популяция, Қызыл кітап туралы сұраңыз.','Я помогаю найти разделы сайта. Напишите название животного (например, «Сайгак») или спросите о каталоге, карте, популяции или Красной книге.','I can help you find information on this website. Enter an animal name (e.g. “saiga”) or ask about the catalogue, maps, population charts or Red Book.'),actions:suggestions(page,lang).actions,ids:[]};
    }
    const a=found[0], b=found[1], n=name(a,lang);
    const ids=found.map(a=>a.id);
    if(['authors','links','videos','analytics','quiz'].includes(key)){const g=generic(key,lang);return {...g,ids};}
    if(key==='table')return {text:say(lang,n+' туралы каталог кестесін Аналитика бөлімінде ашуға болады.','Таблицу с видом «'+n+'» можно открыть в аналитике.','Open the Analytics catalogue table for '+n+'.'),actions:[action('table',lang,a),action('catalog',lang,a)],ids};
    const cat=action('catalog',lang,a), pop=action('population',lang,a), map=action('map',lang,a);
    const extra=()=>[cat,pop,...(a.regions?.length?[map]:[]),...(a.red?[action('redbook',lang,a)]:[])];
    if(key==='compare'){
      const list=found.map(a=>name(a,lang)).join(' / ');
      return {text:say(lang, list+' — Аналитикадағы салыстыру бөлімін ашамын. Өлшем, салмақ, қорек, популяция және таралу деректерін қатар қарауға болады.',list+' — открою раздел сравнения в аналитике. Там можно сравнить размеры, массу, питание, популяции и распространение.',list+' — open the comparison section in Analytics to compare size, weight, diet, population and distribution.'),actions:[action('compare',lang,a,b),cat,pop],ids};
    }
    if(key==='population')return {text:say(lang,n+' туралы популяция графигі «Аналитика → Жануарлар популяциясының динамикасы» бөлімінде. 1970–2026 жылдардың әрқайсысын таңдауға болады. Жарияланған санақтар мен модельдік бағалар бөлек көрсетілген.', 'График для вида «'+n+'» находится в разделе «Аналитика → Динамика популяций животных». Выберите любой год с 1970 по 2026. Опубликованные учёты и модельные оценки отмечены отдельно.','The population chart for '+n+' is in Analytics → Animal Population Dynamics. You can select any year from 1970 to 2026. Published counts and modelled estimates are distinguished.'),actions:[pop,cat,...(a.regions?.length?[map]:[])],ids};
    if(key==='map'){
      const actual=a.regions?.length>0;
      return {text:actual?say(lang,n+' каталогта тіркелген өңірлерін Қазақстан картасынан көре аласыз. Алғашқы көрсетілген облысты ашып, жануар карточкасын белгілеймін. Бұл толық ғылыми таралу картасы емес.','Регионы вида «'+n+'», представленные в каталоге, можно посмотреть на карте Казахстана. Открою первую указанную область и выделю карточку. Это не исчерпывающая научная карта ареала.','Explore the catalogue-listed regions for '+n+' on the Kazakhstan Map. I will open the first listed region and highlight its animal card. This is not an exhaustive scientific range map.'):say(lang,n+' үшін каталогта нақты облыс бекітілмеген. Жануар карточкасындағы мекен сипаттамасын қараңыз.','Для вида «'+n+'» в каталоге не указан конкретный регион. Посмотрите описание среды обитания в карточке.','No specific region is assigned to '+n+' in the catalogue. See its habitat description in the animal profile.'),actions:actual?[map,cat,pop]:[cat,action('map',lang),pop],ids};
    }
    if(key==='redbook')return {text:a.red?say(lang,n+' Қызыл кітап бөлімінде бар. Жеке парағын ашып, қорғау шараларын және дереккөздерді қараңыз.','Для вида «'+n+'» есть страница в разделе Красной книги. Откройте её для информации о мерах охраны и источниках.','There is a page for '+n+' in the Red Book section. Open it to explore conservation measures and sources.'):say(lang,n+' сайттың Қызыл кітап каталогында жеке парақ ретінде белгіленбеген. Жалпы каталогтан ақпаратына өтіңіз.','Вид «'+n+'» не отмечен отдельной страницей в Красной книге сайта. Его данные доступны в общем каталоге.','The website does not mark '+n+' as a separate Red Book entry. Its information is available in the general catalogue.'),actions:a.red?[action('redbook',lang,a),cat,pop]:[cat,pop,action('redbook',lang)],ids};
    if(key==='reserves'){
      const r=(typeof BarysReserveIndex!=='undefined'?BarysReserveIndex:[]).find(r=>r.animals.includes(a.id));
      return {text:r?say(lang,n+' қорықтар картасының берілген тізімінде кездеседі. '+r.name+' қорығын ашамын. Бұл оқу жобасының тізімі.','Вид «'+n+'» есть в перечне на карте заповедников. Открою заповедник '+r.name+'. Это учебный список проекта.','The species '+n+' is listed on the reserve map. I will open '+r.name+' Reserve. This is the project’s educational list.'):say(lang,n+' үшін қорықтар тізімінде жеке байланыс көрсетілмеген. Каталог пен қорықтар картасын бөлек қарай аласыз.','Для вида «'+n+'» отдельная связь с заповедником в списке не указана. Посмотрите каталог и карту заповедников.','No reserve association is listed for '+n+'. You can explore the catalogue and the reserve map separately.'),actions:[action('reserves',lang,r?a:null,null,{reserve:r?.id||''}),cat],ids};
    }
    if(key==='assistant')return {text:say(lang,n+' туралы толық сұрақты AI ассистент бөлімінде қоюға болады.','Задайте подробный вопрос о виде «'+n+'» в разделе AI-ассистента.','Ask a detailed question about '+n+' on the AI Assistant page.'),actions:[action('assistant',lang,a),cat,pop],ids};
    return {text:say(lang,n+' туралы толық ақпаратты «Басты бет → Жануарлар каталогы» бөлімінен көре аласыз. Популяциясының 1970–2026 жылдардағы динамикасы «Аналитика → Жануарлар популяциясының динамикасы» бөлімінде орналасқан.','Подробную информацию о виде «'+n+'» найдёте в разделе «Главная → Каталог животных». Динамика популяции за 1970–2026 годы находится в разделе «Аналитика → Динамика популяций животных».','Find detailed information about '+n+' in the animal catalogue on the Home page. To explore population changes from 1970 to 2026, open Analytics → Animal Population Dynamics.'),actions:extra(),ids};
  }
  function href(item,lang){
    const key=item?.key; if(!pageRoute[key])return null;
    const p=new URLSearchParams({lang:getLang(lang),guide:key});
    for(const k of ['animal','second'])if(byId(item[k]))p.set(k,item[k]);
    if(item.reserve&&typeof BarysReserveIndex!=='undefined'&&BarysReserveIndex.some(r=>r.id===item.reserve))p.set('reserve',item.reserve);
    const hash={catalog:'#catalog',population:'#populationDynamics',compare:'#compareAnimals',table:'#table',links:'#links',redbook:'#redBookApp',videos:'#redbook-videos',map:'#map',reserves:'#reserveStage',assistant:'#chatForm',feedback:'#feedback'}[key]||'';
    return pageRoute[key]+'?'+p.toString()+hash;
  }
  return {answer,matches,intent,href,suggestions,pageKey,pageName,name,byId,say,getLang,action};
})();
