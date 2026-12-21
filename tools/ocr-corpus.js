// Render authored fictional copy once. Commit the pixels so font drift cannot move the test.
const fs=require('node:fs'), assert=require('node:assert/strict'), crypto=require('node:crypto');
const root='tests/fixtures/ocr';
function cases(test){
 const [price,fee,plain]=test?['₹ 2,735.40','INR 86.90','359.25']:['₹ 1,249.50','INR 74.50','249.00'];
 const en=test?'You will be charged every month.':'Your plan is billed monthly.';
 const hi=test?'हर माह आपके खाते से शुल्क काटा जाएगा':'हर महीने आपके खाते से पैसे काटे जाएंगे';
 const kn=test?'ಪ್ರತಿ ತಿಂಗಳು ಶುಲ್ಕ ಕಡಿತವಾಗುತ್ತದೆ':'ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ';
 const cancel=test?'Cancel before the renewal date.':'Cancel before the trial ends.';
 const label=test?'Plan details':'Order summary';
 const roll=Array.from({length:10},(_,i)=>test?'Delivery option '+(i+1)+' is available.':'Your item '+(i+1)+' is ready for pickup.');
 return [
  ['bill','eng',[en,price],[en],[price],{size:26,dpr:2}],
  ['hindi','hin',[hi,price],[hi],[price],{size:24,dpr:2}],
  ['kannada','kan',[kn,plain],[kn],[plain],{size:23,dpr:2}],
  ['dark','eng',[label,en,fee,cancel],[cancel,en],[fee],{dark:true,size:17}],
  ['sparse','eng',[label,fee,cancel],[label,cancel],[fee],{step:112,size:17}],
  ['small','eng',[cancel,en,plain],[en],[plain],{size:test?11:10}],
  ['line','kan',[test?'ಪ್ರತಿ ತಿಂಗಳು ಸೇವಾ ಶುಲ್ಕ ಕಡಿತವಾಗುತ್ತದೆ.':'ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.'],['ಪ್ರತಿ ತಿಂಗಳು'],[],{size:22,dpr:2}],
  ['faint','hin',[hi,plain],[hi],[plain],{faint:true,size:16,jpeg:true}],
  ['mixed','mixed',[en,hi,kn,fee],[en,hi,kn],[fee],{size:21,dpr:2}],
  ['scroll','eng',[...roll.slice(0,5),en,plain,...roll.slice(5),cancel],[en,cancel],[plain],{size:15,step:278,width:370}],
  ['low','eng',[label,cancel,fee],[cancel],[fee],{size:13,faint:true,jpeg:true}],
  ['dark-mixed','mixed',[kn,hi,cancel],[kn,hi,cancel],[],{dark:true,size:21}]
 ];
}
// Additional development probes for sparse layout and low-resolution rescue, never pooled with frozen.
function stress(){
 const copy=['Your subscription renews automatically.','INR 195.00','Check the cancellation fee.'];
 const labels=['subscription renews','cancellation fee'];
 return [
  ['tiny','eng',copy,labels,['INR 195.00'],{size:8}],
  ['compressed','eng',copy,labels,['INR 195.00'],{size:10,faint:true,jpeg:true}],
  ['night','eng',copy,labels,['INR 195.00'],{size:10,dark:true,jpeg:true}],
  ['single','eng',[copy[0]],[labels[0]],[],{size:8,faint:true}],
  ['separated','eng',copy,labels,['INR 195.00'],{size:10,step:220,dark:true,stagger:true}],
  ['spacing','eng',copy,labels,['INR 195.00'],{size:15,step:195,stagger:true}]
 ];
}
(async()=>{
 const browser=await require('puppeteer-core').launch({executablePath:process.env.CHROME,headless:true});
 try{
 const p=await browser.newPage();await p.setOfflineMode(true);
 for(const split of (process.argv.includes('--stress')?['stress']:['development','frozen'])){
  const dir=root+'/'+split;
  fs.mkdirSync(dir,{recursive:true});
  const labels=[];
  for(const [id,lang,lines,phrases,amounts,style] of (split==='stress'?stress():cases(split==='frozen'))){
    const {size,dpr=1,width=500,step=size*2+10,dark,faint,jpeg}=style;
    const height=step*(lines.length-1)+Math.max(60,3*size);
    await p.setViewport({width,height,deviceScaleFactor:dpr});
    await p.setContent('<body style="margin:0"></body>');
    const truth=await p.evaluate(({lines,step,size,dark,faint,stagger})=>{
      document.body.style.cssText='margin:0;background:'+(dark?'#152236':'white')+';color:'+(dark?'#eaeef3':faint?'#c3c3c3':'#171717');
      return lines.map((text,i)=>{
        const d=document.createElement('div');
        d.style.cssText='position:absolute;white-space:pre;left:16px;top:'+(10+i*step)+'px;font:'+size+'px/1.7 sans-serif';
        if(stagger&&i%2)d.style.left='280px';
        d.textContent=text;document.body.append(d);
        const r=d.getBoundingClientRect();
        if(r.right>innerWidth||r.bottom>innerHeight)throw Error('Clipped reference '+text);
        return d.innerText;
      });
    },{lines,step,size,dark,faint,stagger:style.stagger});
    assert.deepEqual(truth,lines);
    for(const a of [...amounts,...phrases])assert.ok(lines.includes(a)||lines.some(s=>s.includes(a)));
    const file=id+(jpeg?'.jpg':'.png');
    const bytes=await p.screenshot(jpeg?{type:'jpeg',quality:36}:{type:'png'});
    fs.writeFileSync(dir+'/'+file,bytes,{flag:'wx'});
    labels.push({file,lang,lines,phrases,amounts,sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
  }
  fs.writeFileSync(dir+'/truth.json',JSON.stringify(labels,null,2)+'\n',{flag:'wx'});
  console.log(split,labels.length,await browser.version());
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
