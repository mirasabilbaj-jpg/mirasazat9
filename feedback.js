/* V54: offline feedback draft. No network requests, storage or automatic sending. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id), form=$('feedbackForm');
  if(!form)return;
  const L=WildlifeI18n.L, topic=$('feedbackTopic'), email=$('feedbackEmail'), phone=$('feedbackPhone'), message=$('feedbackMessage'), preview=$('feedbackPreview'), draft=$('feedbackDraft'), copy=$('feedbackCopy'), status=$('feedbackStatus'), prepare=$('feedbackPrepare'), count=$('feedbackCount');
  const text={
    title:L('Хабарлама дайын','Сообщение готово','Message ready'),
    note:L('Хабарламаны тексеріңіз. Қажет болса, көшіріп алыңыз. Ешқандай ақпарат жіберілген жоқ.','Проверьте сообщение и при необходимости скопируйте. Ничего не было отправлено.','Review the message and copy it if needed. Nothing has been sent.'),
    copy:L('Хабарламаны көшіру','Копировать сообщение','Copy message'),
    copied:L('Хабарлама көшірілді.','Сообщение скопировано.','Message copied.'),
    manual:L('Автоматты көшіру қолжетімсіз. Белгіленген мәтінді қолмен көшіріңіз.','Автоматическое копирование недоступно. Скопируйте выделенный текст вручную.','Automatic copying is unavailable. Copy the selected text manually.'),
    empty:L('Хабарламаны жазыңыз.','Напишите сообщение.','Please write a message.'),
    topic:L('Тақырып','Тема','Topic'),
    email:L('Электрондық пошта','Электронная почта','Email'),
    phone:L('Телефон','Телефон','Phone'),
    message:L('Хабарлама','Сообщение','Message')
  };
  $('feedbackPreviewTitle').textContent=text.title;
  $('feedbackPreviewNote').textContent=text.note;
  copy.textContent=text.copy;
  prepare.disabled=false;
  function invalidate(){preview.hidden=true;draft.value='';status.textContent='';}
  function updateCount(){count.textContent=message.value.length+' / 1500';message.setCustomValidity('');}
  form.addEventListener('input',()=>{updateCount();invalidate();});
  form.addEventListener('change',invalidate);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!message.value.trim()){message.setCustomValidity(text.empty);message.reportValidity();return;}
    if(!form.checkValidity())return;
    const lines=['Qazaq Wildlife — '+L('Кері байланыс','Обратная связь','Feedback'),text.topic+': '+topic.options[topic.selectedIndex].textContent.trim()];
    if(email.value.trim())lines.push(text.email+': '+email.value.trim());
    if(phone.value.trim())lines.push(text.phone+': '+phone.value.trim());
    lines.push('',text.message+':',message.value.trim());
    draft.value=lines.join('\n');preview.hidden=false;status.textContent=text.title;
    preview.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
  });
  form.addEventListener('reset',()=>{invalidate();message.setCustomValidity('');requestAnimationFrame(updateCount);});
  copy.addEventListener('click',async()=>{
    if(!draft.value)return;
    try{if(!navigator.clipboard?.writeText)throw Error('clipboard unavailable');await navigator.clipboard.writeText(draft.value);status.textContent=text.copied;}
    catch{
      draft.focus();draft.select();draft.setSelectionRange(0,draft.value.length);
      let copied=false;try{copied=document.execCommand('copy');}catch{}
      status.textContent=copied?text.copied:text.manual;
    }
  });
})();
