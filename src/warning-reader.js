// One user-initiated reading at a time. Never fall back to a network voice.
window.TrustLensReader = (() => {
  // Look the engine up on use. A platform bridge may install it after this script.
  const speech = () => window.speechSynthesis || window.TrustLensNative;
  speech()?.getVoices?.();
  const labels = {
    en: ['Read aloud','Stop reading','No local English voice available. Check device speech settings.','Could not read aloud. Try again.'],
    hi: ['सुनें','रोकें','हिन्दी की आवाज़ उपलब्ध नहीं है। डिवाइस की वॉइस सेटिंग जाँचें।','आवाज़ नहीं चली। फिर कोशिश करें।'],
    kn: ['ಓದಿ ಕೇಳಿಸಿ','ನಿಲ್ಲಿಸಿ','ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಸಾಧನದ ಸೆಟ್ಟಿಂಗ್ ಪರಿಶೀಲಿಸಿ.','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.']
  };
  let active;
  const preferences=new Map();
  function profiles(lang){
    const local=(speech()?.getVoices?.()||[]).filter(v=>v.localService && v.lang.toLowerCase().split(/[-_]/)[0]===lang);
    const rank=v=>{
      if(/premium|enhanced|natural|neural/i.test(v.name))return 100;
      if(/^Samantha\b/i.test(v.name))return 90;
      if(/^Rishi\b/i.test(v.name))return 85;
      if(/^Daniel\b/i.test(v.name))return 80;
      if(/-in$/i.test(v.lang||''))return 70;
      return v.default?60:0;
    };
    const voices=local.sort((a,b)=>rank(b)-rank(a));
    const options=[];
    for(const v of voices){
      if(options.length>=6)break;
      if(lang==='en' && rank(v)===0 && options.length>=3)continue;
      const id=[v.voiceURI,v.name,v.lang].join('|');
      if(options.some(o=>o.id===id))continue;
      const name=v.name||v.lang;
      if(lang==='hi'){
        options.push({id,voice:v,label:name+' · सहज',pitch:0.96,pace:0.92},
          {id:id+'-normal',voice:v,label:name+' · सामान्य',pitch:1,pace:1});
      }else options.push({id,voice:v,label:name,pitch:1,pace:1});
    }
    return options;
  }
  function spokenText(text,lang){
    if(lang!=='hi' && lang!=='en')return text;
    // Prepare captions and speech together so word offsets stay aligned.
    const clean=text.replace(/\s+[/—]\s+/g,', ').replace(/([।.!?])\.+/g,'$1');
    if(lang==='hi')return clean.replace(/ऑटो-डेबिट, बार-बार कटने वाले पैसे/g,'आपके खाते से पैसे अपने आप कट सकते हैं')
      .replace(/\bSMS\b/g,'एस एम एस').replace(/\bEMI\b/g,'ई एम आई')
      .replace(/\.(?=\s|$)/g,'।');
    return clean.replace(/Auto-debit, recurring charges/g,'Automatic and recurring payments');
  }
  function stop() {
    if (!active) return;
    active.reset();
    active = null;
    speech()?.cancel();
  }
  window.addEventListener('pagehide',stop);
  function control(lang,lines) {
    const [play,halt,missing,error] = labels[lang] || labels.en;
    const wrap=document.createElement('span');
    const button=document.createElement('button');
    button.type='button';
    button.textContent=play;
    const status=document.createElement('span');
    status.setAttribute('role','status');
    status.style.display='block';
    const caption=document.createElement('span');
    caption.lang=lang;
    caption.setAttribute('aria-hidden','true');
    caption.style.cssText='display:none;flex-basis:100%;box-sizing:border-box;width:100%;max-height:min(22vh,9em);overflow:auto;background:#e7f7f3;color:#123b40;font:500 17px/1.75 system-ui;border-radius:12px;padding:10px 14px;margin:6px 0;overflow-wrap:anywhere';
    const [pauseText,resumeText,speedText,settingsText]=lang==='hi'
      ? ['विराम दें','जारी रखें','गति','वॉइस सेटिंग खोलें'] : lang==='kn'
      ? ['ವಿರಾಮ','ಮುಂದುವರಿಸಿ','ವೇಗ','ಧ್ವನಿ ಸೆಟ್ಟಿಂಗ್ ತೆರೆಯಿರಿ'] : ['Pause','Resume','Speed','Open speech settings'];
    // Only a platform bridge offers this. It opens the device's own text-to-speech settings.
    function noVoice(){
      status.replaceChildren(missing);
      if(typeof speech()?.openSettings!=='function')return;
      const open=document.createElement('button');
      open.type='button';
      open.textContent=settingsText;
      open.onclick=()=>speech().openSettings();
      status.append(' ',open);
    }
    const pause=document.createElement('button');
    pause.type='button';
    pause.hidden=true;
    const speed=document.createElement('select');
    speed.setAttribute('aria-label',speedText);
    speed.style.cssText='font:600 14px system-ui;color:#154456;background:#eef7f6;border:1px solid #aed4ce;border-radius:8px;padding:8px 4px;cursor:pointer';
    for(const rate of [0.5,0.75,1,1.25,1.5,1.75,2]){
      speed.add(new Option(speedText+' '+rate+'×',String(rate),rate===1,rate===1));
    }
    const picker=document.createElement('select');
    picker.dataset.voice='';
    const voiceLabel=document.createElement('label');
    voiceLabel.style.cssText='display:inline-flex;align-items:center;gap:6px;max-width:100%;font:600 14px system-ui;white-space:normal;flex-wrap:wrap;min-width:0';
    voiceLabel.append(lang==='hi'?'आवाज़ चुनें':lang==='kn'?'ಧ್ವನಿ ಆಯ್ಕೆಮಾಡಿ':'Choose voice',picker);
    picker.style.cssText=speed.style.cssText+';max-width:100%;min-width:0;width:min(100%,14rem)';
    function refresh(){
      const options=profiles(lang);
      picker.replaceChildren(...options.map(o=>new Option(o.label,o.id)));
      picker.hidden=options.length<2;
      voiceLabel.style.display=picker.hidden?'none':'inline-flex';
      if(options.some(o=>o.id===preferences.get(lang)))picker.value=preferences.get(lang);
      return options.find(o=>o.id===picker.value);
    }
    refresh();
    if(!picker.options.length)speech()?.addEventListener?.('voiceschanged',()=>{
      refresh();
      if(picker.options.length && status.textContent.startsWith(missing))status.replaceChildren();
    },{once:true});
    picker.onchange=()=>{
      preferences.set(lang,picker.value);
      if(active?.button===button)active.switchVoice();
    };
    wrap.append(button,pause,speed,voiceLabel,status,caption);
    button.onclick=()=>{
      const same=active?.button===button;
      stop();
      if(same)return;
      status.textContent='';
      let profile=refresh();
      if(!profile || (!window.SpeechSynthesisUtterance && !window.TrustLensNative)){noVoice();return;}
      let timer, paused=false, generation=0, offset=0;
      pause.hidden=false;
      pause.textContent=pauseText;
      const session={button,reset:()=>{
        clearTimeout(timer);
        pause.hidden=true;
        pause.onclick=speed.onchange=null;
        caption.replaceChildren();
        caption.style.display='none';
        button.textContent=play;
      }};
      active=session;
      button.textContent=halt;
      let index=0;
      // Cancel only our own utterance. Resume from its last word even on voices
      // that ignore native pause or cannot change rate during speech.
      function interrupt(){
        generation++;
        clearTimeout(timer);
        speech()?.cancel();
      }
      pause.onclick=()=>{
        paused=!paused;
        pause.textContent=paused?resumeText:pauseText;
        if(paused)interrupt();
        else next(false,offset);
      };
      session.switchVoice=()=>{
        const selected=refresh();
        if(!selected){stop();noVoice();return;}
        profile=selected;
        if(!paused){interrupt();next(false,offset);}
      };
      speed.onchange=()=>{
        if(!paused){interrupt();next(false,offset);}
      };
      function next(failed=false,startAt=0){
        if(active!==session)return;
        if(failed || index===lines.length){
          session.reset();
          active=null;
          if(failed)status.textContent=error;
          return;
        }
        clearTimeout(timer);
        const text=spokenText(lines[index],lang);
        const current=++generation;
        offset=startAt;
        const u=window.SpeechSynthesisUtterance ? new SpeechSynthesisUtterance(text.slice(startAt)) : {text:text.slice(startAt)};
        // Speech offsets and match.index both count UTF-16 units. Keep Hindi vowel marks intact.
        const words=Array.from(text.matchAll(/\S+/gu));
        const mark=document.createElement('mark');
        mark.style.cssText='background:#ffda68;color:#242011;border-radius:4px;box-shadow:0 0 0 2px #ffda68';
        let timed=false;
        function highlight(i){
          if(active!==session || current!==generation || !words[i])return;
          const {index:start,0:word}=words[i];
          offset=start;
          mark.textContent=word;
          caption.replaceChildren(text.slice(0,start),mark,text.slice(start+word.length));
          caption.style.display='block';
          const box=caption.getBoundingClientRect(), rect=mark.getBoundingClientRect();
          if(rect.bottom>box.bottom-4 || rect.top<box.top+4)caption.scrollTop+=rect.top-box.top-box.height/3;
        }
        // Estimate progress only on voices that omit word events.
        function estimate(i){
          if(timed || !words[i] || active!==session || current!==generation)return;
          highlight(i);
          timer=setTimeout(()=>estimate(i+1),(Math.max(280,words[i][0].length*70)+(/[।.!?,]$/.test(words[i][0])?180:0))/u.rate);
        }
        u.onstart=()=>estimate(words.findIndex(m=>m.index>=startAt));
        u.onboundary=e=>{
          if(active!==session || current!==generation || e.name==='sentence')return;
          const i=words.findIndex(m=>m.index+m[0].length>startAt+e.charIndex);
          if(i<0)return;
          timed=true;
          clearTimeout(timer);
          highlight(i);
        };
        const {voice,pitch,pace}=profile;
        u.voice=voice;
        u.pitch=pitch;
        u.lang=voice.lang;
        u.rate=Number(speed.value)*pace;
        u.onend=()=>{if(current===generation){index++;next();}};
        u.onerror=()=>{if(current===generation)next(true);};
        try{speech().speak(u);}catch{next(true);}
      }
      next();
    };
    return wrap;
  }
  return {control,stop};
})();
