(()=>{
  const ns='http://www.w3.org/2000/svg', get=id=>document.getElementById(id);
  const reserveBg=document.querySelector('#reserveBase image'); if(reserveBg){const src=reserveBg.getAttribute('href');if(src)reserveBg.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',src);}
  const stage=get('reserveStage'), base=get('reserveBase'), area=get('reserveAreas'), focus=get('reserveFocus'), fp=get('reserveFocusPath'), select=get('reserveSelect'), back=get('reserveBack');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let selected=null, animation=null, transform='matrix(1,0,0,1,0,0)';
  const byId=Object.fromEntries(reserves.map(r=>[r.id,r]));
  const shapes={};
  function svg(tag,attrs){const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el;}
  function activate(r){choose(r.id);}
  for(const r of reserves){
    const group=svg('g',{'class':'reserve-hotspot','role':'button','tabindex':'0','aria-label':r.name+' қорығы','aria-pressed':'false'});
    const path=svg('path',{d:r.path,'class':'reserve-area'});shapes[r.id]=path;
    const hit=svg('path',{d:r.path,'class':'reserve-hit'});
    const [x,y,w,h]=r.label;const label=svg('rect',{x,y,width:w,height:h,rx:10,'class':'reserve-label-hit'});
    group.append(path,hit,label);area.append(group);
    group.addEventListener('click',()=>activate(r));group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(r);}});
    const option=document.createElement('option');option.value=r.id;option.textContent=r.name;select.append(option);
    const button=document.createElement('button');button.type='button';button.className='reserve-chip';button.dataset.reserve=r.id;button.textContent=r.name;button.setAttribute('aria-pressed','false');button.onclick=()=>activate(r);get('reserveChoices').append(button);
  }
  function move(from,to,done){if(animation)animation.cancel();focus.style.transform=to;animation=null;if(reduce.matches||!focus.animate){done?.();return;}const a=focus.animate([{transform:from},{transform:to}],{duration:700,easing:'cubic-bezier(.2,.75,.2,1)'});animation=a;a.onfinish=()=>{if(animation===a){animation=null;done?.();}};}
  function display(r){const cards=get('reserveAnimals');cards.innerHTML='';for(const entry of r.animals){const a=entry.id?animalsById[entry.id]:null;if(a){const wrap=document.createElement('div');renderCards([a],wrap);const card=wrap.firstElementChild;card.querySelector('h3').textContent=WildlifeI18n.lang==='kk'?entry.name:WildlifeI18n.profile(a).name;card.setAttribute('aria-label',entry.name+' туралы каталогтан оқу');if(entry.note){const n=document.createElement('small');n.className='reserve-related';n.textContent=entry.note;card.querySelector('.body').append(n);}if(a.name!==entry.name){const desc=document.createElement('small');desc.className='reserve-related';desc.textContent='Каталогтағы жалпы түр: '+a.name;card.querySelector('.body').append(desc);}cards.append(card);}else{const card=document.createElement('article');card.className='reserve-name-card';const symbol=document.createElement('div');symbol.className='reserve-name-symbol';symbol.textContent='✦';const title=document.createElement('h3');title.textContent=entry.name;const note=document.createElement('p');note.textContent='Қорыққа берілген тізімдегі түр. Жеке каталог карточкасы әзірге жоқ.';card.append(symbol,title,note);cards.append(card);}}
    get('reserveTitle').textContent=r.name+' қорығында қорғалатын жануарлар';get('reserveSpeciesCount').textContent=r.animals.length+' атау · берілген тізім бойынша';get('reserveResults').hidden=false;get('reservePrompt').hidden=true;
    const extra=get('reserveExtraNote');extra.hidden=r.id!=='ustirt';extra.textContent='Үстірт бойынша қабылан атауы бастапқы тізімнен сақталды; қазіргі тұрақты популяциясы расталған деп түсіндірілмеуі керек.';
  }
  function choose(id){if(!byId[id]){reset();return;}const r=byId[id];if(selected===id)return;selected=id;select.value=id;const b=shapes[id].getBBox();const scale=Math.min(680/b.width,510/b.height);const next=`matrix(${scale},0,0,${scale},${768-scale*(b.x+b.width/2)},${439-scale*(b.y+b.height/2)})`;
    fp.setAttribute('d',r.path);stage.classList.add('is-focused');focus.style.opacity='1';move('matrix(1,0,0,1,0,0)',next);transform=next;back.hidden=false;get('reserveMapTitle').textContent=r.name+' қорығы';get('reserveMapHint').textContent='Қорықтың үлкейтілген схемалық шекарасы';base.setAttribute('aria-hidden','true');area.querySelectorAll('g').forEach(g=>g.setAttribute('tabindex','-1'));get('reserveChoices').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.reserve===id)));display(r);
  }
  function reset(){if(!selected)return;const old=selected;selected=null;select.value='';stage.classList.remove('is-focused');const identity='matrix(1,0,0,1,0,0)';move(transform,identity,()=>{if(!selected)focus.style.opacity='0';});transform=identity;if(reduce.matches)focus.style.opacity='0';back.hidden=true;get('reserveMapTitle').textContent='Қазақстанның 10 қорығы';get('reserveMapHint').textContent='Жасыл аумақты таңдаңыз';base.removeAttribute('aria-hidden');area.querySelectorAll('g').forEach(g=>g.setAttribute('tabindex','0'));get('reserveChoices').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));get('reserveResults').hidden=true;get('reservePrompt').hidden=false;get('reserveChoices').querySelector(`[data-reserve="${old}"]`)?.focus({preventScroll:true});}
  select.onchange=()=>choose(select.value);back.onclick=reset;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected&&!get('detail').open)reset();});
})();
