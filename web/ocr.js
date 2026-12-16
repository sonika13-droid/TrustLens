// Decode the bundled runtime only on demand. Pixels never go to an API.
window.TrustLensOCR=(()=>{
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const url=parts=>URL.createObjectURL(new Blob(parts,{type:'text/javascript'}));
  let loaded;
  async function engine(){
    if(window.Tesseract)return;
    const src=url([bytes(window.TrustLensOCRAssets.main)]);
    try{
      await new Promise((ok,fail)=>{
        const script=document.createElement('script');
        script.src=src;script.onload=ok;script.onerror=fail;
        document.head.append(script);
      });
    }finally{URL.revokeObjectURL(src);}
  }
  async function read(file){
    if(!file || !['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Invalid file');
    const bitmap=await createImageBitmap(file);
    const canvas=document.createElement('canvas');
    try{
      if(bitmap.width*bitmap.height>16000000||Math.min(bitmap.width,bitmap.height)<24)throw Error('Invalid dimensions');
      const scale=Math.min(2,3000/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    }finally{bitmap.close();}
    await (loaded ||= engine().catch(e=>{loaded=null;throw e;}));
    const assets=window.TrustLensOCRAssets;
    // Tesseract expects a language URL. Supply its Response in the isolated worker.
    // Block every other request, including any accidental CDN fallback.
    const src=url(["self.fetch=async path=>{if(!String(path).endsWith('/eng.traineddata.gz'))throw Error('Offline only');return new Response(Uint8Array.from(atob('",
      assets.lang,"'),c=>c.charCodeAt(0)));};\n",bytes(assets.worker)]);
    let worker,timer,expired=false;
    try{
      const run=async()=>{
        worker=await window.Tesseract.createWorker('eng',1,{workerPath:src,workerBlobURL:false,
          corePath:'./embedded-core.js',langPath:'./embedded-language',cacheMethod:'none',errorHandler:()=>{}});
        if(expired){await worker.terminate();throw Error('Expired');}
        await worker.setParameters({tessedit_pageseg_mode:'6'});
        const {data}=await worker.recognize(canvas);
        const text=data.text.trim();
        if(!Number.isFinite(data.confidence)||data.confidence<75 ||
           (text.match(/[a-z]{2,}/gi)||[]).length<3 || text.length<12)throw Error('Unreliable');
        return text;
      };
      return await Promise.race([run(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Timeout')),60000);
      })]);
    }finally{
      expired=true;clearTimeout(timer);URL.revokeObjectURL(src);canvas.width=canvas.height=0;
      if(worker)await worker.terminate();
    }
  }
  return {read};
})();