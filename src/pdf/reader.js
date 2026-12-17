// Extension-only document. Never render the PDF or open a URL supplied by it.
async function extract(encoded){
  const pdf=await import('./pdf.min.mjs');
  pdf.GlobalWorkerOptions.workerSrc=chrome.runtime.getURL('src/pdf/pdf.worker.min.mjs');
  const data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  if(data.length>3*1024*1024)throw Error();
  const job=pdf.getDocument({data,isEvalSupported:false,useWasm:false,stopAtErrors:true,disableFontFace:true});
  const pages=[];
  try{
    const doc=await job.promise;
    if(!doc.numPages||doc.numPages>10)throw Error();
    for(let i=1;i<=doc.numPages;i++){
      const page=await doc.getPage(i);
      const {items}=await page.getTextContent();
      const text=items.map(t=>t.str).join(' ').replace(/\s+/g,' ').trim();
      if(text.length<40||text.length>100000||/[\u0000\ufffd]/.test(text)||
         (text.match(/[a-z]{2,}/gi)||[]).length<6||! /\b(the|and|to|is|of|for|will|fee|fees|loan|amount|payment|interest|your)\b/i.test(text))throw Error();
      pages.push(text);
      page.cleanup();
    }
    return {ok:true,pdf:true,text:pages.join('\n')};
  }finally{await job.destroy();}
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(msg.type!=='tl:pdf'||sender.tab||sender.id!==chrome.runtime.id)return false;
  extract(msg.bytes).then(reply,()=>reply({ok:false,error:'Policy unavailable'}));
  return true;
});
