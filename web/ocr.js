// Decode the bundled runtime only on demand. Pixels never go to an API.
window.TrustLensOCR=(()=>{
  async function prepare({data:{file,assets,language,retry}}){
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
      const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
      const image=await (await canvas.convertToBlob()).arrayBuffer();
      const main=bytes(assets.main),runtime=bytes(assets.worker);
      postMessage({image:new Uint8Array(image),main,runtime},[image,main.buffer,runtime.buffer]);
    }catch{postMessage(null);}
  }
  async function decode(file,assets,language,retry=false){
    const src=url(['self.onmessage=',prepare.toString()]);
    let thread,timer;
    try{
      return await new Promise((resolve,reject)=>{
        thread=new Worker(src);
        timer=setTimeout(()=>reject(Error('Decode timeout')),20000);
        thread.onerror=reject;
        thread.onmessage=e=>e.data?resolve(e.data):reject(Error('Decode failed'));
        thread.postMessage({file,language,retry,assets:{main:assets.main,worker:assets.worker}});
      });
    }finally{clearTimeout(timer);thread?.terminate();URL.revokeObjectURL(src);}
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
  async function read(file,progress=()=>{},language='eng',onIncomplete=()=>{}){
    if(!['eng','hin','kan'].includes(language))throw Error('Unsupported OCR language');
    if(!file || !['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Invalid file');
    progress(0);
    const assets=await getAssets();
    const model=language==='eng'?assets.lang:assets[language];
    if(!model)throw Error('Missing local OCR data');
    const {image,main,runtime}=typeof Worker==='undefined' && window.Tesseract
      ? {image:file} : await decode(file,assets,language);
    progress(15);
    await (loaded ||= engine(main).catch(e=>{loaded=null;throw e;}));
    // Tesseract expects a language URL. Supply its Response in the isolated worker.
    // Block every other request, including any accidental CDN fallback.
    const src=url(["self.fetch=async path=>{if(!String(path).endsWith('/" + language + ".traineddata.gz'))throw Error('Offline only');return new Response(Uint8Array.from(atob('",
      model,"'),c=>c.charCodeAt(0)));};\n",runtime]);
    let worker,timer,expired=false;
    try{
      const run=async()=>{
        worker=await window.Tesseract.createWorker(language,1,{workerPath:src,workerBlobURL:false,
          logger:m=>{if(m.status==='recognizing text')progress(20+Math.round(80*m.progress));},corePath:'./embedded-core.js',langPath:'./embedded-language',cacheMethod:'none',errorHandler:()=>{}});
        if(expired){await worker.terminate();throw Error('Expired');}
        await worker.setParameters({tessedit_pageseg_mode:'6'});
        try{return await recognize(image);}
        catch(error){
          // One alternate scale within the same deadline. Keep confidence and script checks.
          if(expired||language!=='kan'||error.message!=='Unreliable')throw error;
          const alternate=typeof Worker==='undefined'?file:(await decode(file,assets,language,true)).image;
          if(expired)throw Error('Timeout');
          return recognize(alternate);
        }
      };
      async function recognize(input){
        const {data}=await worker.recognize(input,{}, {text:true,tsv:true});
        const lines=new Map();
        for(const row of (data.tsv||'').split('\n')){
          const cols=row.split('\t');
          if(cols[0]!=='5'||!cols[11]?.trim())continue;
          const key=cols.slice(1,5).join('.');
          if(!lines.has(key))lines.set(key,[]);
          lines.get(key).push({word:cols[11].trim(),confidence:Number(cols[10])});
        }
        const good=[],context=[];
        const script=language==='hin'?/\p{Script=Devanagari}/gu:/\p{Script=Kannada}/gu;
        for(const line of lines.values()){
          const s=line.map(t=>t.word).join(' ');
          const confidence=line.reduce((n,t)=>n+t.confidence,0)/line.length;
          if(!Number.isFinite(confidence)||confidence<75)continue;
          // Preserve monetary fragments in reading order, but never count them as readable prose.
          if(/^(?:(?:Rs\.?|INR)\s*)?[\p{Sc}\p{Nd}.,+%\s−-]+$/iu.test(s)&&/[\p{Nd}\p{Sc}]/u.test(s)){
            good.push(s);continue;
          }
          if(language==='eng'){
            if(!/\b(the|a|your?|we|is|are|will|may|to|our|fee|fees|payment|charge|billed|monthly|renewal|subscription|cancel)\b/i.test(s) ||
               (s.match(/[a-z]{2,}/gi)||[]).length<3)continue;
          }else if(!s.match(script))continue;
          good.push(s);context.push(s);
        }
        // Validate the combined passage so wrapping does not discard a short final word.
        const prose=context.join(' ');
        if(language!=='eng' && ((prose.match(script)||[]).length<6 ||
          prose.split(/\s+/).length<2))throw Error('Unreliable');
        if(prose.length<12)throw Error('Unreliable');
        if(good.length<lines.size)onIncomplete();
        return good.join('\n');
      };
      return await Promise.race([run(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Timeout')),60000);
      })]);
    }finally{
      expired=true;clearTimeout(timer);URL.revokeObjectURL(src);
      if(worker)await worker.terminate();
    }
  }
  return {read};
})();