// Decode the bundled runtime only on demand. Pixels never go to an API.
window.TrustLensOCR=(()=>{
  // This function is serialized into a disposable pixel worker. Keep it self-contained.
  async function prepare({data:{file,assets,language,retry=false,initial,region,enhance,zoom,binary}}){
    try{
      const bitmap=await createImageBitmap(file);
      const {width,height}=bitmap;
      if(width*height>16000000||Math.min(width,height)<24)throw Error();
      const long=height>3000&&height>width*2;
      const tileHeight=long?Math.min(2200,Math.max(1400,Math.ceil(height/6)+160)):height;
      if(long&&height>12000)throw Error();
      const {x,y,w,h}=region||{x:0,y:0,w:width,h:tileHeight};
      const native=language==='kan'&&width>=1000;
      const scale=Math.min(zoom||(native!==retry?1:2),3000/Math.max(w,h),Math.sqrt(3500000/(w*h)));
      const canvas=new OffscreenCanvas(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
      if(region||long)ctx.drawImage(bitmap,x,y,w,h,0,0,canvas.width,canvas.height);
      else ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      // Encode the untouched candidate before pixel readback changes GPU rasterisation.
      const source=enhance?null:await canvas.convertToBlob();
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),p=pixels.data;
      let total=0,lo=255,hi=0;
      for(let i=0;i<p.length;i+=4){
        const g=(77*p[i]+150*p[i+1]+29*p[i+2])>>8;
        total+=g;lo=Math.min(lo,g);hi=Math.max(hi,g);
        if(enhance)p[i]=g;
      }
      const dark=total/(p.length/4)<120,range=hi-lo;
      if(enhance){
        for(let i=0;i<p.length;i+=4){
          let value=(dark?hi-p[i]:p[i]-lo)*255/Math.max(1,range);
          if(binary)value=value<155?0:255;
          p[i]=p[i+1]=p[i+2]=value;
        }
        ctx.putImageData(pixels,0,0);
      }
      const image=await (source||await canvas.convertToBlob()).arrayBuffer();
      const result={scale,x,y,w,h,width,height,long,dark,range,image:new Uint8Array(image)};
      const transfer=[image];
      if(initial){
        const bytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
        result.main=bytes(assets.main);result.runtime=bytes(assets.worker);
        transfer.push(result.main.buffer,result.runtime.buffer);
      }
      postMessage(result,transfer);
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
        thread.postMessage({file,language,...options,assets:options.initial&&{main:assets.main,worker:assets.worker}});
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
        strong:group.filter(w=>w.confidence>=85).length,weak:group.some(w=>!(w.confidence>=75))};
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
  const price=s=>numeric(s)||/\p{Sc}|\bINR\b|\p{Nd}+[,.]\p{Nd}+/u.test(s);
  const digits=s=>(s.match(/\p{Nd}+(?:[.,]\p{Nd}+)*/gu)||[]).join('|');
  function sameLine(a,b){
    if(!a.h||!b.h||!a.w||!b.w)return false;
    const h=Math.min(a.h,b.h);
    return Math.abs((a.y+a.h/2)-(b.y+b.h/2))<h*.68&&
      Math.min(a.x+a.w,b.x+b.w)>=Math.max(a.x,b.x);
  }
  function reconcile(rows,other,{extend=false}={}){
    const result=rows.map(r=>({...r})),used=new Set();
    for(const b of other){
      // Match each source line at most once. Never merge two rows within a single pass.
      const candidates=rows.map((a,i)=>({a,i})).filter(({a,i})=>!used.has(i)&&sameLine(a,b));
      const hit=candidates.find(({a})=>norm(a.text)===norm(b.text))||candidates[0];
      if(!hit){if(extend)result.push({...b});continue}
      const {a,i}=hit;
      used.add(i);
      if(norm(a.text)===norm(b.text))continue;
      // Never resolve a digit disagreement by voting or formatting the number.
      const conflict=a.conflict||((price(a.text)||price(b.text))&&digits(a.text)!==digits(b.text));
      const choose=!conflict&&a.weak&&b.confidence>a.confidence+5&&b.text.length>=a.text.length*.75;
      const win=choose?b:a,lose=choose?a:b;
      result[i]={...win,conflict,alternatives:[...new Set([...(a.alternatives||[]),lose.text])]};
    }
    return result.sort(order);
  }
  function norm(s){return s.normalize('NFC').replace(/\s+/gu,' ').trim()}
  function select(rows,lang){
    const accepted=[],uncertain=[],context=[];
    for(const r of rows){
      const amount=numeric(r.text);
      const supported=amount||!!r.text.match(scripts[lang]);
      const keep=supported&&!r.conflict&&r.confidence>=55&&(!price(r.text)||!r.weak);
      const suspect=amount&&/\p{Nd}\s+\p{Nd}/u.test(r.text);
      if(!keep||suspect||r.weak||r.alternatives||price(r.text)&&r.h>0&&(r.confidence<90||r.h<12))uncertain.push({...r,withheld:!keep});
      if(!keep)continue;
      accepted.push(r.text);
      if(!amount&&(r.confidence>=75||r.strong>=3))context.push(r.text);
    }
    return {uncertain,text:accepted.join('\n'),valid:validProse(context.join(' '),lang)};
  }
  function aborted(){return new DOMException('Reading cancelled','AbortError')}
  async function read(file,progress=()=>{},language='eng',onIncomplete=()=>{},{signal,review,threshold=false}={}){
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
      let crops=0;
      let rows=[];
      const step=first.h-160;
      for(let y=0;;y+=step){
        const region=first.long?{x:0,y,w:first.width,h:Math.min(first.h,first.height-y)}:undefined;
        const tile=y?await frame({region}):first;
        let local=await pass(tile,6,'block');
        if(language==='kan'&&!select(local,language).valid&&!first.long){
          const retry=await pass(await frame({retry:true}),6,'alternate scale');
          local=select(retry,language).valid?reconcile(retry,local):local;
        }
        const sparse=local.length>1&&local.some((r,i)=>i&&r.y-local[i-1].y>Math.max(60,r.h*4));
        const small=local.some(r=>r.h>0&&r.h<14);
        const faint=tile.range>6&&tile.range<100;
        const unclear=local.some(r=>r.weak);
        // Do not rerun three full models just because the background is dark.
        const rescue=unclear&&(small||faint||sparse||local.length===1||
          (tile.dark&&!select(local,language).valid));
        if(!first.long&&(threshold||rescue||
            (!local.length&&tile.range>10))){
          const enhanced=await frame({enhance:true,zoom:small?3:undefined,binary:threshold});
          const mode=sparse||!local.length?11:local.length===1?7:6;
          const alt=await pass(enhanced,mode,threshold?'threshold':'contrast');
          local=reconcile(local,alt,{extend:sparse||!local.length});
        }
        // Re-read only risky prices and small unclear lines. Cap extra work across the entire image.
        const targets=local.filter(r=>r.h>0&&(price(r.text)&&(r.weak||r.h<11||(!faint&&r.confidence<93))||r.h<12&&r.weak))
          .sort((a,b)=>Number(price(b.text))-Number(price(a.text)));
        for(const r of targets){
          if(crops>=2||passes.length>=8)break;
          const margin=Math.ceil(r.h*.55);
          const top=Math.max(0,Math.floor(r.y-margin));
          const crop={x:0,y:top,w:first.width,h:Math.min(first.height-top,Math.ceil(r.h+2*margin))};
          const area=await frame({region:crop,zoom:r.h<12?4:2,enhance:true,binary:threshold});
          const alt=await pass(area,7,'line crop');
          crops++;
          local=reconcile(local,alt);
        }
        rows=rows.length?reconcile(rows,local,{extend:true}):local;
        if(!first.long||y+tile.h>=first.height)break;
      }

      const result=select(rows,language);
      if(language==='mixed'){
        // Cross-script substitutions can score highly even when the spelling is wrong.
        for(const r of rows)if(/[\p{Script=Kannada}\p{Script=Devanagari}]/u.test(r.text)&&!result.uncertain.some(u=>u.text===r.text&&u.y===r.y))result.uncertain.push(r);
      }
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
