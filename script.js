
const $ = (id) => document.getElementById(id);
const page = Number(document.body.dataset.page || 0);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cats = [...new Set(animals.map(a => a.category))];
const animalsById = Object.fromEntries(animals.map(a => [a.id, a]));

function getFilteredAnimals(source = animals){
  const q = ($('search')?.value || '').toLowerCase().trim();
  const cat = $('category')?.value || '';
  return source.filter(a => {
    const matchText = (a.name + ' ' + a.latin + ' ' + a.summary + ' ' + (wildlifeKnowledge[a.id]?.names?.ru || '') + ' ' + (wildlifeKnowledge[a.id]?.names?.en || '') + ' ' + (a.reserveNames||[]).join(' ')).toLowerCase();
    return (!q || matchText.includes(q)) && (!cat || a.category === cat);
  });
}

function setupControls(render){
  if($('category')) $('category').innerHTML = '<option value="">Барлық категориялар</option>' + cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
  if($('search')) $('search').addEventListener('input', render);
  if($('category')) $('category').addEventListener('change', render);
  render();
}

function renderCards(list, target = $('cards')){
  if(!target) return;
  target.innerHTML = list.map(a => `
    <button class="animal" data-id="${esc(a.id)}" aria-label="${esc(a.name)} туралы толық оқу">
      <div class="thumb">${a.image ? `<img loading="lazy" src="${esc(a.image)}" alt="${esc(a.name)}">` : `<div class="no-photo">Сурет әзірге жоқ</div>`}</div>
      <div class="body">
        <h3>${esc(a.name)}</h3>
        <small>${esc(a.latin)}</small>
        <p>${esc(a.summary)}</p>
        ${a.red ? '<span class="tag">Қызыл кітап</span>' : ''}
      </div>
    </button>
  `).join('') || '<p>Бұл сүзгі бойынша жануар табылмады.</p>';
  target.querySelectorAll('.animal').forEach(btn => btn.onclick = () => showDetail(animalsById[btn.dataset.id]));
}

function renderEncyclopedia(a){const k=wildlifeKnowledge[a.id];const st=k.statistics;return `<section class="encyclopedia-profile"><h3>Кеңейтілген энциклопедия · ${k.wordCount} сөз</h3>${k.article.split('\n\n').map(v=>`<p>${esc(v)}</p>`).join('')}<h3>Санақ деректері</h3>${st.series.map(r=>`<div class="profile-stat"><strong>${esc(r.scope)}</strong><p>${r.years.map((y,i)=>`${y}: ${esc(String(r.values[i]))} дарақ`).join(' · ')}</p><p class="muted">${esc(r.note)}</p><a href="${esc(r.source)}" target="_blank" rel="noopener">Дереккөз ↗</a></div>`).join('')||'<p>Жаңа расталған санақ қатары енгізілмеген.</p>'}<p class="muted">${esc(k.articleNote)}</p></section>`;}
function showDetail(a){
  if(!$('detailBody')) return;
  $('detailBody').innerHTML = `
    <div class="dialog-grid">
      <div>${a.image ? `<img loading="lazy" src="${esc(a.image)}" alt="${esc(a.name)}">` : `<div class="no-photo">Сурет әзірге жоқ</div>`}</div>
      <div class="dialog-content">
        <h2>${esc(a.name)}</h2>
        <p><em>${esc(a.latin)}</em></p>
        <p><strong>Категориясы:</strong> ${esc(a.category)}</p>
        <p><strong>Мекені:</strong> ${esc(a.habitat)}</p>
        <p><strong>Қорегі:</strong> ${esc(a.food)}</p>
        <p><strong>Мәртебесі:</strong> ${esc(a.status)}</p>
        ${WildlifeI18n.lang!=='kk'?`<div class="language-profile"><p>${esc(WildlifeI18n.stats(a)).replace(/\n/g,'<br>')}</p><p>${esc(WildlifeI18n.originalNote)}</p></div>`:''}${renderEncyclopedia(a)}<h3>${a.facts.length} қызықты факт</h3><ol class="fact-list">${a.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ol>
        ${Object.entries(wildlifeKnowledge[a.id].sections).map(([h,v])=>`<h3>${esc(h)}</h3><p>${esc(v)}</p>`).join('')}<p><strong>Қысқаша:</strong> ${esc(a.summary)}</p><p class="muted">${esc(a.biologyNote)}</p><p><strong>Қорықтар тізіміндегі байланыс:</strong> ${esc((a.reserveNames||[]).join(', ') || 'көрсетілмеген')}</p><h3>Дерек іздеу және мәртебе сілтемелері</h3><ul>${[...new Set([...(wildlifeKnowledge[a.id].checkedReferences||[]),...(wildlifeKnowledge[a.id].references||[])])].map((u,i)=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">Сілтеме ${i+1} ↗</a></li>`).join('')}</ul>
        <div><strong>Кездесетін өңірлер:</strong><br>${a.regions.map(i => `<a class="region-pill" href="${esc(a.sources[i])}" target="_blank" rel="noopener">${esc(regions[i])} ↗</a>`).join(' ') || 'Өңірі әлі расталмаған'}</div>
      </div>
    </div>`;
  $('detail').showModal();
}
if($('close')) $('close').onclick = () => $('detail').close();

function initHome(){
  setupControls(() => renderCards(getFilteredAnimals()));
}

function initMap(){
 const map=$('map'), select=$('region'), back=$('mapBack');
 map.innerHTML=`<div id="mapWrap" class="atlas"><svg viewBox="0 0 900 600" aria-label="Қазақстан облыстары"><g id="atlasBase"><image id="atlasBackground" width="900" height="600"/>${mapShapes.map((d,i)=>`<path d="${d}" class="atlas-area" tabindex="0" role="button" data-region="${i}" aria-label="${esc(regions[i])}"><title>${esc(regions[i])}</title></path>`).join('')}</g><g id="atlasFocus" aria-hidden="true"></g></svg></div>`;
 const wrap=$('mapWrap'), layer=$('atlasFocus'), base=$('atlasBase'), paths=[...base.querySelectorAll('path')];
 const bg=$('atlasBackground'), src=map.dataset.mapImage; if(src){bg.setAttribute('href',src);bg.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',src);}
 let active=-1, animation=null;
 select.innerHTML='<option value="">Барлық облыстар</option>'+regions.map((r,i)=>`<option value="${i}">${esc(r)}</option>`).join('');
 function reset(){if(animation)animation.cancel();active=-1;wrap.classList.remove('focused');layer.innerHTML='';layer.removeAttribute('transform');select.value='';back.hidden=true;paths.forEach(x=>{x.setAttribute('tabindex','0');x.setAttribute('aria-disabled','false')});$('regionTitle').textContent='Қазақстан';$('regionCount').textContent='17 облыс';$('regionLead').textContent='Картадан облысты таңдаңыз.';$('cards').innerHTML='';}
 function pick(i){if(!Number.isInteger(i)||!paths[i])return;if(animation)animation.cancel();active=i;select.value=String(i);back.hidden=false;paths.forEach(x=>{x.setAttribute('tabindex','-1');x.setAttribute('aria-disabled','true')});
 const d=mapShapes[i], b=paths[i].getBBox(), scale=Math.min(720/b.width,430/b.height), tx=450-scale*(b.x+b.width/2),ty=290-scale*(b.y+b.height/2);
 layer.innerHTML=`<path d="${d}" fill="${mapColors[i]}" stroke="#23483c" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><text x="${b.x+b.width/2}" y="${b.y+b.height/2}" text-anchor="middle" dominant-baseline="middle" font-size="${17/scale}" fill="#12372d" font-weight="800" stroke="white" stroke-width="${2/scale}" paint-order="stroke">${esc(regions[i])}</text>`;
 layer.style.transformOrigin='0 0';layer.style.transform=`translate(${tx}px,${ty}px) scale(${scale})`;wrap.classList.add('focused');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animation=layer.animate([{transform:'translate(0px,0px) scale(1)'},{transform:`translate(${tx}px,${ty}px) scale(${scale})`}],{duration:750,easing:'cubic-bezier(.22,.8,.25,1)'});
 const list=animals.filter(a=>a.regions.includes(i));$('regionTitle').textContent=regions[i]+' облысы';$('regionCount').textContent=`${list.length} каталогтағы түр`;$('regionLead').textContent='Тек осы өңірге тіркелген каталог түрлері. Толық фауна тізімі емес.';renderCards(list);}
 paths.forEach((el,i)=>{el.onclick=()=>{if(active<0)pick(i)};el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}});select.onchange=()=>select.value===''?reset():pick(Number(select.value));back.onclick=()=>{const previous=active;reset();if(previous>=0)paths[previous].focus({preventScroll:true})};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active>=0&&!$('detail').open)reset()});reset();
}

function initRedbook(){
 const red=animals.filter(a=>a.red && conservation[a.id]); let i=0, opened=false;
 const left=$('leftPage'),right=$('rightPage'),app=$('redBookApp');
 const prev=[$('prevPage')],next=[$('nextPage')];
 const spread=$('bookSpread'), shell=spread.parentElement;
 function render(){
 shell.classList.toggle('rb-is-open',opened);
 $('closedCover').hidden=opened; $('bookSpread').hidden=!opened; $('bookContents').hidden=!opened; prev.forEach(b=>{b.hidden=!opened;b.textContent=i===0?'← Жабу':'← Алдыңғы бет';});
 next.forEach(b=>b.textContent=opened?'Келесі бет →':'Ашу →');
 if(!opened){$('bookTitle').textContent='Цифрлық Қызыл кітап';$('pageIndicator').textContent='Мұқаба';prev.forEach(b=>b.disabled=true);next.forEach(b=>b.disabled=false);return;}
 fillPages(i);
 $('bookTitle').textContent=red[i].name;$('pageIndicator').textContent=`${i+1} / ${red.length} парақ`;prev.forEach(b=>b.disabled=false);next.forEach(b=>b.disabled=i===red.length-1);document.querySelectorAll('.book-thumb').forEach((b,j)=>b.classList.toggle('active-thumb',j===i));
 }
 function fillPages(j){
 const a=red[j],d=conservation[a.id];
 left.innerHTML=`<div class="book-page-inner"><div class="page-number">${j+1} / ${red.length} • ҚЫЗЫЛ КІТАП</div><h2 class="book-animal-title">${esc(a.name)}</h2><em class="book-latin">${esc(a.latin)}</em><figure class="book-photo-figure"><div class="book-photo"><img src="${esc(a.image)}" alt="${esc(a.name)}"></div><figcaption>AI иллюстрациясы</figcaption></figure><p>${esc(a.summary)}</p><p><strong>Мекені:</strong> ${esc(a.habitat)}</p><p><strong>Қорегі:</strong> ${esc(a.food)}</p><h3 class="facts-heading">Қызықты фактілер</h3><ol class="book-facts">${a.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ol></div>`;
 right.innerHTML=`<div class="book-page-inner"><div class="page-number">ТАБИҒАТТЫ ҚОРҒАУ</div><h2>Популяция және қорғау</h2><div class="population-box"><strong>${esc(d[0])}</strong><p>${esc(d[1])}</p></div><h3>Қорғалатын аумақтар</h3><p>${esc(d[2])}</p><h3>Жүргізіліп жатқан іс-шаралар</h3><p>${esc(d[3])}</p><h3>Қосымша қорғау ұсыныстары</h3><p>${esc(d[4])}</p><h3>Дереккөздер</h3><ul>${d[5].map((u,n)=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">Дереккөз ${n+1} ↗</a></li>`).join('')}<li><a href="https://old.adilet.zan.kz/kaz/docs/P060001034_" target="_blank" rel="noopener">Ресми сирек түрлер тізбесі ↗</a></li></ul></div>`;
 }
 // Measure every spread at the actual desktop width. A shared height preserves the cover size
 // while keeping all facts visible without internal scrolling or clipping.
 function fitBook(){
  if(matchMedia('(max-width: 720px)').matches){shell.style.removeProperty('--book-height');return;}
  const wasHidden=spread.hidden;
  spread.hidden=false;spread.classList.add('measuring');
  let height=0;
  for(let j=0;j<red.length;j++){fillPages(j);localizePages();height=Math.max(height,Math.ceil(spread.getBoundingClientRect().height));}
  spread.classList.remove('measuring');spread.hidden=wasHidden;
  shell.style.setProperty('--book-height',Math.max(440,height+4)+'px');
  if(opened){fillPages(i);localizePages();}
 }
 let lastWidth=0, opening=false, closedRect=null;
 function fitIfChanged(){const width=shell.clientWidth;if(!opening&&width!==lastWidth){lastWidth=width;fitBook();}}

 const cover=$('closedCover'), M=RedBookMotion;
 function setBusy(value){
   opening=value; shell.classList.toggle('rb-motion',value);
   app.setAttribute('aria-busy',String(value));
   prev.concat(next).forEach(b=>b.disabled=value||(!opened&&b===prev[0])||(opened&&i===red.length-1&&b===next[0]));
 }
 function localizePages(){if(WildlifeI18n.lang!=='kk'){ // retain original research text, but translate the usual UI synchronously for the animation 
   for(const p of [left,right]){const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())n.nodeValue=WildlifeI18n.t(n.nodeValue);}
 }}
 async function go(n,scroll=true){
   if(opening||n<0||n>=red.length||(opened&&n===i))return;
   const first=!opened, forward=n>i;
   const oldLeft=first?null:M.clone(left),oldRight=first?null:M.clone(right);
   const previousHeight=first?0:left.offsetHeight;
   if(first)closedRect=M.rect(cover,shell);
   setBusy(true);
   i=n;opened=true;render();localizePages();setBusy(true);
   left.scrollTop=0;right.scrollTop=0;
   const newLeft=M.clone(left),newRight=M.clone(right);
   try{
     if(M.motion()){
       if(first)await M.hardcover(shell,spread,left,right,cover,newLeft,true,closedRect);
       else {
         if(!M.mobile()){
           // Beneath a right-to-left turn is the next right page; the old
           // left page stays visible until the rear face settles over it.
           if(forward)left.innerHTML=oldLeft.innerHTML;else right.innerHTML=oldRight.innerHTML;
         }
         await M.turn(shell,spread,left,right,oldLeft,oldRight,newLeft,newRight,forward,previousHeight);
       }
     }
   }finally{render();localizePages();setBusy(false);fitIfChanged();}
   if(scroll)app.scrollIntoView({behavior:M.motion()?'smooth':'auto',block:'start'});
 }
 async function back(){
   if(opening||!opened)return;
   if(i>0){go(i-1);return;}
   setBusy(true);
   try{
     if(M.motion()){
       // Measure the actual closed board at the current viewport width.
       cover.hidden=false;cover.style.visibility='hidden';cover.style.position='absolute';cover.style.left='50%';cover.style.transform='translateX(-50%)';
       closedRect={x:(shell.clientWidth-cover.offsetWidth)/2,y:0,w:cover.offsetWidth,h:cover.offsetHeight};
       cover.hidden=true;cover.style.removeProperty('visibility');cover.style.removeProperty('position');cover.style.removeProperty('left');cover.style.removeProperty('transform');
       await M.hardcover(shell,spread,left,right,cover,M.clone(left),false,closedRect);
     }
   }finally{opened=false;render();setBusy(false);fitIfChanged();}
   app.scrollIntoView({behavior:M.motion()?'smooth':'auto',block:'start'});
 }
 $('bookThumbs').innerHTML=red.map((a,j)=>`<button class="book-thumb" data-index="${j}"><img loading="lazy" src="${esc(a.image)}" alt="${esc(a.name)}"><span class="book-thumb-body">${esc(a.name)} · ${j+1}</span></button>`).join('');
 document.querySelectorAll('.book-thumb').forEach(b=>b.onclick=()=>go(+b.dataset.index));
 prev.forEach(b=>b.onclick=back);next.forEach(b=>b.onclick=()=>go(opened?i+1:0));
 cover.onclick=()=>go(0);cover.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(0);}};
 document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey||$('detail')?.open)return;if(e.key==='ArrowRight'){e.preventDefault();go(opened?i+1:0);}if(e.key==='ArrowLeft'&&opened){e.preventDefault();back();}});
 // Swipe to turn on touchscreens, without blocking normal vertical scrolling.
 let touch=null;
 shell.addEventListener('touchstart',e=>{if(e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
 shell.addEventListener('touchend',e=>{if(!touch||!opened||opening)return;const t=e.changedTouches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5){if(dx<0)go(i+1);else back();}},{passive:true});
 render();fitIfChanged();if('ResizeObserver' in window)new ResizeObserver(fitIfChanged).observe(shell);else window.addEventListener('resize',fitIfChanged);
}

function initAnalytics(){
  const total = animals.length;
  $('stats').innerHTML = [
    [total, 'Каталогтағы жануарлар'],
    [regions.length, 'Облыстар саны'],
    [animals.filter(a => a.red).length, 'Қызыл кітап түрлері'],
    [cats.length, 'Категориялар']
  ].map(([n, t]) => `<div><strong>${n}</strong>${t}</div>`).join('');
  const counts = cats.map(c => [c, animals.filter(a => a.category === c).length]);
  $('bars').innerHTML = counts.map(([c, n]) => `<p>${esc(c)} — ${n}</p><div class="bar"><i style="width:${(n/total)*100}%"></i></div>`).join('');
  const topCategory = counts.slice().sort((a,b)=>b[1]-a[1])[0];
  $('analysis').textContent = `Каталогта барлығы ${total} жануар енгізілген. Ең ірі топ — ${topCategory[0]} (${topCategory[1]} жазба). Бұл беттегі мәліметтер оқу жобасының демонстрациялық талдауы ретінде қолданылады.`;
  setupControls(renderTable);
  $('sort').onchange = renderTable;
  // Retain every existing service link; present the six working resources uniformly.
  const L=WildlifeI18n.L;
  const resources=[
    {service:'Google Forms',kind:'forms',icon:'form',title:L('Сауалнаманы толтыру','Пройти опрос','Take the survey'),desc:L('Жоба туралы сұрақтарға жауап беріңіз.','Ответьте на вопросы о проекте.','Answer questions about the project.'),href:'https://forms.gle/YYZ43ipHYqKCvt1v7'},
    {service:'Google Sheets',kind:'sheets',icon:'sheet',title:L('Сауалнама нәтижелері','Результаты опроса','Survey results'),desc:L('Сауалнама деректерінің кестесін қараңыз.','Откройте таблицу данных опроса.','View the survey data spreadsheet.'),href:'https://docs.google.com/spreadsheets/d/1lbCdAqQkEyaABQ8vbtygUyZ8eAXzDW7rkDAwSPSleKo/edit?usp=drivesdk'},
    {service:'Google Forms Summary',kind:'summary',icon:'chart',title:L('Сауалнама диаграммалары','Сводка результатов','Survey summary'),desc:L('Жауаптардың жиынтық диаграммаларын қараңыз.','Изучите сводные диаграммы ответов.','Explore aggregate response charts.'),href:'https://docs.google.com/forms/d/16JtCoo3mSOWsk-kiLcQgeyb56cWiRgwteaIRK3SpXHQ/viewanalytics'},
    {service:'Telegram Bot',kind:'telegram',icon:'chat',title:L('Telegram ботқа өту','Открыть Telegram-бот','Open Telegram bot'),desc:L('Жобаның Telegram көмекшісін ашыңыз.','Откройте Telegram-помощника проекта.','Open the project’s Telegram assistant.'),href:'https://t.me/zhanuarlaralemi_azatibadolla_bot'},
    {service:'Google Sites',kind:'sites',icon:'site',title:L('Жоба сайтына өту','Открыть сайт проекта','Open project site'),desc:L('Сайттың қосымша Google Sites нұсқасы.','Дополнительная версия проекта на Google Sites.','The companion Google Sites version.'),href:'https://sites.google.com/view/qazaq-wildlife/%D0%B3%D0%BB%D0%B0%D0%B2%D0%BD%D0%B0%D1%8F-%D1%81%D1%82%D1%80%D0%B0%D0%BD%D0%B8%D1%86%D0%B0'},
    {service:L('Презентация · PDF','Презентация · PDF','Presentation · PDF'),kind:'slides',icon:'slides',title:L('Презентацияны ашу (PDF)','Открыть презентацию (PDF)','Open presentation (PDF)'),desc:L('Жобаның презентациясын қараңыз немесе жүктеңіз.','Посмотрите или скачайте презентацию проекта.','View or download the project presentation.'),href:'assets/docs/qazaq-wildlife-presentation.pdf',download:true}
  ];
  // Simple CSS glyphs identify task types without requiring remote assets.
  $('links').innerHTML=`<div class="tools-grid">${resources.map(t=>`<article class="tool-tile tool-${t.kind}"><div class="tool-tile-head"><span class="tool-icon tool-icon-${t.icon}" aria-hidden="true"><i></i><i></i><i></i></span><strong>${esc(t.service)}</strong></div><p>${esc(t.desc)}</p><div class="tool-actions"><a class="tool-primary" href="${esc(t.href)}" target="_blank" rel="noopener noreferrer"><span>${esc(t.title)}</span><span aria-hidden="true">↗</span></a>${t.download?`<a class="tool-download" href="${esc(t.href)}" download="Qazaq_Wildlife_Presentation.pdf" aria-label="${esc(L('Презентацияны жүктеу','Скачать презентацию','Download presentation'))}" title="${esc(L('Жүктеу','Скачать','Download'))}">↓</a>`:''}</div></article>`).join('')}</div>`;

}
function renderTable(){
  let list = getFilteredAnimals();
  const sort = $('sort').value;
  list.sort((a,b) => {
    if(sort === 'region') return (regionAnimalIdsArray(b).length - regionAnimalIdsArray(a).length);
    if(sort === 'red') return Number(b.red) - Number(a.red) || WildlifeI18n.profile(a).name.localeCompare(WildlifeI18n.profile(b).name, WildlifeI18n.lang);
    if(sort === 'reverse') return WildlifeI18n.profile(b).name.localeCompare(WildlifeI18n.profile(a).name, WildlifeI18n.lang);
    return WildlifeI18n.profile(a).name.localeCompare(WildlifeI18n.profile(b).name, WildlifeI18n.lang);
  });
  $('table').innerHTML = list.map(a => `
    <tr>
      <td><strong>${esc(a.name)}</strong><br><small>${esc(a.latin)}</small></td>
      <td>${esc(a.category)}</td>
      <td>${esc(a.habitat)}</td>
      <td>${regionAnimalIdsArray(a).length}</td>
      <td>${a.red ? 'Қызыл кітап' : 'Жалпы каталог'}</td>
    </tr>`).join('');
}
function regionAnimalIdsArray(animal){
  return animal.regions.map(i => regions[i]);
}

function initAssistant(){
  let lastAnimal=null;
  $('factAnimal').innerHTML = '<option value="">Кездейсоқ жануар</option>' + animals.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join('');
  $('generate').onclick = () => {
    const chosen = $('factAnimal').value;
    const animal = chosen ? animalsById[chosen] : animals[Math.floor(Math.random()*animals.length)];
    $('fact').innerHTML = `<strong>${esc(animal.name)} · ${esc(animal.latin)}</strong>${renderEncyclopedia(animal)}<h3>10 қызықты факт</h3><ol class="fact-list">${animal.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ol>${Object.entries(wildlifeKnowledge[animal.id].sections).map(([h,v])=>`<h3>${esc(h)}</h3><p>${esc(v)}</p>`).join('')}<p class="muted">${esc(animal.biologyNote)}</p>`;
  };
  const state={turn:0,last:[],factCursor:{}};
  const history=[]; let busy=false, skip=false;
  const status=$('assistantMode'), send=$('chatForm').querySelector('button');
  let online=false;
  if(location.protocol==='http:'||location.protocol==='https:') fetch('/api/status').then(r=>r.ok?r.json():null).then(x=>{online=!!x?.enabled;status.textContent=online?'Генеративті AI · онлайн':'Жергілікті деректер · офлайн';}).catch(()=>{});
  function bubble(text,cls){const d=document.createElement('div');d.className=cls;d.textContent=text;$('chat').append(d);$('chat').scrollTop=$('chat').scrollHeight;return d;}
  async function typeText(d,text){d.classList.add('typing');const chars=Array.from(text);let i=0;while(i<chars.length&&!skip&&!matchMedia('(prefers-reduced-motion: reduce)').matches){i+=Math.max(2,Math.ceil(chars.length/220));d.textContent=chars.slice(0,i).join('');$('chat').scrollTop=$('chat').scrollHeight;await new Promise(r=>setTimeout(r,18));}d.textContent=text;d.classList.remove('typing');$('chat').scrollTop=$('chat').scrollHeight;}
  $('skipTyping').onclick=()=>{skip=true;};
  $('chatForm').onsubmit=async e=>{e.preventDefault();if(busy)return;const q=$('question').value.trim();if(!q)return;busy=true;skip=false;send.disabled=true;$('skipTyping').hidden=false;$('question').value='';bubble(q,'bubble user');const d=bubble(WildlifeI18n.t('Ойланып жатыр…'),'bubble thinking');let answer;
    try{if(online){try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[...history.slice(-10),{role:'user',content:q+'\n'+WildlifeI18n.L('Жауап тілі: қазақша.','Ответь по-русски.','Answer in English.')}]})});if(!r.ok)throw Error('API');const result=await r.json();answer=result.answer;if(typeof answer!=='string'||!answer.trim())throw Error('empty');}catch{status.textContent='API қолжетімсіз · осы жауап офлайн';}}
    if(!answer)answer=WildlifeI18n.lang==='kk'?WildlifeEngine.answer(q,state):WildlifeI18n.offline(q);history.push({role:'user',content:q},{role:'assistant',content:answer});d.classList.remove('thinking');await typeText(d,answer);
    }catch{d.textContent='Жауапты шығару мүмкін болмады. Қайта сұрап көр.';}finally{busy=false;send.disabled=false;$('skipTyping').hidden=true;$('question').focus();}
  };
}

if(page === 0) initHome();
if(page === 1) initMap();
if(page === 3) initRedbook();
if(page === 4) initAnalytics();
if(page === 5) initAssistant();
