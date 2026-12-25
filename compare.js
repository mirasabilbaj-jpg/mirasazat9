/* Comparison uses existing V21 catalogue; no invented measurements or population counts. */
(function(){
'use strict';
const host=document.getElementById('compareAnimals'); if(!host)return;
const catalog=animals.slice().sort((a,b)=>WildlifeI18n.profile(a).name.localeCompare(WildlifeI18n.profile(b).name,WildlifeI18n.lang));
const escC=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=id=>catalog.find(a=>a.id===id);
const ids=['snow-leopard','wolf',''];
let photoMode='hd';
const L=WildlifeI18n.L;
// Original illustrations are retained for the optional background-free view.
function comparePicture(a){
 const label=escC(WildlifeI18n.profile(a).name+' — '+L('AI иллюстрациясы','ИИ-иллюстрация','AI illustration'));
 if(photoMode==='cutout')return `<div class="cmp-picture cmp-picture-cutout"><img src="assets/compare/${escC(a.id)}.webp" alt="${label}" width="540" height="440" decoding="async"></div>`;
 const atlas=typeof WildlifeComparisonAtlas!=='undefined'?WildlifeComparisonAtlas[a.id]:null;
 if(atlas)return `<div class="cmp-picture cmp-picture-photo"><span class="cmp-atlas-window"><img class="cmp-atlas-image" src="${escC(atlas.src)}" alt="${label}" style="--atlas-x:${atlas.x};--atlas-y:${atlas.y};--atlas-cols:${atlas.cols};--atlas-rows:${atlas.rows}" decoding="async"></span></div>`;
 return `<div class="cmp-picture cmp-picture-photo"><img src="${escC(a.image||'assets/animals/'+a.id+'.jpg')}" alt="${label}" width="960" height="720" decoding="async"></div>`;
}
const opt=(selected,q='')=>catalog.filter(a=>a.id===selected||[a.name,a.latin,a.category,wildlifeKnowledge[a.id]?.names?.ru,wildlifeKnowledge[a.id]?.names?.en].filter(Boolean).join(' ').toLocaleLowerCase().includes(q.toLocaleLowerCase().trim())).map(a=>`<option value="${escC(a.id)}" ${a.id===selected?'selected':''}>${escC(a.name)} · ${escC(a.latin)}</option>`).join('');
const unknown='Базада расталған мәлімет жоқ';
function dimensions(k){
 const text=k?.statistics?.size||k?.sections?.['Дене өлшемдері мен салмағы']||'';
 const parts=text.split(';');
 const size=parts[0].split(/\. (?:Бұл|Қазақстанда|Көрсеткіштер)/)[0].trim();
 const weight=parts.find(p=>/\d\s*(?:кг|г)(?:[\s.,]|$)/u.test(p));
 return {size:size||unknown, weight:weight?weight.split(/\. (?:Бұл|Қазақстанда|Көрсеткіштер)/)[0].trim():unknown, full:text||unknown};
}
const plant=new Set('saiga argali ibex goitered-gazelle kulan steppe-tortoise maral-deer beaver roe moose musk hare brown-hare marmot coot swan porcupine snowcock ustyurt-mouflon squirrel altai-pika karatau-argali'.split(' '));
const mixed=new Set('brown-bear fox boar raccoon badger honey jackal great-bustard little-bustard quail rook stone-marten white-headed-duck sable muskrat tian-bear'.split(' '));
const aquatic=new Set('sturgeon flamingo shoveler markakol-gudgeon ibisbill'.split(' '));
function diet(a){return plant.has(a.id)?'Негізінен өсімдікқоректі':mixed.has(a.id)?'Аралас қоректі':aquatic.has(a.id)?'Ұсақ су ағзаларымен қоректенеді':a.id==='carp'?'Су ағзаларымен қоректенеді': 'Жануар текті қорек / жыртқыш';}
function population(a,k){
 const graphLink=`<a class="cmp-graph-link" href="#populationDynamics" data-pop-animal="${escC(a.id)}">${WildlifeI18n.L('Популяция графигін көру','График популяции','View population chart')} ↗</a>`;
 const st=k?.statistics; if(!st)return graphLink;
 const series=Array.isArray(st.series)?st.series.filter(s=>s.years?.length&&s.values?.length):[];
 if(!series.length)return graphLink;
 return series.map(s=>{const i=Math.min(s.years.length,s.values.length)-1;let link='';try{const url=new URL(s.source);if(['https:','http:'].includes(url.protocol))link=`<a href="${escC(url.href)}" target="_blank" rel="noopener noreferrer">Дереккөз ↗</a>`;}catch{};return `<div class="cmp-pop"><strong>${escC(typeof s.values[i]==='number'?s.values[i].toLocaleString('ru-RU'):s.values[i])} ${escC(s.unit||'')}</strong><span>${escC(s.years[i])} · ${escC(s.scope)}</span><small>${escC(s.note||'')}</small>${link}</div>`;}).join('')+`<details class="cmp-detail"><summary>Санақ тарихы</summary><p>${escC(st.population||'')}</p></details>`+graphLink;
}
function makeRow(title,arr,fn){return `<tr><th scope="row">${title}</th>${arr.map(a=>`<td>${fn(a,wildlifeKnowledge[a.id])}</td>`).join('')}</tr>`;}
function render(){
 const arr=ids.filter(Boolean).map(byId).filter(Boolean);const result=host.querySelector('#cmpResult');
 result.innerHTML=`<div class="cmp-scroll"><table class="cmp-table" style="--cmp-count:${arr.length}"><caption class="cmp-sr">Таңдалған жануарлардың салыстыру кестесі</caption><thead><tr><th scope="col"><span class="cmp-kicker">WILDLIFE LAB</span><strong class="cmp-rowtitle">Салыстыру</strong><small>Суреттер нақты масштабта емес.</small></th>${arr.map(a=>`<th scope="col"><div class="cmp-animal">${comparePicture(a)}<strong>${escC(a.name)}</strong><i>${escC(a.latin)}</i><span class="cmp-tag ${a.red?'cmp-red':''}">${a.red?'Қызыл кітап':escC(a.category)}</span></div></th>`).join('')}</tr></thead><tbody>${makeRow('Дене өлшемі / биіктігі',arr,(a,k)=>`<strong>${escC(dimensions(k).size)}</strong><details class="cmp-detail"><summary>Өлшем туралы</summary><p>${escC(dimensions(k).full)}</p></details>`)}${makeRow('Салмағы',arr,(a,k)=>escC(dimensions(k).weight))}${makeRow('Санаты',arr,a=>`<span class="cmp-tag">${escC(a.category)}</span>`)}${makeRow('Қоректену типі',arr,a=>escC(diet(a)))}${makeRow('Қоректенуі',arr,a=>escC(a.food||unknown))}${makeRow('Популяциясы',arr,(a,k)=>population(a,k))}${makeRow('Мекен ету ортасы',arr,a=>escC(a.habitat||unknown))}${makeRow('Қазақстандағы таралуы',arr,a=>a.regions?.length?a.regions.map(i=>`<span class="cmp-region">${escC(regions[i])}</span>`).join(' '):escC(unknown))}${makeRow('Қорықтар',arr,a=>escC(a.reserveNames?.join(', ')||'Каталогта қорықпен байланыс көрсетілмеген'))}${makeRow('Қорғау мәртебесі',arr,a=>escC(a.status||unknown))}${makeRow('Өмір сүру ұзақтығы',arr,(a,k)=>escC(k?.statistics?.lifespan||unknown))}${WildlifeI18n.lang==='kk'?'':makeRow(WildlifeI18n.L('','Числовая сводка','Numerical overview'),arr,a=>escC(WildlifeI18n.stats(a)).replace(/\n/g,'<br>'))}</tbody></table></div>`;
 host.querySelector('#cmpCount').textContent=`${arr.length} жануар таңдалды · ${catalog.length} қолжетімді`;
}
function refreshOptions(){host.querySelectorAll('.cmp-select').forEach((el,i)=>{const q=host.querySelectorAll('.cmp-search')[i].value;el.innerHTML=(i===2?'<option value="">Қосымша жануарсыз</option>':'')+opt(ids[i],q);el.value=ids[i];Array.from(el.options).forEach(o=>{o.disabled=!!o.value&&ids.some((id,j)=>i!==j&&id===o.value);});});}
host.innerHTML=`<div class="cmp-heading"><div><div class="cmp-kicker">01 / WILDLIFE LAB</div><h2>Жануарларды салыстыру</h2><p>Каталогтағы ${catalog.length} жануардың кез келген 2 немесе 3 түрін қатар зерттеңіз.</p></div><span class="cmp-count" id="cmpCount"></span></div><div class="cmp-controls">${ids.map((id,i)=>`<div class="cmp-slot"><label for="cmp-select-${i}">${i+1}-жануар${i===2?' (міндетті емес)':''}</label><input class="cmp-search" aria-label="${i+1}-жануарды іздеу" placeholder="Атауын іздеу..." type="search" autocomplete="off"><select id="cmp-select-${i}" class="cmp-select"></select></div>`).join('')}</div><div class="cmp-actions"><div class="cmp-photo-switch" role="group" aria-label="${L('Сурет көрінісі','Вид изображений','Image view')}"><button type="button" id="cmpPhotoHD" aria-pressed="true">${L('Сапалы суреттер','Качественные фото','High-quality images')}</button><button type="button" id="cmpPhotoCutout" aria-pressed="false">${L('Фонсыз иллюстрациялар','Без фона','Cutout illustrations')}</button></div><div class="cmp-order-actions"><button type="button" id="cmpSwap">⇄ Орындарын ауыстыру</button><button type="button" id="cmpReset">↺ Бастапқы күй</button></div></div><div id="cmpResult" aria-live="polite"></div><p class="cmp-note">Деректер V21 оқу базасынан алынды. Дене ұзындығы, шоқтық биіктігі және сауыт ұзындығы бірдей өлшем емес. Салмақ пен өлшемдер жуық, барлық мәндер тәуелсіз тексерілмеген. Популяция сандарының жылдары, аумақтары және есептеу әдістері әртүрлі болуы мүмкін. Белгісіз мәндер нөл деп есептелмейді. Қоректену типі — негізгі қорек бойынша ықшам оқу жіктемесі. Аймақтар — каталогтағы іріктелген деректер, толық таралу картасы емес. Суреттер AI арқылы әзірленген иллюстрациялар. Сапалы суреттер мен фонсыз көріністі ауыстыруға болады. Олар ғылыми сәйкестендіруге арналмаған және нақты масштабты білдірмейді.</p>`;
host.querySelectorAll('.cmp-search').forEach(el=>el.addEventListener('input',refreshOptions));host.querySelectorAll('.cmp-select').forEach((el,i)=>el.addEventListener('change',()=>{const value=el.value;if(value&&ids.some((v,j)=>j!==i&&v===value)){refreshOptions();return;}ids[i]=value;refreshOptions();render();}));
function setPhotoMode(mode){photoMode=mode;host.querySelector('#cmpPhotoHD').setAttribute('aria-pressed',String(mode==='hd'));host.querySelector('#cmpPhotoCutout').setAttribute('aria-pressed',String(mode==='cutout'));render();}
host.querySelector('#cmpPhotoHD').onclick=()=>setPhotoMode('hd');
host.querySelector('#cmpPhotoCutout').onclick=()=>setPhotoMode('cutout');
host.querySelector('#cmpSwap').onclick=()=>{[ids[0],ids[1]]=[ids[1],ids[0]];host.querySelectorAll('.cmp-search').forEach(el=>el.value='');refreshOptions();render();};
host.querySelector('#cmpReset').onclick=()=>{ids.splice(0,3,'snow-leopard','wolf','');host.querySelectorAll('.cmp-search').forEach(el=>el.value='');refreshOptions();render();};refreshOptions();render();
document.addEventListener('barys:compare',e=>{
  const requested=Array.isArray(e.detail)?[...new Set(e.detail.filter(id=>byId(id)))].slice(0,3):[];
  if(!requested.length)return;
  if(requested.length===1)requested.push(catalog.find(a=>a.id!==requested[0]&&a.id==='wolf')?.id||catalog.find(a=>a.id!==requested[0]).id);
  ids.splice(0,3,requested[0],requested[1],requested[2]||'');
  host.querySelectorAll('.cmp-search').forEach(el=>el.value='');
  refreshOptions();render();
});
})();
