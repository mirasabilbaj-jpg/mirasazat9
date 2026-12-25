/* Barys, an offline-first three-language guide to the eight existing pages. */
(() => {
  'use strict';
  if(typeof BarysGuideEngine==='undefined'||typeof WildlifeI18n==='undefined')return;
  const E=BarysGuideEngine, M=typeof BarysGuideManual!=='undefined'?BarysGuideManual:null, lang=E.getLang(WildlifeI18n.lang), L=(kk,ru,en)=>E.say(lang,kk,ru,en);
  const $=id=>document.getElementById(id);
  const page=E.pageKey(location.pathname);
  const header=document.querySelector('body > header');
  if(!header||$('barysLauncher'))return;
  const storageKey='qw-barys-chat-v1', limit=32;
  let history=[], lastIds=[], lastTopic='', lastReserve='', status='closed', pending=false, timer=null, closeTimer=null;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  // Store locally, in this tab. The guide does not submit questions to servers.
  let storage=null;
  try{const s=sessionStorage;s.setItem(storageKey+'-test','1');s.removeItem(storageKey+'-test');storage=s;}catch{}
  function read(){
    try{
      const value=JSON.parse(storage?.getItem(storageKey)||'{}');
      if(Array.isArray(value.history))history=value.history.slice(-limit).filter(m=>m&&['user','guide'].includes(m.role)&&typeof m.text==='string').map(m=>({role:m.role,text:m.text.slice(0,12000),actions:Array.isArray(m.actions)?m.actions.filter(a=>a&&typeof a.label==='string'&&E.href(a,lang)).slice(0,7):[]}));
      lastIds=Array.isArray(value.lastIds)?value.lastIds.filter(id=>E.byId(id)).slice(0,3):[];
      lastTopic=typeof value.lastTopic==='string'?value.lastTopic:'';lastReserve=typeof value.lastReserve==='string'?value.lastReserve:'';
    }catch{}
  }
  function save(){try{storage?.setItem(storageKey,JSON.stringify({history:history.slice(-limit),lastIds,lastTopic,lastReserve}));}catch{}}
  read();
  const node=(tag,cls,txt)=>{const p=document.createElement(tag);if(cls)p.className=cls;if(txt!==undefined)p.textContent=txt;return p;};
  const btn=(cls,txt,aria)=>{const p=node('button',cls,txt);p.type='button';if(aria){p.setAttribute('aria-label',aria);p.title=aria;}return p;};
  const image=(cls,description='')=>{
    const p=node('picture',cls), src=node('source');
    src.media='(prefers-reduced-motion: reduce)';src.srcset='assets/barys/barys-still.webp';p.append(src);
    const img=node('img','');img.src='assets/barys/barys-idle.webp';img.alt=description;img.width=312;img.height=312;img.draggable=false;p.append(img);
    return p;
  };
  // Reserve a dedicated header cell; the character is not a floating overlay
  // covering navigation or the site's existing music widget.
  header.classList.add('has-barys-guide');
  const launcher=btn('barys-launcher',undefined,L('Барыс көмекшісін ашу','Открыть помощника Барыс','Open Barys virtual guide'));
  launcher.id='barysLauncher';launcher.setAttribute('aria-controls','barysPanel');launcher.setAttribute('aria-expanded','false');
  // The launcher has an always-visible explanation, not just an animal icon.
  launcher.setAttribute('data-original-kk','');
  const launcherCopy=node('span','barys-launcher-copy');
  const launcherLabel=node('span','barys-launcher-label',L('Барыс · виртуалды көмекші','Барыс · виртуальный помощник','Barys · Virtual guide'));
  const launcherShort=node('span','barys-launcher-short',L('Көмекші','Помощник','Virtual guide'));
  const launcherAction=node('span','barys-launcher-action');
  const launcherIcon=node('span','barys-launcher-chat-icon','');launcherIcon.setAttribute('aria-hidden','true');
  const launcherActionText=node('span','barys-launcher-action-text',L('Сұрақ қою','Задать вопрос','Ask a question'));
  launcherAction.append(launcherIcon,launcherActionText);launcherCopy.append(launcherLabel,launcherShort,launcherAction);
  launcher.append(image('barys-mascot'),launcherCopy,node('span','barys-launcher-dot',''));
  launcher.querySelector('.barys-launcher-dot').setAttribute('aria-hidden','true');
  header.append(launcher);
  const panel=node('aside','barys-panel');
  panel.id='barysPanel';panel.hidden=true;panel.inert=true;panel.setAttribute('aria-label',L('Барыс — Qazaq Wildlife көмекшісі','Барыс — помощник Qazaq Wildlife','Barys — Qazaq Wildlife Virtual Guide'));
  panel.setAttribute('aria-hidden','true');
  panel.setAttribute('data-original-kk',''); // Barys owns its localization; prevents alteration of user messages.
  const top=node('div','barys-top');
  const avatar=node('div','barys-chat-avatar');const still=node('img','');still.src='assets/barys/barys-still.webp';still.width=64;still.height=64;still.alt='';avatar.append(still);
  const headcopy=node('div','barys-headcopy');headcopy.append(node('strong','barys-title',L('Барыс','Барыс','Barys')),node('span','barys-subtitle',L('Qazaq Wildlife көмекшісі','Виртуальный гид Qazaq Wildlife','Qazaq Wildlife Virtual Guide')));
  const controls=node('div','barys-top-controls');
  const clear=btn('barys-icon','↺',L('Чат тарихын тазалау','Очистить историю','Clear chat history'));
  const minimize=btn('barys-icon','−',L('Чатты кішірейту','Свернуть чат','Minimize chat'));
  const close=btn('barys-icon','×',L('Чатты жабу','Закрыть чат','Close chat'));
  controls.append(clear,minimize,close);top.append(avatar,headcopy,controls);
  const main=node('div','barys-main');
  const hint=node('div','barys-hint');
  const hintPage=node('span','barys-hint-title',E.pageName(page,lang));
  const suggestion=E.suggestions(page,lang);
  hint.append(hintPage,node('p','',suggestion.text));
  const hintActions=node('div','barys-hint-actions');
  function makeLink(item,compact=false){
    const href=E.href(item,lang);if(!href)return null;
    const a=node('a',compact?'barys-quick-link':'barys-route',item.label);
    a.href=href;
    if(!compact){const arrow=node('span','barys-route-arrow','↗');arrow.setAttribute('aria-hidden','true');a.append(arrow);}
    a.addEventListener('click',()=>{save();changeStatus('closed',false);});
    return a;
  }
  suggestion.actions.forEach(item=>{const a=makeLink(item,true);if(a)hintActions.append(a);});hint.append(hintActions);
  const promptRow=node('div','barys-prompt-row');
  M?.prompts(page,lang).forEach((question,i)=>{
    const quick=btn('barys-prompt',i===0?L('Қалай қолданамын?','Как пользоваться?','How do I use this?'):L('Барлық функциялар','Все функции','All features'),question);
    quick.addEventListener('click',()=>ask(question));promptRow.append(quick);
  });
  hint.append(promptRow);
  const log=node('div','barys-log');log.id='barysConversation';log.setAttribute('role','log');log.setAttribute('aria-live','polite');log.setAttribute('aria-relevant','additions');
  const form=node('form','barys-form');const input=node('input','barys-input');input.type='text';input.maxLength=360;input.autocomplete='off';input.placeholder=L('Мысалы, қорық атауын бассам не болады?','Например, что произойдёт при нажатии?','E.g. What happens when I click a reserve?');input.setAttribute('aria-label',L('Барысқа сұрақ қою','Задать вопрос Барысу','Ask Barys a question'));
  const send=btn('barys-send','↑',L('Жіберу','Отправить','Send question'));send.type='submit';form.append(input,send);
  const mode=node('div','barys-mode',L('Сайт бойынша интерактивті нұсқаулық · офлайн','Интерактивный гид по сайту · офлайн','Interactive website handbook · offline'));
  main.append(hint,log,form,mode);panel.append(top,main);document.body.append(panel);
  const welcome={role:'guide',text:L('Сәлем! Мен Qazaq Wildlife сайтының виртуалды көмекшісімін. Әр бөлімнің қалай жұмыс істейтінін, қандай батырманы басу керегін және басқаннан кейін не шығатынын қадамдап түсіндіремін. Мысалы: «Қорықтар картасын қалай қолданамын?»','Привет! Я виртуальный гид Qazaq Wildlife. Объясню, как работает каждый раздел, какие кнопки нажимать и что появится после этого. Например: «Как пользоваться картой заповедников?»','Hello! I am the Qazaq Wildlife virtual guide. I can explain each section, which controls to click, and what happens next. For example: “How do I use the reserves map?”'),actions:[]};
  function scrollLog(){log.scrollTop=log.scrollHeight;}
  function display(m,reveal=false){
    const row=node('div','barys-message '+(m.role==='user'?'barys-user':'barys-guide'));
    const message=node('div','barys-message-text',m.text);
    row.append(message);
    if(m.actions?.length){const routes=node('div','barys-routes');m.actions.forEach(item=>{const link=makeLink(item);if(link)routes.append(link);});if(routes.childElementCount)row.append(routes);}
    log.append(row);
    if(reveal&&m.role==='guide')log.scrollTo({top:Math.max(0,row.offsetTop-10),behavior:'instant'});else scrollLog();
  }
  function redraw(){log.replaceChildren();display(welcome);history.forEach(m=>display(m));scrollLog();}
  redraw();
  function add(m){history.push(m);history=history.slice(-limit);save();display(m,true);}
  function topPosition(){
    const bottom=Math.max(0,header.getBoundingClientRect().bottom);
    const winHeight=window.visualViewport?.height||window.innerHeight;
    const y=Math.min(bottom+10,Math.max(8,winHeight-126));
    panel.style.setProperty('--barys-top',y+'px');
    panel.style.setProperty('--barys-available',Math.max(120,winHeight-y-12)+'px');
    document.documentElement.style.setProperty('--barys-header-offset',Math.ceil(bottom+16)+'px');
  }
  if(typeof ResizeObserver==='function')new ResizeObserver(topPosition).observe(header);
  window.addEventListener('resize',topPosition,{passive:true});
  window.visualViewport?.addEventListener('resize',topPosition,{passive:true});
  window.addEventListener('scroll',topPosition,{passive:true});
  topPosition();
  function changeStatus(next,focus=true){
    if(!['closed','minimized','open'].includes(next))return;
    clearTimeout(closeTimer);
    status=next;topPosition();
    launcher.setAttribute('aria-expanded',String(next==='open'));
    launcher.classList.toggle('barys-active',next==='open');
    launcherActionText.textContent=next==='open'?L('Чатты жабу','Закрыть чат','Close chat'):L('Сұрақ қою','Задать вопрос','Ask a question');
    launcher.setAttribute('aria-label',next==='open'?L('Барыс чатын жабу','Закрыть чат Барыса','Close Barys chat'):L('Барыс көмекшісін ашу','Открыть помощника Барыс','Open Barys virtual guide'));
    if(next==='closed'){
      panel.classList.remove('is-visible','is-minimized');panel.inert=true;panel.setAttribute('aria-hidden','true');
      closeTimer=setTimeout(()=>{if(status==='closed')panel.hidden=true;},reduce.matches?0:220);
      if(focus)launcher.focus({preventScroll:true});
      return;
    }
    panel.hidden=false;panel.inert=false;panel.setAttribute('aria-hidden','false');
    panel.classList.toggle('is-minimized',next==='minimized');
    minimize.textContent=next==='minimized'?'+':'−';
    minimize.setAttribute('aria-label',next==='minimized'?L('Чатты ашу','Развернуть чат','Expand chat'):L('Чатты кішірейту','Свернуть чат','Minimize chat'));
    minimize.title=minimize.getAttribute('aria-label');
    main.inert=next==='minimized';main.setAttribute('aria-hidden',String(next==='minimized'));
    requestAnimationFrame(()=>{if(status!=='closed')panel.classList.add('is-visible');});
    if(next==='open'){scrollLog();if(focus&&!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});}
    else if(focus)minimize.focus({preventScroll:true});
  }
  launcher.onclick=()=>changeStatus(status==='open'?'closed':'open');
  minimize.onclick=()=>changeStatus(status==='minimized'?'open':'minimized');
  close.onclick=()=>changeStatus('closed');
  clear.onclick=()=>{clearTimeout(timer);pending=false;send.disabled=false;input.value='';history=[];lastIds=[];lastTopic='';lastReserve='';save();redraw();input.focus({preventScroll:true});};
  // Capture Escape only when the guide is open, without breaking the original map controls.
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&status!=='closed'&&(panel.contains(document.activeElement)||document.activeElement===launcher)){e.stopPropagation();changeStatus('closed');}},true);
  function ask(q){
    q=String(q||'').trim();if(!q||pending)return;
    pending=true;send.disabled=true;input.value='';add({role:'user',text:q,actions:[]});
    const typing=node('div','barys-message barys-guide barys-typing');typing.setAttribute('aria-label',L('Барыс жауап дайындап жатыр','Барыс печатает','Barys is typing'));
    for(let j=0;j<3;j++)typing.append(node('i',''));
    log.append(typing);scrollLog();
    let result;
    try{result=M?M.answer(q,lang,page,{lastIds,lastTopic,lastReserve,activeReserve:$('reserveSelect')?.value||'',activeRegion:$('region')?.value||'',activeSpecies:$('popSpecies')?.value||''}):E.answer(q,lang,page,lastIds);}
    catch(err){console.warn('Barys guide handbook fallback',err);result=E.answer(q,lang,page,lastIds);}
    timer=setTimeout(()=>{
      typing.remove();pending=false;send.disabled=false;
      if(result.ids?.length)lastIds=result.ids;
      if(result.topic)lastTopic=result.topic; if(result.reserve!==undefined)lastReserve=result.reserve;
      add({role:'guide',text:result.text,actions:result.actions||[]});
      if(status==='open'&&!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});
    },reduce.matches?0:480+Math.min(q.length*4,420));
  }
  form.addEventListener('submit',event=>{event.preventDefault();ask(input.value);});
  // Deep links are resolved only against the existing, local controls.
  // No separate duplicated animal profile or scientific value is created.
  const params=new URLSearchParams(location.search);
  const route=params.get('guide'), animal=E.byId(params.get('animal')), second=E.byId(params.get('second'));
  const change=(el,val,event='change')=>{if(!el)return false;el.value=val;el.dispatchEvent(new Event(event,{bubbles:true}));return true;};
  const scrollTo=(el,behavior='smooth')=>{if(!el)return;el.style.scrollMarginTop='var(--barys-header-offset, 130px)';el.scrollIntoView({block:'start',behavior:reduce.matches?'auto':behavior});};
  const outline=el=>{if(!el)return;el.classList.add('barys-target');el.setAttribute('data-barys-selected','true');};
  const card=id=>[...document.querySelectorAll('.animal[data-id]')].find(el=>el.dataset.id===id);
  function handleRoute(){
    if(!route)return;
    if(page==='home'&&route==='catalog'){
      if(animal&&$('search')){
        if($('category'))$('category').value='';
        change($('search'),animal.name,'input');outline(card(animal.id));
        scrollTo($('catalog'),'auto'); // catalogue stays visible; the specific animal's details open.
        card(animal.id)?.click();
      }else scrollTo($('catalog'));
    }else if(page==='analytics'&&route==='population'){
      if($('populationDisclosure'))$('populationDisclosure').open=true;
      if(animal)change($('popSpecies'),animal.id);
      scrollTo($('populationDynamics'));
    }else if(page==='analytics'&&route==='compare'){
      if($('compareDisclosure'))$('compareDisclosure').open=true;
      if(animal){const e=new CustomEvent('barys:compare',{detail:[animal.id,second?.id].filter(Boolean)});document.dispatchEvent(e);}
      scrollTo($('compareAnimals'));
    }else if(page==='analytics'&&route==='table'){
      if($('tableDisclosure'))$('tableDisclosure').open=true;
      if(animal)change($('search'),animal.name,'input');scrollTo($('tableDisclosure'));
    }else if(page==='analytics'&&route==='links')scrollTo($('links'));
    else if(page==='map'&&route==='map'){
      if(animal&&animal.regions?.length){
        change($('region'),String(animal.regions[0]));
        const selectedCard=card(animal.id);outline(selectedCard);if(selectedCard)selectedCard.parentElement.prepend(selectedCard);scrollTo($('map'),'auto');
      }else scrollTo($('map'));
    }else if(page==='reserves'&&route==='reserves'){
      const reserve=params.get('reserve');
      if(reserve&&[...($('reserveSelect')?.options||[])].some(o=>o.value===reserve))change($('reserveSelect'),reserve);
      if(animal){const selectedCard=card(animal.id);outline(selectedCard);if(selectedCard)selectedCard.parentElement.prepend(selectedCard);}scrollTo($('reserveStage'));
    }else if(page==='redbook'&&route==='redbook'){
      const thumbs=[...document.querySelectorAll('#bookThumbs .book-thumb')];
      const list=animals.filter(a=>a.red&&typeof conservation!=='undefined'&&conservation[a.id]);
      const idx=animal?list.findIndex(a=>a.id===animal.id):-1;
      if(idx>=0)thumbs[idx]?.click();scrollTo($('redBookApp'));
    }else if(page==='redbook'&&route==='videos')scrollTo($('redbook-videos'));
    else if(page==='authors'&&route==='feedback')scrollTo($('feedback'));
    else if(page==='assistant'&&route==='assistant'){
      if(animal&&$('question'))$('question').value=L(E.name(animal,lang)+' туралы айтып беріңіз.', 'Расскажите о виде «'+E.name(animal,lang)+'».','Tell me about '+E.name(animal,lang)+'.');
      scrollTo($('chatForm')); // do not submit a potentially paid API request automatically.
    }
  }
  // Wait until the original controls and language initialization have mounted.
  requestAnimationFrame(()=>requestAnimationFrame(handleRoute));
})();
