// Decode the bundled runtime only on demand. Pixels never go to an API.
window.TrustLensOCR=(()=>{
  async function prepare({data:{file,assets,language,retry=false}}){
    try{
      const bitmap=await createImageBitmap(file);
      const {width:w,height:h}=bitmap;
      if(w*h>16000000||Math.min(w,h)<24)throw Error();
      // Preserve Kannada glyphs at native resolution when the input is already large.
      const native=language==='kan'&&w>=1000;
      const scale=Math.min(native!==retry?1:2,3000/Math.max(w,h));
      const canvas=new OffscreenCanvas(Math.round(w*scale),Math.round(h*scale));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      const bytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
      const image=await (await canvas.convertToBlob()).arrayBuffer();
      const main=bytes(assets.main),runtime=bytes(assets.worker);
      postMessage({scale,x:0,y:0,image:new Uint8Array(image),main,runtime},[image,main.buffer,runtime.buffer]);
    }catch{postMessage(null);}
  }
  async function decode(file,assets,language,options,signal){
    const src=url(['self.onmessage=',prepare.toString()]);
    let thread,timer,stop;
    try{
      return await new Promise((resolve,reject)=>{
        thread=new Worker(src);
        stop=()=>reject(aborted());signal.addEventListener("abort",stop,{once:true});
        timer=setTimeout(()=>reject(Error('Decode timeout')),20000);
        thread.onerror=reject;
        thread.onmessage=e=>e.data?resolve(e.data):reject(Error('Decode failed'));
        thread.postMessage({file,language,...options,assets:{main:assets.main,worker:assets.worker}});
      });
    }finally{signal.removeEventListener("abort",stop);clearTimeout(timer);thread?.terminate();URL.revokeObjectURL(src);}
  }
  const url=parts=>URL.createObjectURL(new Blob(parts,{type:'text/javascript'}));
  let loaded,assetRequest;
  // Hosted pages defer parsing the large OCR bundle. Standalone files already embed it.
  function getAssets(){
    if(window.TrustLensOCRAssets)return window.TrustLensOCRAssets;
    if(location.protocol==='file:')throw Error('Missing embedded OCR data');
    return assetRequest ||= new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='/ocr-assets.js';
      script.onload=()=>window.TrustLensOCRAssets?resolve(window.TrustLensOCRAssets):reject(Error('Invalid OCR data'));
      script.onerror=()=>reject(Error('OCR data unavailable'));
      document.head.append(script);
    }).catch(error=>{assetRequest=null;throw error;});
  }
  async function engine(main){
    if(window.Tesseract)return;
    const src=url([main]);
    try{
      await new Promise((ok,fail)=>{
        const script=document.createElement('script');
        script.src=src;script.onload=ok;script.onerror=fail;
        document.head.append(script);
      });
    }finally{URL.revokeObjectURL(src);}
  }
  // Boxes always refer to source pixels, including cropped and overlapping passes.
  function parse(data,frame,mode){
    const lines=new Map(), words=[];
    for(const row of (data.tsv||'').split('\n')){
      const c=row.split('\t');
      if(c[0]!=='5'||!c[11]?.trim())continue;
      const [x,y,w,h]=c.slice(6,10).map(v=>Number(v)/frame.scale);
      const word={text:c[11].trim(),confidence:Number(c[10]),x:x+frame.x,y:y+frame.y,w,h};
      const key=c.slice(1,5).join('.');
      if(!lines.has(key))lines.set(key,[]);
      lines.get(key).push(word);words.push(word);
    }
    const rows=[...lines.values()].map(group=>{
      group.sort((a,b)=>a.x-b.x);
      const x=Math.min(...group.map(t=>t.x)),y=Math.min(...group.map(t=>t.y));
      return {text:group.map(w=>w.text).join(' '),x,y,
        w:Math.max(...group.map(t=>t.x+t.w))-x,h:Math.max(...group.map(t=>t.y+t.h))-y,
        confidence:group.reduce((n,w)=>n+w.confidence,0)/group.length,
        weak:group.some(w=>!(w.confidence>=75))};
    }).sort(order);
    return {mode,raw:data.text||rows.map(r=>r.text).join('\n'),words,rows};
  }
  function order(a,b){return a.y-b.y||a.x-b.x}
  const numeric=s=>/^(?:(?:Rs\.?|INR)\s*)?[\p{Sc}\p{Nd}.,+%\s−-]+$/iu.test(s)&&/[\p{Nd}\p{Sc}]/u.test(s);
  const scripts={eng:/[a-z]/gi,hin:/\p{Script=Devanagari}/gu,kan:/\p{Script=Kannada}/gu,
    mixed:/[a-z\p{Script=Devanagari}\p{Script=Kannada}]/giu};
  function validProse(text,lang){
    if(text.length<12)return false;
    if(lang==='eng')return (text.match(/[a-z]{2,}/gi)||[]).length>=3&&
      /\b(the|a|your?|we|is|are|will|may|to|our|fee|fees|payment|charge|billed|monthly|renewal|subscription|cancel)\b/i.test(text);
    return (text.match(scripts[lang])||[]).length>=6&&text.split(/\s+/).length>=2;
  }
  function select(rows,lang){
    const accepted=[],uncertain=[],context=[];
    for(const r of rows){
      const amount=numeric(r.text);
      const supported=amount||!!r.text.match(scripts[lang]);
      const keep=supported&&!r.conflict&&r.confidence>=55&&(!amount||!r.weak);
      if(!keep||r.weak)uncertain.push({...r,withheld:!keep});
      if(!keep)continue;
      accepted.push(r.text);
      if(!amount&&r.confidence>=75)context.push(r.text);
    }
    return {uncertain,text:accepted.join('\n'),valid:validProse(context.join(' '),lang)};
  }
  function aborted(){return new DOMException('Reading cancelled','AbortError')}
  async function read(file,progress=()=>{},language='eng',onIncomplete=()=>{},{signal,review}={}){
    if(signal?.aborted)throw aborted();
    if(!Object.hasOwn(scripts,language))throw Error('Unsupported OCR language');
    if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Invalid file');
    const langs=language==='mixed'?['eng','hin','kan']:[language];
    const controller=new AbortController(),passes=[];
    let worker,timer,src,expired=false;
    const cancel=()=>controller.abort();
    signal?.addEventListener('abort',cancel,{once:true});
    const active=()=>{if(controller.signal.aborted)throw aborted()};
    async function run(){
      progress(0);
      const assets=await getAssets();active();
      const mock=typeof Worker==='undefined'&&window.Tesseract;
      const frame=async options=>{
        active();
        if(mock)return {image:file,scale:1,x:0,y:0};
        return decode(file,assets,language,options,controller.signal);
      };
      const first=await frame({initial:true});active();
      progress(12);
      await (loaded ||= engine(first.main).catch(e=>{loaded=null;throw e;}));active();
      const models={};
      for(const l of langs){
        models[l]=l==='eng'?assets.lang:assets[l];
        if(!models[l])throw Error('Missing local OCR data');
      }
      // Tesseract requests named language resources. No network fallback.
      src=url(['const bundled=',JSON.stringify(models),';self.fetch=async path=>{const name=String(path).split("/").pop();const data=bundled[name.split(".")[0]];if(typeof data!=="string"||!name.endsWith(".traineddata.gz"))throw Error("Offline only");return new Response(Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0)));};\n',first.runtime]);
      let high=12;
      worker=await window.Tesseract.createWorker(langs.join('+'),1,{workerPath:src,workerBlobURL:false,
        logger:m=>{if(!controller.signal.aborted&&m.status==='recognizing text')progress(high=Math.max(high,15+Math.round(70*m.progress)));},
        corePath:'./embedded-core.js',langPath:'./embedded-language',cacheMethod:'none',errorHandler:()=>{}});
      if(controller.signal.aborted){await worker.terminate();throw aborted()}
      async function pass(input,psm,label){
        active();
        await worker.setParameters({tessedit_pageseg_mode:String(psm)});
        active();
        const {data}=await worker.recognize(input.image,{}, {text:true,tsv:true});
        active();
        const result=parse(data,input,label+' / '+psm);
        passes.push(result);
        return result.rows;
      }
      let rows=await pass(first,6,'block');
      if(language==='kan'&&!select(rows,language).valid)
        rows=await pass(await frame({retry:true}),6,'alternate scale');
      const result=select(rows,language);
      review?.({...result,passes});
      if(!result.valid)throw Error('Unreliable');
      if(result.uncertain.length)onIncomplete();
      progress(100);
      return result.text;
    }
    try{
      const stopped=new Promise((_,reject)=>{
        controller.signal.addEventListener('abort',()=>reject(expired?Error('Timeout'):aborted()),{once:true});
        timer=setTimeout(()=>{expired=true;cancel()},60000);
      });
      return await Promise.race([run(),stopped]);
    }finally{
      signal?.removeEventListener('abort',cancel);clearTimeout(timer);cancel();
      if(src)URL.revokeObjectURL(src);
      if(worker)await worker.terminate();
    }
  }
  return {read};
})();
