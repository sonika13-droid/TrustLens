(()=>{
  const $=id=>document.getElementById(id);
  const body=document.body;
  const local=location.protocol==='file:';
  let ready=false, installer, session=0;
  function appearance(){
    body.classList.toggle('senior',$('senior').checked);
    body.classList.toggle('contrast',$('contrast').checked);
    body.dataset.size=$('size').value;
  }
  $('access').onclick=()=>{
    $('settings').hidden=!$('settings').hidden;
    $('access').setAttribute('aria-expanded',String(!$('settings').hidden));
  };
  for(const key of ['senior','contrast','size']) $(key).onchange=appearance;
  $('reset-access').onclick=()=>{
    $('senior').checked=$('contrast').checked=false;
    $('size').value='normal';$('speed').value='1';appearance();
  };
  const announce=s=>$('voice-status').textContent=s;
  function stop(){
    session++;
    window.speechSynthesis?.cancel();
    $('stop').hidden=true;
    announce('');
  }
  $('stop').onclick=stop;
  $('listen').onclick=()=>{
    stop();
    const synth=window.speechSynthesis, main=$('main');
    const target=main.querySelector('.debrief,.scene,.finding,.practice,.sim .sim-grid')||main;
    const language=target.closest('[lang]')?.lang||'en';
    const voice=synth?.getVoices().find(v=>v.localService && v.lang.toLowerCase().split(/[-_]/)[0]===language);
    if(!voice || !window.SpeechSynthesisUtterance){
      announce('No on-device voice for '+language+'. Install a local speech voice or use your screen reader.');
      return;
    }
    const copy=target.cloneNode(true);
    copy.querySelectorAll('textarea,input,select,.private-source,[hidden],.no-speech').forEach(n=>n.remove());
    copy.querySelectorAll('p,li,button,h1,h2,h3,div,strong').forEach(n=>n.append(' '));
    const parts=copy.textContent.trim().split(/\s+/).reduce((chunks,word)=>{
      if(!chunks.length||chunks.at(-1).length+word.length>160)chunks.push(word);
      else chunks[chunks.length-1]+=' '+word;
      return chunks;
    },[]);
    let i=0;
    const token=session;
    function next(){
      if(token!==session)return;
      if(i===parts.length){$('stop').hidden=true;announce('');return;}
      const utterance=new SpeechSynthesisUtterance(parts[i++]);
      utterance.lang=voice.lang;utterance.voice=voice;
      utterance.rate=$('senior').checked?0.8:Number($('speed').value);
      utterance.onend=next;
      utterance.onerror=()=>{if(session===token){stop();announce('Voice unavailable. Try another installed voice.');}};
      synth.speak(utterance);
    }
    announce('Reading with an on-device voice.');$('stop').hidden=false;next();
  };
  addEventListener('hashchange',stop);
  $('lang').addEventListener('change',stop);
  $('main').addEventListener('click',()=>{if(!$('stop').hidden)stop();},true);
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;$('install').textContent='Install TrustLens';});
  const note=s=>$('install-status').textContent=s;
  $('install').onclick=async()=>{
    if(local){note('This file already works offline. For installation, open the hosted edition over HTTPS or localhost.');return;}
    if(installer){await installer.prompt();installer=null;return;}
    note((ready?'Offline copy ready. ':'Offline copy not confirmed. ')+
      'Use the browser menu to install or add to your home screen where supported.');
  };
  if(!local && 'serviceWorker' in navigator){
    navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{ready=true;})
      .catch(()=>note('Offline installation is unavailable here. Use the standalone HTML edition.'));
  }
})();