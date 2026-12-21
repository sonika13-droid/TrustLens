// Run from the project root with CHROME set. Only committed fictional fixtures.
const fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const norm=s=>s.normalize('NFC').trim().replace(/\s+/gu,' ');
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(const x of a){
   let prev=row;row=[prev[0]+1];
   for(let i=0;i<b.length;i++)row.push(Math.min(prev[i+1]+1,row[i]+1,prev[i]+Number(x!==b[i])));
 }
 return row[b.length];
}
function score(ref,text){
 const actual=norm(text),expected=norm(ref.lines.join(' '));
 const words=s=>s?s.split(' '):[];
 const lines=text.split('\n').map(norm);
 // Require the entire currency and amount, including grouping and decimal digits.
 const amounts=actual.match(/(?:₹\s*|INR\s*)?\p{Nd}+(?:[,.]\p{Nd}+)*/gu)||[];
 return {edits:distance([...expected],[...actual]),chars:[...expected].length,
   wordEdits:distance(words(expected),words(actual)),words:words(expected).length,
   exact:ref.amounts.filter(a=>amounts.includes(norm(a))).length,amounts:ref.amounts.length,
   recalled:ref.phrases.filter(p=>actual.includes(norm(p))).length,phrases:ref.phrases.length,
   missing:ref.lines.filter(l=>!lines.some(r=>distance([...norm(l)],[...r])<=.4*[...norm(l)].length)).length,lines:ref.lines.length};
}
function summary(rows){
 const sum=k=>rows.reduce((n,r)=>n+r[k],0);
 return {cer:sum('edits')/sum('chars'),wer:sum('wordEdits')/sum('words'),exact:[sum('exact'),sum('amounts')],
  phrases:[sum('recalled'),sum('phrases')],missing:[sum('missing'),sum('lines')],
  meanMs:sum('ms')/rows.length,peakMiB:Math.max(...rows.map(r=>r.peakMiB))||null};
}
// Development-only paired removals. No feature switches are exposed to the web app.
function ablate(source,variant){
 const replacements={
  mono:["language==='mixed'?['eng','hin','kan']:[language]", "language==='mixed'?['eng']:[language]"],
  untiled:['const long=height>3000','const long=false&&height>3000'],
  block:['pass(enhanced,mode,','pass(enhanced,6,'],
  original:['if(!first.long&&(sparse','if(false&&!first.long&&(sparse'],
  nocrop:['for(const r of targets){','for(const r of []){'],
  grey:['binary:faint&&small','binary:false'],
  native:['enhance:true,zoom:small?3:undefined','enhance:false,zoom:small?3:undefined']
 };
 if(!variant)return source;
 const [before,after]=replacements[variant];
 assert.ok(source.includes(before));return source.replace(before,after);
}
async function run(split,version,output,variant,subset){
 assert.ok(['development','frozen','stress'].includes(split));
 const dir='tests/fixtures/ocr/'+split+'/';
 const truth=fs.readFileSync(dir+'truth.json');
 if(variant||subset)assert.notEqual(split,'frozen');
 const code=ablate(version==='current'?fs.readFileSync('web/ocr.js','utf8'):cp.execFileSync('git',['show',version+':web/ocr.js'],{encoding:'utf8'}),variant);
 const browser=await require('puppeteer-core').launch({executablePath:process.env.CHROME,headless:true});
 const rows=[];
 let sampler;
 try{
  const p=await browser.newPage();await p.setOfflineMode(true);
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('README.md')).href);
  const requests=[];p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  await p.addScriptTag({path:'web/ocr-assets.js'});await p.addScriptTag({content:code});
  const sys=await browser.target().createCDPSession();
  let peak=0;
  if(process.platform==='win32'){
   sampler=cp.spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',
    'while($null -ne ($line=[Console]::ReadLine())){$total=0;foreach($id in $line.Split(",")){try{$total+=[Diagnostics.Process]::GetProcessById([int]$id).WorkingSet64}catch{}};[Console]::WriteLine($total)}'],{windowsHide:true});
   require('node:readline').createInterface({input:sampler.stdout}).on('line',n=>peak=Math.max(peak,Math.round(Number(n)/1048576)));
  }
  const report={split,version,variant,chrome:await browser.version(),code:hash(code),manifest:hash(truth),rows};
  for(const ref of JSON.parse(truth)){
    if(subset&&!subset.split(',').includes(ref.file.split('.')[0]))continue;
    const buf=fs.readFileSync(dir+ref.file);assert.equal(hash(buf),ref.sha256);
    peak=0;
    const timer=sampler&&setInterval(async()=>{
      const ps=await sys.send('SystemInfo.getProcessInfo').catch(()=>null);
      if(ps&&sampler.stdin.writable)sampler.stdin.write(ps.processInfo.map(p=>p.id).join(',')+'\n');
    },250);
    let result;
    try{result=await p.evaluate(async(b64,file,lang)=>{
      const f=new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],file,{type:file.endsWith('.jpg')?'image/jpeg':'image/png'});
      let text='',error='',partial=false,passes=[];
      const start=performance.now();
      try{text=await TrustLensOCR.read(f,()=>{},lang,()=>partial=true,{review:r=>passes=r.passes.map(p=>p.mode)});}
      catch(e){error=e.message}
      return {text,error,partial,passes,ms:Math.round(performance.now()-start)};
    },buf.toString('base64'),ref.file,ref.lang==='mixed'&&!code.includes("'mixed'")?'eng':ref.lang)}
    finally{clearInterval(timer)}
    assert.ok(!result.error||/^(Unreliable|Timeout)$/.test(result.error),result.error);
    const row={file:ref.file,...result,peakMiB:peak||null,...score(ref,result.text)};
    rows.push(row);assert.deepEqual(requests,[]);
    console.log(row.file,row.ms,row.edits,row.error||row.text.replaceAll('\n',' | ').slice(0,110));
    report.summary=summary(rows);fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  }
  console.log(report.summary);
 }finally{sampler?.stdin.end();await browser.close()}
}
if(require.main===module)run(...process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1});
module.exports={score,summary,run};
