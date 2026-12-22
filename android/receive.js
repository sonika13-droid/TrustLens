(()=>{
  window.print=()=>window.prompt('trustlens.print','');
  let serial=0,active;
  window.TrustLensNative={
    getVoices(){
      try{return JSON.parse(window.prompt('trustlens.voices','')||'[]');}catch{return [];}
    },
    cancel(){active=null;window.prompt('trustlens.stop','');},
    speak(u){
      const id=String(++serial);
      active={id,u};
      const request=JSON.stringify({id,name:u.voice.name,text:u.text,rate:u.rate});
      if(window.prompt('trustlens.speak',request)!=='ok')this.finish(id,false);
    },
    openSettings(){window.prompt('trustlens.install','');},
    progress(id,start,end){
      if(active?.id!==id)return;
      if(start<0)active.u.onstart?.();
      else active.u.onboundary?.({name:'word',charIndex:start,charLength:end-start});
    },
    finish(id,ok){
      if(active?.id!==id)return;
      const {u}=active;active=null;
      if(ok)u.onend();else u.onerror();
    }
  };
  document.getElementById('photo')?.dispatchEvent(new Event('native-ready'));
  const save=document.createElement('button');
  save.id='save-screen';save.type='button';
  const translate=()=>{save.textContent=({hi:'स्क्रीनशॉट सहेजें',kn:'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಉಳಿಸಿ'})[document.getElementById('lang')?.value]||'Save screenshot';};
  document.getElementById('lang')?.addEventListener('change',translate);
  translate();
  save.onclick=()=>window.prompt('trustlens.screenshot','');
  document.getElementById('access')?.after(save);
  const install=document.createElement('button');
  install.type='button';
  const label=()=>{install.textContent=({hi:'ऑफ़लाइन आवाज़ें जोड़ें',kn:'ಆಫ್‌ಲೈನ್ ಧ್ವನಿಗಳನ್ನು ಸೇರಿಸಿ'})[document.getElementById('lang')?.value]||'Install offline voices';};
  document.getElementById('lang')?.addEventListener('change',label);
  label();
  install.onclick=()=>window.prompt('trustlens.install','');
  document.getElementById('local-voices')?.before(install);
  window.TrustLensAccess?.listVoices();
})();
// Loaded only by the offline Android receiver. Share data never becomes markup.
window.receiveShare=(type,payload)=>{
  if(!payload)throw Error('Empty share');
  if(type==='text/plain'){
    if(payload.length>50000)throw Error('Too long');
    const field=document.getElementById('policy-text');
    field.value=payload;
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.scrollIntoView?.({block:'center'});
    return;
  }
  if(!['image/png','image/jpeg','image/webp'].includes(type))throw Error('Unsupported type');
  const bytes=Uint8Array.from(atob(payload),ch=>ch.charCodeAt(0));
  if(bytes.length>8388608)throw Error('Too large');
  const transfer=new DataTransfer();
  transfer.items.add(new File([bytes],'shared-image',{type}));
  const field=document.getElementById('photo');
  field.scrollIntoView?.({block:'center'});
  field.files=transfer.files;
  field.dispatchEvent(new Event('change',{bubbles:true}));
};
