/* Quiz: questions from the site's existing catalogue. Static hosting uses a
   device-local leaderboard; the optional Python server enables shared ranks. */
const WildlifeQuizCore=(()=>{
  const count=20, duration=600, bank=new Map(QW_QUIZ_BANK.map(q=>[q.id,q]));
  const group=new Map();for(const q of bank.values()){if(!group.has(q.animal))group.set(q.animal,[]);group.get(q.animal).push(q.id);}
  function shuffle(items,rng=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function generate(rng=Math.random){return shuffle([...group.keys()],rng).slice(0,count).map(a=>({id:shuffle(group.get(a),rng)[0],order:shuffle([0,1,2,3],rng)}));}
  function validateQuestions(list){return Array.isArray(list)&&list.length===count&&new Set(list.map(e=>bank.get(e?.id)?.animal)).size===count&&list.every(e=>bank.has(e.id)&&Array.isArray(e.order)&&e.order.length===4&&new Set(e.order).size===4&&e.order.every(n=>Number.isInteger(n)&&n>=0&&n<4));}
  function score(questions,answers){return questions.reduce((n,q)=>n+(answers[q.id]===bank.get(q.id).answer?1:0),0);}
  function validName(raw){const name=String(raw??'').trim().replace(/\s+/g,' ');return name.length>=2&&name.length<=24&&/\p{L}/u.test(name)&&/^[\p{L}\p{N} _-]+$/u.test(name)?name:null;}
  function rank(records){const best=new Map();for(const row of records){if(!row||!validName(row.nickname)||!Number.isInteger(row.score)||row.score<0||row.score>20||!Number.isInteger(row.seconds)||row.seconds<0||row.seconds>600)continue;const key=row.nickname.toLocaleLowerCase(),old=best.get(key);if(!old||row.score>old.score||row.score===old.score&&row.seconds<old.seconds)best.set(key,row);}return [...best.values()].sort((a,b)=>b.score-a.score||a.seconds-b.seconds||((a.finished||0)-(b.finished||0))).slice(0,3);}
  function remaining(deadline,now=Date.now()){return Math.max(0,Math.min(duration,Math.ceil((deadline-now)/1000)));}
  return {count,duration,bank,group,shuffle,generate,validateQuestions,score,validName,rank,remaining};
})();
(()=>{
 'use strict';
 const root=document.getElementById('quizApp');if(!root)return;
 const C=WildlifeQuizCore,lang=WildlifeI18n.lang,L=(kk,ru,en)=>WildlifeI18n.L(kk,ru,en);
 const keys={active:'qw-quiz-attempt-v56',rank:'qw-quiz-rank-v56'};
 const read=(storage,key,fallback)=>{try{return JSON.parse(storage.getItem(key)||'null')??fallback}catch{return fallback}};
 const write=(storage,key,value)=>{try{storage.setItem(key,JSON.stringify(value))}catch{}};
 const remove=(storage,key)=>{try{storage.removeItem(key)}catch{}};
 const session=(()=>{try{return window.sessionStorage}catch{return null}})(),local=(()=>{try{return window.localStorage}catch{return null}})();
 const el=(tag,cls='',text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const append=(parent,...children)=>{parent.append(...children);return parent};
 const button=(text,fn,cls='quiz-btn')=>{const e=el('button',cls,text);e.type='button';e.addEventListener('click',fn);return e};
 const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 let state=null, timer=null, busy=false, mode='local', sharedRows=[], rankBox=null, timerEl=null, timerWrap=null, focusNext=false;
 let canFetch=/^https?:$/.test(location.protocol);
 const api=async(path,payload)=>{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),4000);try{const r=await fetch('/api/quiz/'+path,{method:payload?'POST':'GET',headers:payload?{'Content-Type':'application/json'}:undefined,body:payload?JSON.stringify(payload):undefined,signal:controller.signal,cache:'no-store'});if(!r.ok)throw Error('request');return await r.json()}finally{clearTimeout(timeout)}};
 const localRecords=()=>{const r=read(local,keys.rank,[]);return Array.isArray(r)?r:[]};
 function storeResult(nickname,score,seconds){const all=localRecords();const record={nickname,score,seconds,finished:Date.now()};const key=nickname.toLocaleLowerCase();const old=all.find(r=>r?.nickname?.toLocaleLowerCase()===key);if(!old||score>old.score||score===old.score&&seconds<old.seconds){write(local,keys.rank,[...all.filter(r=>r?.nickname?.toLocaleLowerCase()!==key),record].sort((a,b)=>b.score-a.score||a.seconds-b.seconds).slice(0,200));}}
 function persist(){if(state)write(session,keys.active,state);else remove(session,keys.active);}
 function restore(){
  const raw=read(session,keys.active,null);
  if(!raw||!C.validName(raw.nickname)||!C.validateQuestions(raw.questions)||!Number.isFinite(raw.deadline)||!raw.answers||typeof raw.answers!=='object')return;
  raw.answers=Object.fromEntries(Object.entries(raw.answers).filter(([id,v])=>raw.questions.some(q=>q.id===id)&&Number.isInteger(v)&&v>=0&&v<4));
  raw.index=Math.min(19,Math.max(0,Math.trunc(raw.index)||0));
  raw.started=raw.deadline-C.duration*1000;
  if(raw.result&&(!Number.isInteger(raw.result.score)||!Number.isInteger(raw.result.seconds)))raw.result=null;
  state=raw;
 }
 function modeLabel(){return mode==='shared'?L('Ортақ рейтинг · сервер','Общий рейтинг · сервер','Shared leaderboard · server'):L('Жергілікті рейтинг · осы браузер','Локальный рейтинг · этот браузер','Local leaderboard · this browser')}
 function leaderboard(){
  const card=el('aside','quiz-card');append(card,el('h2','',L('Үздік 3 оқырман','Топ-3 читателя','Top 3 readers')));
  rankBox=el('div');card.append(rankBox);drawRanking();return card;
 }
 function drawRanking(){
  if(!rankBox||!rankBox.isConnected&&rankBox.parentNode===null)return;
  const rows=C.rank(mode==='shared'?sharedRows:localRecords());
  rankBox.replaceChildren(el('span','quiz-mode',modeLabel()));
  if(!rows.length){rankBox.append(el('div','quiz-empty',L('Әзірге нәтиже жоқ. Бірінші болып тест тапсырыңыз!','Пока нет результатов. Пройдите тест первым!','No results yet. Be the first to take the quiz!')));return}
  const list=el('ol','quiz-lb');rows.forEach((r,i)=>{const li=el('li');const name=el('div','quiz-reader',r.nickname);name.append(el('small','',fmt(r.seconds)));append(li,el('span','quiz-rank r'+(i+1),String(i+1)),name,el('span','quiz-score',r.score+'/20'));list.append(li)});rankBox.append(list);
  rankBox.append(el('p','quiz-muted',L('Бір лақап аттың ең жоғары балы есептеледі. Балл тең болса — уақыты аз нәтиже жоғары.','Учитывается лучший результат каждого псевдонима; при равных баллах выше тот, кто быстрее.','Each nickname’s best score counts; ties are ranked by shortest completion time.')));
 }
 async function detect(){if(!canFetch)return;try{const data=await api('leaderboard');if(data.mode==='shared'&&Array.isArray(data.leaderboard)&&(!state||state.token&&(!state.result||state.result.shared))){mode='shared';sharedRows=data.leaderboard;drawRanking()}}catch{/* Static sites and file mode remain local. */}}
 function screen(){root.replaceChildren();rankBox=null;timerEl=null;timerWrap=null;}
 function heading(text){return el('h1','',text)}
 function landing(){
  stopTimer();screen();
  const hero=el('section','quiz-hero');append(hero,el('div','eyebrow','QAZAQ WILDLIFE / QUIZ'),heading(L('Жабайы табиғатты қаншалықты білесіз?','Насколько хорошо вы знаете дикую природу?','How well do you know wildlife?')),el('p','',L('Қазақстан жануарлары туралы біліміңізді тексеріңіз. Әр әрекетте жаңа сұрақтар іріктеледі.','Проверьте свои знания о животных Казахстана. В каждой попытке — новая подборка вопросов.','Test your knowledge of Kazakhstan’s wildlife with a fresh selection of questions every time.')));
  const card=el('section','quiz-card'),metrics=el('div','quiz-metrics');
  [[String(C.count),L('сұрақ','вопросов','questions')],['10 '+L('мин','мин','min'),L('уақыт','время','time')],[String(C.bank.size),L('сұрақ банкі','банк вопросов','question bank')]].forEach(([val,l])=>metrics.append(append(el('div','quiz-metric'),el('strong','',val),el('span','',l))));
  append(card,el('h2','',L('Тестті бастау','Начать тест','Start the quiz')),el('p','',L('77 жануардың каталогынан 20 сұрақ кездейсоқ таңдалады. Әр дұрыс жауап — 1 балл. Уақыт біткенде тест автоматты түрде аяқталады.','Случайные 20 вопросов из каталога 77 животных. Каждый правильный ответ — 1 балл. По истечении времени тест завершится автоматически.','20 random questions about the 77 catalogue animals. Each correct answer earns 1 point. The quiz finishes automatically when time runs out.')),metrics);
  const form=el('form','quiz-form'),label=el('label','',L('Рейтингтегі лақап атыңыз','Псевдоним в рейтинге','Leaderboard nickname')),input=el('input'),message=el('p','quiz-feedback'),submit=el('button','quiz-btn',L('Тестілеуді бастау →','Начать тест →','Start quiz →'));
  input.id='quizNickname';label.htmlFor=input.id;input.required=true;input.minLength=2;input.maxLength=24;input.autocomplete='off';input.placeholder=L('Мысалы, Барыс77','Например, Bars77','For example, Barys77');message.setAttribute('role','status');submit.type='submit';
  append(form,label,input,el('small','quiz-muted',L('Лақап ат қолданыңыз. Телефон, пошта немесе басқа жеке ақпарат енгізбеңіз.','Используйте псевдоним. Не указывайте телефон, почту и другие личные данные.','Use a nickname. Do not enter a phone number, email or other personal information.')),submit,message);card.append(form);
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(busy)return;const name=C.validName(input.value);
   if(!name){message.textContent=L('2–24 таңбадан тұратын лақап ат енгізіңіз (әріп, сан, бос орын, - немесе _).','Введите псевдоним из 2–24 символов (буквы, цифры, пробел, - или _).','Enter a 2–24 character nickname (letters, numbers, spaces, - or _).');return}
   busy=true;submit.disabled=true;
   let selected=C.generate(),token=null;
   if(mode==='shared'){try{const data=await api('start',{nickname:name});if(typeof data.token!=='string'||!C.validateQuestions(data.questions))throw Error('invalid');selected=data.questions;token=data.token;}catch{mode='local';}}
   const now=Date.now();state={nickname:name,questions:selected,answers:{},index:0,started:now,deadline:now+C.duration*1000,token,result:null};persist();busy=false;renderQuiz(true);startTimer();
  });
  const layout=append(el('div','quiz-layout'),card,leaderboard());root.append(hero,layout);drawRanking();
 }
 function tick(){
  if(!state||state.result||busy)return;
  const remain=C.remaining(state.deadline);if(timerEl)timerEl.textContent=fmt(remain);if(timerWrap)timerWrap.classList.toggle('urgent',remain<=60);
  if(remain===0)finish(true);
 }
 function startTimer(){stopTimer();tick();if(state&&!state.result)timer=setInterval(tick,250);}
 function stopTimer(){if(timer!==null)clearInterval(timer);timer=null;}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
 function move(i){if(!state||busy||C.remaining(state.deadline)===0){tick();return}state.index=Math.min(C.count-1,Math.max(0,i));persist();renderQuiz(true);}
 function renderQuiz(focus=false){
  screen();
  const header=el('div','quiz-session-head');const titles=el('div');append(titles,el('div','eyebrow','QAZAQ WILDLIFE / QUIZ'),heading(L('Жануарлар викторинасы','Викторина о животных','Wildlife quiz')));
  timerWrap=el('div','quiz-timer');timerEl=el('b','',fmt(C.remaining(state.deadline)));timerEl.id='quizTime';append(timerWrap,el('small','',L('Қалған уақыт','Осталось времени','Time remaining')),timerEl);header.append(titles,timerWrap);root.append(header);
  const answered=Object.keys(state.answers).length,cur=state.questions[state.index],q=C.bank.get(cur.id);
  const card=el('section','quiz-card'),progress=el('div','quiz-progress'),bar=el('span');bar.style.width=(answered/C.count*100)+'%';progress.append(bar);
  const small=el('div','quiz-muted',L('Сұрақ '+(state.index+1)+' / 20','Вопрос '+(state.index+1)+' / 20','Question '+(state.index+1)+' / 20'));
  const question=el('h2','quiz-question',q.prompt[lang]);question.tabIndex=-1;append(card,small,progress,question);
  const choices=el('div','quiz-choices');choices.setAttribute('role','group');choices.setAttribute('aria-label',L('Жауап нұсқалары','Варианты ответа','Answer choices'));
  cur.order.forEach((choice,j)=>{const b=button('',()=>{if(busy||C.remaining(state.deadline)===0){tick();return}state.answers[cur.id]=choice;persist();renderQuiz();},'quiz-choice');b.setAttribute('aria-pressed',String(state.answers[cur.id]===choice));append(b,el('span','quiz-letter','ABCD'[j]),el('span','',q.options[choice][lang]));choices.append(b)});
  card.append(choices);
  const controls=el('div','quiz-controls');const prev=button(L('← Алдыңғы','← Назад','← Previous'),()=>move(state.index-1),'quiz-btn secondary');prev.disabled=state.index===0;
  const next=button(state.index===19?L('Тесті аяқтау','Завершить тест','Finish quiz'):L('Келесі →','Далее →','Next →'),()=>state.index===19?requestFinish():move(state.index+1));append(controls,prev,next);card.append(controls);
  const status=el('aside','quiz-card');append(status,el('h2','',L('Сұрақтар','Вопросы','Questions')),el('p','quiz-muted',L(answered+' / 20 жауап берілді',answered+' / 20 отвечено',answered+' / 20 answered')));
  const grid=el('div','quiz-nav-grid');state.questions.forEach((item,i)=>{const b=button(String(i+1),()=>move(i),'quiz-num'+(Object.hasOwn(state.answers,item.id)?' answered':'')+(i===state.index?' current':''));b.setAttribute('aria-label',L('Сұрақ '+(i+1),'Вопрос '+(i+1),'Question '+(i+1)));if(i===state.index)b.setAttribute('aria-current','step');grid.append(b)});status.append(grid);
  const legend=el('div','quiz-legend');for(const [cls,label] of [['yes',L('Белгіленген','Отвечено','Answered')],['',L('Жауапсыз','Без ответа','Unanswered')]])legend.append(append(el('span'),el('i','quiz-dot '+cls),document.createTextNode(label)));status.append(legend,button(L('Тесті аяқтау','Завершить тест','Finish quiz'),requestFinish,'quiz-btn quiz-finish'));
  const layout=append(el('div','quiz-layout'),card,status);root.append(layout);if(focus){question.focus({preventScroll:true});if(window.innerWidth<800)root.scrollIntoView({block:'start',behavior:'auto'})}
 }
 function requestFinish(){if(busy)return;const unanswered=C.count-Object.keys(state.answers).length;
  if(unanswered&&!window.confirm(L('Жауап берілмеген '+unanswered+' сұрақ бар. Тесті аяқтайсыз ба?','Без ответа: '+unanswered+'. Завершить тест?','There are '+unanswered+' unanswered questions. Finish the quiz?')))return;
  finish(false);
 }
 async function finish(expired){
  if(busy||!state||state.result)return;busy=true;stopTimer();
  const score=C.score(state.questions,state.answers),seconds=expired?C.duration:Math.min(C.duration,Math.max(0,Math.ceil((Date.now()-state.started)/1000)));
  // Immediately keep the result in this tab before any network request.
  state.result={score,seconds,expired,shared:false};persist();
  if(state.token){
    try{const r=await api('submit',{token:state.token,answers:state.answers});if(!Number.isInteger(r.score)||!Number.isInteger(r.seconds)||!Array.isArray(r.leaderboard))throw Error('result');state.result={score:r.score,seconds:r.seconds,expired,shared:true};mode='shared';sharedRows=r.leaderboard;}
    catch{mode='local';}
  }
  if(!state.result.shared){mode='local';storeResult(state.nickname,state.result.score,state.result.seconds);}
  persist();busy=false;renderResult();
 }
 function renderResult(){
  stopTimer();screen();const r=state.result,answered=Object.keys(state.answers).length;
  const header=el('div','quiz-result-title'),copy=el('div');append(copy,el('div','eyebrow','QAZAQ WILDLIFE / QUIZ'),heading(r.expired?L('Уақыт аяқталды!','Время истекло!','Time is up!'):L('Тест аяқталды!','Тест завершён!','Quiz completed!')),el('p','',L('Жарайсыз! Өз жауабыңызды тексеріп, жаңа тестті бастай аласыз.','Проверьте ответы и начните новую попытку.','Review your answers and try a new quiz.')));header.append(copy,el('div','quiz-result-big',r.score+'/20'));root.append(header);
  const card=el('section','quiz-card'),summary=el('div','quiz-summary');append(card,el('h2','',L('Сіздің нәтижеңіз','Ваш результат','Your result')));
  for(const [num,label] of [[r.score,L('Дұрыс','Верно','Correct')],[answered-r.score,L('Қате','Неверно','Incorrect')],[C.count-answered,L('Жауапсыз','Без ответа','Unanswered')],[fmt(r.seconds),L('Уақыт','Время','Time')]])summary.append(append(el('div'),el('strong','',String(num)),el('span','quiz-muted',label)));
  card.append(summary,button(L('Жаңа нұсқаны бастау','Начать новый вариант','Start a new quiz'),()=>{state=null;persist();landing();detect();},'quiz-btn'));
  if(state.token&&!r.shared)card.append(el('p','quiz-muted',L('Сервермен байланыс болмады немесе уақыт өтіп кетті. Нәтиже осы браузерде сақталды.','Сервер недоступен или истёк срок попытки; результат сохранён в этом браузере.','The server was unavailable or the attempt expired; the result was saved in this browser.')));
  const layout=append(el('div','quiz-layout'),card,leaderboard());root.append(layout);drawRanking();
  const review=el('details','quiz-card quiz-review'),summaryTitle=el('summary','',L('20 сұрақтың дұрыс жауаптарын көру','Посмотреть правильные ответы на 20 вопросов','Review all 20 correct answers')),list=el('ol');
  state.questions.forEach(item=>{const q=C.bank.get(item.id),v=state.answers[item.id],right=v===q.answer,li=el('li');li.append(el('strong','',q.prompt[lang]));li.append(el('p',right?'correct':'wrong',L('Сіздің жауабыңыз: ','Ваш ответ: ','Your answer: ')+(v===undefined?L('Жауап берілмеді','Нет ответа','Unanswered'):q.options[v][lang])));li.append(el('p','correct',L('Дұрыс жауап: ','Правильный ответ: ','Correct answer: ')+q.options[q.answer][lang]));const link=el('a','',q.source[lang]);link.href='index.html?lang='+lang+'&guide=catalog&animal='+encodeURIComponent(q.animal)+'#catalog';li.append(link);list.append(li);});append(review,summaryTitle,list);root.append(review);
 }
 restore();if(state){if(state.result){if(state.result.shared)mode='shared';else storeResult(state.nickname,state.result.score,state.result.seconds);renderResult();}else{renderQuiz();startTimer();}}else landing();detect();
})();
