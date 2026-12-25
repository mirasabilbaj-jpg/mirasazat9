/* Annual population histories. Reported observations remain separate from mathematical
   estimates; illustrative scenarios are unitless and never asserted to be counts. */
const WildlifePopulationModel = (() => {
  const years=Array.from({length:57},(_,i)=>1970+i);
  const scopes=id=>{
    const known=typeof wildlifeKnowledge==='undefined'?[]:wildlifeKnowledge[id]?.statistics?.series||[];
    const added=typeof WildlifePopulationSources==='undefined'?[]:WildlifePopulationSources[id]||[];
    const groups=new Map();
    for(const s of [...known,...added]){
      if(!s||!Array.isArray(s.years)||!Array.isArray(s.values))continue;
      const name=id==='saiga'&&['Қазақстан','Қазақстан, көктемгі әуе санағы'].includes(s.scope)?'Қазақстан':s.scope;
      const key=name+'|'+(s.unit||'дарақ');
      if(!groups.has(key))groups.set(key,{name,anchors:new Map(),sources:[],unit:s.unit||'дарақ'});
      const g=groups.get(key);
      const src={url:s.source,note:s.note||'',years:s.years.join(', ')};
      if(!g.sources.some(x=>x.url===src.url&&x.note===src.note))g.sources.push(src);
      for(let i=0;i<Math.min(s.years.length,s.values.length);i++){
        const raw=s.values[i], y=Number(s.years[i]);
        const range=typeof raw==='string'&&raw.match(/^\s*(\d+)\s*[–-]\s*(\d+)\s*$/);
        const value=range?(Number(range[1])+Number(range[2]))/2:Number(raw);
        if(!Number.isInteger(y)||!Number.isFinite(value)||value<0||raw==null||raw==='')continue;
        g.anchors.set(y,{year:y,value,raw,kind:s.type==='baseline'?'baseline':'published',source:src});
      }
    }
    const isGroup=g=>/барлық түрлері|ұларлар тобы/.test(g.name);
    return [...groups.values()].filter(g=>g.anchors.size).sort((a,b)=>Number(isGroup(a))-Number(isGroup(b))||Number(b.name==='Қазақстан')-Number(a.name==='Қазақстан')||b.anchors.size-a.anchors.size).map(g=>({...g,anchors:[...g.anchors.values()].sort((a,b)=>a.year-b.year)}));
  };
  function model(group,rate=1,pattern='growth'){
    if(!group?.anchors?.length)return years.map(year=>{
      const t=year-1970;
      let value=100*Math.pow(1+rate/100,t);
      if(pattern==='cycle')value*=1+0.20*Math.sin(t*2*Math.PI/13);
      return {year,value:Math.round(value*10)/10,kind:'index'};
    });
    const anchors=group.anchors;
    return years.map(year=>{
      const exact=anchors.find(p=>p.year===year);
      if(exact)return exact;
      const lo=anchors.filter(p=>p.year<year).at(-1),hi=anchors.find(p=>p.year>year);
      if(lo&&hi){
        const f=(year-lo.year)/(hi.year-lo.year);
        const v=lo.value>0&&hi.value>0?lo.value*Math.pow(hi.value/lo.value,f):lo.value+(hi.value-lo.value)*f;
        return {year,value:Math.max(0,Math.round(v)),kind:'interpolation',from:lo.year,to:hi.year};
      }
      const nearest=lo||hi,second=lo?anchors.at(-2):anchors[1];
      // A single observation cannot justify a historical trend. With >=2 observations,
      // use a bounded, damped projection from the nearest observed segment only.
      if(!second||nearest.value<=0||second.value<=0||nearest.value===second.value||
          anchors.every(p=>p.kind==='baseline'))
        return {year,value:Math.round(nearest.value),kind:'carry',from:nearest.year};
      const slope=Math.max(-.035,Math.min(.035,Math.log(nearest.value/second.value)/(nearest.year-second.year)));
      const d=year-nearest.year;
      const effective=Math.sign(d)*12*(1-Math.exp(-Math.abs(d)/12));
      return {year,value:Math.round(nearest.value*Math.exp(slope*effective)),kind:'extrapolation',from:nearest.year,to:second.year};
    });
  }
  return {years,scopes,model};
})();
(function(){
  'use strict';
  const host=document.getElementById('populationDynamics');
  if(!host)return;
  const {L,lang,profile,t}=WildlifeI18n;
  const disclosure=document.getElementById('populationDisclosure');
  const summaryTitle=document.getElementById('populationDisclosureTitle');
  if(summaryTitle)summaryTitle.textContent=L('Жануарлар популяциясының динамикасы','Динамика популяций животных','Animal population trends');
  if(disclosure&&location.hash==='#populationDynamics')disclosure.open=true;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const locale={kk:'kk-KZ',ru:'ru-RU',en:'en-US'}[lang];
  const fmt=(n,dec=0)=>Number(n).toLocaleString(locale,{maximumFractionDigits:dec});
  const unitCount=L('дарақ','особей','individuals');
  const unitPair=L('жұп','пар','pairs');
  const unitIndex=L('индекс (1970 = 100)','индекс (1970 = 100)','index (1970 = 100)');
  const label={
    published:L('Жарияланған санақ / баға','Опубликованный учёт / оценка','Published count / estimate'),
    baseline:L('Кезеңдік баға, жуық','Приблизительная оценка периода','Approximate period estimate'),
    interpolation:L('≈ Интерполяция','≈ Интерполяция','≈ Interpolation'),
    extrapolation:L('≈ Экстраполяция','≈ Экстраполяция','≈ Extrapolation'),
    carry:L('≈ Шартты тұрақты мән','≈ Условно постоянное значение','≈ Constant assumption'),
    index:L('Шартты индекс','Условный индекс','Illustrative index')
  };
  const animalsSorted=animals.slice().sort((a,b)=>profile(a).name.localeCompare(profile(b).name,lang));
  const names={
    'Бетпақдала популяциясы':['Бетпакдалинская популяция','Betpak-Dala population'],
    'Жайық популяциясы':['Уральская популяция','Ural population'],
    'Үстірт популяциясы':['Устюртская популяция','Ustyurt population'],
    'Алтын-Емел ұлттық паркі':['Национальный парк Алтын-Эмель','Altyn-Emel National Park'],
    'Қарағанды облысы (2016 жылғы шекара)':['Карагандинская область (границы 2016 г.)','Karaganda Region (2016 boundaries)'],
    'Қазақстан — қояндардың барлық түрлері':['Казахстан — все виды зайцев','Kazakhstan — all hare species'],
    'Қазақстан — суырлардың барлық түрлері':['Казахстан — все виды сурков','Kazakhstan — all marmot species'],
    'Қазақстан — ұларлар тобы':['Казахстан — все улары','Kazakhstan — snowcock group'],
    'Каспий теңізі — жалпы бағалау':['Каспийское море — общая оценка','Caspian Sea — total estimate'],
    'Каспийдің Қазақстан секторындағы қыстағы санақ':['Зимний учёт в казахстанском секторе Каспия','Winter count in Kazakhstan sector of Caspian'],
    'Каспий мұзындағы маусымдық есеп':['Сезонный учёт на льду Каспия','Seasonal observations on Caspian ice'],
    'Теңіз–Қорғалжын':['Тенгиз–Коргалжын','Tengiz–Korgalzhyn'],
    'Теңіз–Қорғалжын — ұялайтын жұптар':['Тенгиз–Коргалжын — гнездящиеся пары','Tengiz–Korgalzhyn — breeding pairs'],
    'Теңіз–Қорғалжын — маусымдық топталу':['Тенгиз–Коргалжын — сезонные скопления','Tengiz–Korgalzhyn — seasonal aggregations'],
    'Алакөл — ұялайтын жұптар':['Алаколь — гнездящиеся пары','Alakol — breeding pairs'],
    'Қазақстан — ұялайтын жұптар':['Казахстан — гнездящиеся пары','Kazakhstan — breeding pairs'],
    'Батыс Қазақстан — ұялайтын жұптар':['Западный Казахстан — гнездящиеся пары','West Kazakhstan — breeding pairs'],
    'Қазақстан — кезеңдік бағалау':['Казахстан — оценка периода','Kazakhstan — period estimates'],
    'Қазақстан — ресми тіркелген есеп':['Казахстан — официально зарегистрированный учёт','Kazakhstan — officially recorded counts']
  };
  const scopeName=name=>name==='Қазақстан'?L('Қазақстан','Казахстан','Kazakhstan'):names[name]?L(name,...names[name]):t(name);
  const observed=p=>p.kind==='published'||p.kind==='baseline';
  const indexOption=L('Шартты популяция индексі','Условный индекс популяции','Illustrative population index');
  document.querySelectorAll('.analytics-disclosure .ad-show').forEach(e=>e.textContent=L('Ашу','Открыть','Expand'));
  document.querySelectorAll('.analytics-disclosure .ad-hide').forEach(e=>e.textContent=L('Жабу','Закрыть','Collapse'));
  host.innerHTML=`<div class="pop-heading"><div><h2>${L('Жануарлар популяциясының динамикасы','Динамика популяций животных','Animal population trends')}</h2><p>1970–2026 · 57 ${L('жыл · каталогтағы 77 жануар','лет · 77 животных каталога','years · 77 catalogue animals')}</p></div></div>
  <div class="pop-controls">
    <label class="pop-field">${L('Жануарды іздеу','Поиск животного','Find an animal')}<input type="search" id="popSearch" placeholder="${L('Мысалы, киік','Например, сайгак','E.g. saiga')}" autocomplete="off"></label>
    <label class="pop-field">${L('Жануарды таңдау','Выбор животного','Select animal')}<select id="popSpecies"></select></label>
    <label class="pop-field">${L('Санақ аумағы / модель','Территория учёта / модель','Count area / model')}<select id="popScope"></select></label>
  </div>
  <div class="pop-scenario" id="popScenario" hidden><strong>${L('Оқу сценарийі — нақты популяция емес','Учебный сценарий — не фактическая популяция','Educational scenario — not actual population')}</strong>
    <label class="pop-field">${L('Өзгеріс үлгісі','Модель изменения','Change pattern')}<select id="popPattern"><option value="growth">${L('Бірқалыпты өсу / кему','Плавный рост / спад','Steady growth / decline')}</option><option value="cycle">${L('Шартты толқынды динамика','Условная волнообразная динамика','Illustrative fluctuations')}</option></select></label>
    <label for="popRate">${L('Шартты жылдық өзгеріс','Условное годовое изменение','Assumed annual change')}: <output id="popRateValue">+1%</output></label><input type="range" id="popRate" min="-5" max="5" value="1" step="0.5"><span>${L('Бастапқы индекс: 1970 жылы 100. Өзгерісті өзіңіз реттей аласыз.','Начальный индекс: 100 в 1970 году. Темп можно изменить.','Starting index: 100 in 1970. Adjust the assumed rate.')}</span></div>
  <div class="pop-year-control"><label class="pop-field">${L('Жылды таңдау','Выбрать год','Select year')}<select id="popYear">${WildlifePopulationModel.years.map(y=>`<option value="${y}">${y}</option>`).join('')}</select></label>
    <label class="pop-filter"><input type="checkbox" id="popPublished">${L('Тек жарияланған деректер','Только опубликованные данные','Published data only')}</label>
    <span id="popObservationCount"></span></div>
  <div id="popResult"></div>`;
  const $=id=>host.querySelector('#'+id);
  const species=$('popSpecies'),search=$('popSearch'),scope=$('popScope'),rate=$('popRate'),rateValue=$('popRateValue'),scenario=$('popScenario'),result=$('popResult'),year=$('popYear'),pattern=$('popPattern'),published=$('popPublished'),obsCount=$('popObservationCount');
  year.value='2026';
  let selected='saiga',groups=[];
  function refreshSpecies(){
    const query=search.value.trim().toLocaleLowerCase();
    const matches=animalsSorted.filter(a=>a.id===selected||[a.name,a.latin,profile(a).name,wildlifeKnowledge[a.id]?.names?.ru,wildlifeKnowledge[a.id]?.names?.en].some(n=>n&&n.toLocaleLowerCase().includes(query)));
    species.innerHTML=matches.map(a=>`<option value="${esc(a.id)}">${esc(profile(a).name)}</option>`).join('');
    species.value=selected;
  }
  function refreshScopes(){
    groups=WildlifePopulationModel.scopes(selected);
    scope.innerHTML=groups.map((g,i)=>`<option value="${i}">${esc(scopeName(g.name))} · ${g.anchors.length} ${L('нүкте','точек','points')}</option>`).join('')+`<option value="index">${indexOption}</option>`;
    scope.value=groups.length?'0':'index';
    render();
  }
  function niceStep(n){
    const x=Math.max(n,0.1),p=10**Math.floor(Math.log10(x)),r=x/p;
    return (r<=1?1:r<=2?2:r<=2.5?2.5:r<=5?5:10)*p;
  }
  function pointLabel(p){
    if(p.kind==='interpolation')return label[p.kind]+` (${p.from}–${p.to})`;
    if(p.kind==='extrapolation')return label[p.kind]+` (${Math.min(p.from,p.to)}–${Math.max(p.from,p.to)})`;
    if(p.kind==='carry')return label[p.kind]+` (${p.from})`;
    return label[p.kind];
  }
  function chart(points,index,only){
    const W=1040,H=365,pad={l:100,r:40,t:25,b:55},w=W-pad.l-pad.r,h=H-pad.t-pad.b;
    const visible=only?points.filter(observed):points;
    const step=niceStep(Math.max(...visible.map(p=>p.value),1)*1.10/5),max=step*5;
    const x=yr=>pad.l+(yr-1970)*w/56,y=v=>pad.t+h-h*v/max;
    let out=`<svg class="pop-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L('1970–2026 жылдардағы популяция динамикасының графигі','График динамики популяции 1970–2026','Population trend chart 1970–2026'))}">`;
    for(let i=0;i<=5;i++){
      const v=i*step,yy=y(v);
      out+=`<line class="pop-grid" x1="${pad.l}" x2="${W-pad.r}" y1="${yy}" y2="${yy}"/><text x="${pad.l-12}" y="${yy+4}" text-anchor="end">${esc(fmt(v,index?1:0))}</text>`;
    }
    out+=`<path class="pop-axis" d="M${pad.l},${pad.t}V${H-pad.b}H${W-pad.r}" fill="none"/><line class="pop-selected-line" x1="${x(Number(year.value))}" x2="${x(Number(year.value))}" y1="${pad.t}" y2="${H-pad.b}"/>`;
    points.forEach(p=>{
      if((p.year%5===0&&p.year!==2025)||p.year===2026)out+=`<text x="${x(p.year)}" y="${H-pad.b+25}" text-anchor="middle">${p.year}</text>`;
    });
    if(!only)points.forEach((p,i)=>{
      if(i){const prev=points[i-1];out+=`<line class="pop-line ${observed(p)&&observed(prev)?'':'model'}" x1="${x(prev.year)}" y1="${y(prev.value)}" x2="${x(p.year)}" y2="${y(p.value)}"/>`;}
    });
    visible.forEach(p=>{
      const active=p.year===Number(year.value);
      out+=`<circle data-year="${p.year}" class="pop-dot ${p.kind==='baseline'?'period':observed(p)?'':'model'} ${active?'selected':''}" cx="${x(p.year)}" cy="${y(p.value)}" r="${active?6:observed(p)?4.5:2.6}"><title>${esc(p.year+' · '+displayValue(p,index)+' · '+pointLabel(p))}</title></circle>`;
    });
    return out+'</svg>';
  }
  function displayValue(p,index){
    if(observed(p)&&typeof p.raw==='string'&&/[–-]/.test(p.raw))return (p.kind==='baseline'?'≈ ':'')+p.raw;
    return (p.kind==='published'||index?'':'≈ ')+fmt(p.value,index?1:0);
  }
  function cardValue(p,index){
    const value=displayValue(p,index);
    const range=value.match(/^(≈\s*)?(\d+)\s*[–-]\s*(\d+)$/);
    if(range)return '<span class="pop-value-range">'+esc((range[1]||'')+fmt(Number(range[2])))+'–<wbr>'+esc(fmt(Number(range[3])))+'</span>';
    return esc(value);
  }
  function safeUrl(url){return /^https?:\/\//.test(url||'')?esc(url):'#populationDynamics';}
  function render(revealYear=false,restoreFocus=false){
    const oldScroll=result.querySelector('.pop-year-list')?.scrollTop||0;
    const a=animalsSorted.find(a=>a.id===selected);
    const group=scope.value==='index'?null:groups[Number(scope.value)]||null,index=!group;
    const annual=Number(rate.value);
    scenario.hidden=!index;
    published.disabled=index;
    const only=!index&&published.checked;
    rateValue.textContent=(annual>0?'+':'')+fmt(annual,1)+'%';
    const points=WildlifePopulationModel.model(group,annual,pattern.value);
    const p=points.find(p=>p.year===Number(year.value));
    const prev=points.find(x=>x.year===p.year-1);
    const change=prev&&prev.value?100*(p.value/prev.value-1):null;
    const u=index?unitIndex:group.unit==='жұп'?unitPair:unitCount;
    const sources=group?.sources||[];
    obsCount.textContent=index?L('Сценарий (дерек емес)','Сценарий (не данные)','Scenario (not data)'):`${group.anchors.length} / 57 ${L('жарияланған нүкте','опубликованных точек','published points')}`;
    const extraNote=selected==='saiga'&&group?.name==='Қазақстан'?` <a href="https://www.gov.kz/org/ecogeo/press/news/details/208439?lang=ru" target="_blank" rel="noopener noreferrer">${L('2020 жылы санақ өткізілмегені туралы хабарлама','Сообщение об отсутствии учёта в 2020 году','Notice that no 2020 census was conducted')} ↗</a>`:'';
    const omitted=only&&!observed(p);
    const visibleYears=only?points.filter(observed):points;
    result.innerHTML=`<div class="pop-chart-title"><h3>${esc(profile(a).name)} · ${index?L('оқу сценарийі','учебный сценарий','educational scenario'):esc(scopeName(group.name))}</h3><span>${u}</span></div>
      <div class="pop-selected-stat" aria-live="polite">
        <div><span>${p.year}</span><strong>${omitted?'—':esc(displayValue(p,index))}</strong><small>${esc(omitted?L('Бұл жыл модельдік болғандықтан жасырылды','Модельный год скрыт','Modelled year hidden'):pointLabel(p))}</small></div>
        <div><span>${L('Алдыңғы жылмен салыстыру','Изменение к предыдущему году','Year-on-year change')}</span><strong>${change===null||only&&(!observed(p)||!observed(prev))?'—':(observed(p)&&observed(prev)?'':'≈ ')+(change>0?'+':'')+fmt(change,1)+'%'}</strong><small>${L('График мәндері бойынша','По значениям графика','Based on chart values')}</small></div>
        ${p.source&&!omitted?`<a href="${safeUrl(p.source.url)}" target="_blank" rel="noopener noreferrer">${L('Осы жылдың дереккөзі','Источник этого года','Source for this year')} ↗</a>`:''}
      </div>
      <div class="pop-legend">${index?'':`<span><i class="pop-key" aria-hidden="true"></i>${label.published}</span><span><i class="pop-key period" aria-hidden="true"></i>${label.baseline}</span>`}<span><i class="pop-key model" aria-hidden="true"></i>${index?label.index:L('Модельдік мән (≈)','Модельное значение (≈)','Modelled value (≈)')}</span></div>
      <div class="pop-chart-wrap">${chart(points,index,only)}</div>
      <div class="pop-annual-heading"><strong id="popAnnualTitle">${L('Жыл сайынғы мәндер','Значения по каждому году','Annual values')}</strong><span>${visibleYears.length} / 57 · ${L('Жылды басып таңдаңыз','Нажмите на год','Select a year')}</span></div>
      <div class="pop-year-list" role="group" aria-labelledby="popAnnualTitle">${visibleYears.map(p=>`<button type="button" data-year="${p.year}" class="pop-year ${p.kind==='baseline'?'period':observed(p)?'':'model'} ${p.year===Number(year.value)?'selected':''}" aria-pressed="${p.year===Number(year.value)}"><time datetime="${p.year}">${p.year}</time><strong>${cardValue(p,index)}</strong><small>${esc(pointLabel(p))}</small></button>`).join('')}</div>
      <div class="pop-method">${index?L('Бұл график нақты дарақ саны емес: 1970 = 100 болатын шартты оқу сценарийі. Өсу, кему немесе толқын параметрлері бақылау деректерін білдірмейді.','Это учебный сценарий, не число особей: 1970 = 100. Рост, спад или колебания не являются данными наблюдений.','This is an educational scenario, not animal counts: 1970 = 100. Rates and fluctuations are assumptions, not observations.'):L('Жасыл нүкте — жарияланған санақ немесе баға; көк нүкте — кезеңдік баға. Диапазондар графикте ортасымен көрсетіледі. Аралық жылдар белгілі екі мәннің арасындағы математикалық интерполяция; тарихи шектен тыс — өзгеріс қарқыны жылына 3,5%-бен шектеліп, біртіндеп баяулайтын шартты экстраполяция. Бір ғана дерек немесе бірдей мәндер болса, шартты тұрақты мән қолданылады. Сарғыш нүктелер нақты санақ емес. Өңір, дарақ және жұп сандары бөлек берілді. Әдістер әр дереккөзде өзгеруі мүмкін.','Зелёные точки — опубликованные учёты или оценки; синие — оценки периода. Диапазоны на графике показаны их серединой. Между известными значениями используется интерполяция; за пределами наблюдений — условная затухающая экстраполяция с ограничением 3,5% в год. При одной точке или одинаковых значениях — условное постоянство. Жёлтые точки не являются переписью. Территории, особи и пары разделены; методики могут отличаться.','Green dots are published counts or estimates; blue dots are period estimates. Ranges are plotted at their midpoint. Between observations, mathematical interpolation is used; outside them, damped extrapolation is capped at 3.5% per year. One observation or identical values are held constant. Amber points are not census counts. Areas, individuals and pairs are separate; methods may differ.')}${extraNote}</div>
      ${sources.length?`<details class="pop-sources"><summary>${L('Санақ дереккөздері мен әдістемелік ескертпелер','Источники учёта и методические примечания','Count sources and methodology')} (${sources.length})</summary><ul>${sources.map(s=>`<li><a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${esc(L('Дереккөз','Источник','Source'))} · ${esc(s.years)} ↗</a><br><span data-original-kk>${esc(s.note)}</span></li>`).join('')}</ul></details>`:''}`;
    const list=result.querySelector('.pop-year-list');
    if(list){
      list.scrollTop=oldScroll;
      const chosen=list.querySelector('.pop-year.selected');
      if(chosen&&revealYear===true){
        const card=chosen.getBoundingClientRect(), viewport=list.getBoundingClientRect();
        if(card.top<viewport.top+8)list.scrollTop+=card.top-viewport.top-8;
        else if(card.bottom>viewport.bottom-8)list.scrollTop+=card.bottom-viewport.bottom+8;
      }
      if(chosen&&restoreFocus===true)chosen.focus({preventScroll:true});
    }
  }
  search.addEventListener('input',refreshSpecies);
  species.addEventListener('change',()=>{selected=species.value;refreshScopes();});
  scope.addEventListener('change',render);
  rate.addEventListener('input',render);
  pattern.addEventListener('change',render);
  year.addEventListener('change',()=>render(true));
  published.addEventListener('change',render);
  result.addEventListener('click',e=>{const el=e.target.closest('[data-year]');if(!el)return;year.value=el.dataset.year;render(true,el.matches('button.pop-year'));});
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('[data-pop-animal]'); if(!link)return;
    const id=link.dataset.popAnimal;if(!animalsSorted.some(a=>a.id===id))return;
    if(disclosure)disclosure.open=true;
    selected=id;search.value='';refreshSpecies();refreshScopes();
  });
  refreshSpecies();refreshScopes();
})();
