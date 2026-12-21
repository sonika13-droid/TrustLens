(()=>{
  const $=id=>document.getElementById(id);
  const body=document.body;
  const local=location.protocol==='file:';
  let ready=false, installer, session=0;
  const I18n=()=>window.TrustLensI18n;
  const currentLang=()=>($('lang')?.value||document.documentElement.lang||'en').toLowerCase().split(/[-_]/)[0];
  const tr=(key,fallback)=>{const i=I18n();return i?i.t(currentLang(),key):fallback;};
  function applyLang(lang){
    const i=I18n();if(!i)return;
    const l=lang||currentLang();
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const key=el.getAttribute('data-i18n');
      if(key==='install'&&installer) el.textContent=i.t(l,'installReady');
      else el.textContent=i.t(l,key);
    });
    const [nav,settings]=({
      en:['Main','Reading settings'],hi:['मुख्य मेन्यू','पढ़ने की सेटिंग'],kn:['ಮುಖ್ಯ ಮೆನು','ಓದುವ ಸೆಟ್ಟಿಂಗ್‌ಗಳು']
    })[l]||['Main','Reading settings'];
    $('nav').setAttribute('aria-label',nav);
    $('settings').setAttribute('aria-label',settings);
    $('lang').setAttribute('aria-label',i.t(l,'language'));
    listVoices();
  }
  window.TrustLensAccess={applyLang,listVoices};
  const speech=()=>window.TrustLensNative||window.speechSynthesis;
  function appearance(){
    body.classList.toggle('senior',$('senior').checked);
    body.classList.toggle('contrast',$('contrast').checked);
    body.dataset.size=$('size').value;
  }
  document.querySelector('.skip').addEventListener('click',event=>{
    event.preventDefault();
    $('main').focus();
    $('main').scrollIntoView?.({block:'start'});
  });
  $('settings').addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      event.preventDefault();
      $('settings').hidden=true;
      $('access').setAttribute('aria-expanded','false');
      $('access').focus();
    }
  });
  $('access').onclick=()=>{
    $('settings').hidden=!$('settings').hidden;
    $('access').setAttribute('aria-expanded',String(!$('settings').hidden));
    if(!$('settings').hidden){listVoices();$('senior').focus();}
  };
  for(const key of ['senior','contrast','size']) $(key).onchange=appearance;
  $('reset-access').onclick=()=>{
    $('senior').checked=$('contrast').checked=false;
    $('size').value='normal';$('speed').value='1';appearance();
  };
  function announce(s){
    $('voice-status').textContent=s;
    const label=document.querySelector('.result-status');
    if(label){
      label.textContent=s;
      document.querySelector('.result-stop').hidden=$('stop').hidden;
    }
  }
  function stop(){
    session++;
    window.TrustLensReader?.stop();
    speech()?.cancel();
    $('stop').hidden=true;
    announce('');
  }
  $('stop').onclick=stop;
  function listVoices(){
    const list=$('local-voices');
    const names=(speech()?.getVoices()||[]).filter(v=>v.localService).map(v=>v.name+' ('+v.lang+')');
    if(!names.length)names.push(tr('voicesNone','None detected'));
    list.replaceChildren(...names.map(name=>{const li=document.createElement('li');li.textContent=name;return li;}));
  }
  listVoices();
  if(window.speechSynthesis && 'onvoiceschanged' in window.speechSynthesis){
    window.speechSynthesis.onvoiceschanged=listVoices;
  }
  function pickVoice(synth, language){
    const voices=(synth?.getVoices()||[]).filter(v=>v.localService && v.lang && v.lang.toLowerCase().split(/[-_]/)[0]===language);
    return voices.find(v=>v.lang.toLowerCase().endsWith('-in'))||voices[0]||null;
  }
  function splitSpeech(text){
    const sentences=text.trim().split(/(?<=[।.?!])\s+/);
    const chunks=[];
    for(const sentence of sentences){
      for(const word of sentence.split(/\s+/)){
        if(!word)continue;
        if(!chunks.length||chunks.at(-1).length+word.length+1>160) chunks.push(word);
        else chunks[chunks.length-1]+=' '+word;
      }
    }
    return chunks;
  }
  $('listen').onclick=()=>{
    stop();
    const synth=speech(), main=$('main');
    const target=main.querySelector('.debrief,.scene,.finding,.practice,.sim .sim-grid')||main.querySelector('.literacy')||main;
    const language=(target.closest('[lang]')?.lang||currentLang()).toLowerCase().split(/[-_]/)[0];
    const voice=pickVoice(synth,language);
    if(!voice || (!window.TrustLensNative&&!window.SpeechSynthesisUtterance)){
      const label=(I18n()?.LANGS?.[language])||language;
      announce(tr('voiceMissing','No on-device {lang} voice found.').replace('{lang}',label));
      return;
    }
    const copy=target.cloneNode(true);
    const action=main.querySelector('.answer .next-step');
    if(action&&target.matches('.finding'))copy.append(action.cloneNode(true));
    copy.querySelectorAll('textarea,input,select,.private-source,[hidden],.no-speech').forEach(n=>n.remove());
    copy.querySelectorAll('p,li,button,h1,h2,h3,div,strong,label,legend').forEach(n=>n.append(' '));
    const parts=splitSpeech(copy.textContent);
    if(!parts.length)return;
    let i=0;
    const token=session;
    function next(){
      if(token!==session)return;
      if(i===parts.length){$('stop').hidden=true;announce('');return;}
      const text=parts[i++];
      const utterance=window.TrustLensNative?{text}:new SpeechSynthesisUtterance(text);
      utterance.lang=voice.lang;utterance.voice=voice;
      utterance.rate=$('senior').checked?0.8:Number($('speed').value);
      utterance.onend=next;
      utterance.onerror=()=>{if(session===token){stop();announce(tr('voiceError','Voice unavailable. Try another installed voice.'));}};
      synth.speak(utterance);
    }
    $('stop').hidden=false;announce(tr('voiceReading','Reading with an on-device voice.'));next();
  };
  addEventListener('hashchange',stop);
  $('lang').addEventListener('change',()=>{stop();applyLang($('lang').value);});
  $('main').addEventListener('click',()=>{if(!$('stop').hidden)stop();},true);
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;$('install').textContent=tr('installReady','Install TrustLens');});
  const note=s=>$('install-status').textContent=s;
  $('install').onclick=async()=>{
    if(local){note(tr('offlineFile','This file works offline.'));return;}
    if(installer){await installer.prompt();installer=null;return;}
    note(tr(ready?'offlineReady':'offlinePending','')+' '+tr('installMenu',''));
  };
  if(!local && 'serviceWorker' in navigator){
    navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{ready=true;})
      .catch(()=>note(tr('offlineUnavailable','Offline installation unavailable.')));
  }
  applyLang(currentLang());
})();
