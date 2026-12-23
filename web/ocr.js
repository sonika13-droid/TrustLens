// Decode the bundled runtime only on demand. Pixels never go to an API.
window.TrustLensOCR=(()=>{
  // Work on a small preview. Look for separate sheets, never a single box around two receipts.
  function documentsIn({width:w,height:h,data}){
    const mask=new Uint8Array(w*h),queue=new Int32Array(w*h),pages=[];
    for(let i=0;i<mask.length;i++){
      const k=i*4,r=data[k],g=data[k+1],b=data[k+2];
      mask[i]=Math.min(r,g,b)>105&&Math.max(r,g,b)-Math.min(r,g,b)<26;
    }
    function fit(edge,low,high){
      const inset=Math.ceil((high-low)*.15);
      let points=[];
      for(let t=low+inset;t<=high-inset;t++)if(edge[t]>=0)points.push([t,edge[t]]);
      let a,b;
      for(let pass=0;pass<3;pass++){
        if(points.length<(high-low)*.48)return null;
        let x=0,y=0,xx=0,xy=0;
        for(const [t,v] of points){x+=t;y+=v;xx+=t*t;xy+=t*v;}
        const n=points.length;
        a=(n*xy-x*y)/(n*xx-x*x);b=(y-a*x)/n;
        points=points.filter(([t,v])=>Math.abs(v-a*t-b)<(pass?4:10));
      }
      return points.length>=(high-low)*.46&&Math.abs(a)<.45?[a,b]:null;
    }
    function cross([a,b],[c,d]){
      const x=(a*d+b)/(1-a*c);
      return [x,c*x+d];
    }
    for(let i=0;i<mask.length;i++){
      if(!mask[i])continue;
      mask[i]=0;queue[0]=i;
      let n=1,x0=w,x1=0,y0=h,y1=0;
      function visit(j){if(mask[j]){mask[j]=0;queue[n++]=j;}}
      for(let j=0;j<n;j++){
        const k=queue[j],x=k%w,y=(k/w)|0;
        x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
        if(x)visit(k-1);if(x<w-1)visit(k+1);visit(k-w);visit(k+w);
      }
      if(n<w*h*.13||n<(x1-x0)*(y1-y0)*.55||x1-x0<40||y1-y0<50)continue;
      const [left,right,top,bottom]=[h,h,w,w].map(size=>new Int16Array(size).fill(-1));
      for(let j=0;j<n;j++){
        const x=queue[j]%w,y=(queue[j]/w)|0;
        if(left[y]<0||x<left[y])left[y]=x;
        if(top[x]<0||y<top[x])top[x]=y;
        right[y]=Math.max(x,right[y]);bottom[x]=Math.max(y,bottom[x]);
      }
      const l=fit(left,y0,y1),r=fit(right,y0,y1),t=fit(top,x0,x1),b=fit(bottom,x0,x1);
      if(!l||!r||!t||!b)continue;
      const q=[cross(l,t),cross(r,t),cross(r,b),cross(l,b)];
      // Fitted edges can overshoot a curled corner. Reject clipped components,
      // then constrain small extrapolation errors to their observed bounds.
      if(!x0||!y0||x1===w-1||y1===h-1||q.some(([x,y])=>x<-.02*w||y<-.02*h||x>1.02*w||y>1.02*h))continue;
      for(const point of q){
        point[0]=Math.max(x0,Math.min(x1,point[0]));
        point[1]=Math.max(y0,Math.min(y1,point[1]));
      }
      if(q[1][0]-q[0][0]<32||q[2][0]-q[3][0]<32||q[3][1]-q[0][1]<40||q[2][1]-q[1][1]<40)continue;
      pages.push(q);
    }
    return pages.sort((a,b)=>a[0][0]-b[0][0]).slice(0,2);
  }
  // Unit square to original photograph, using a projective rather than affine map.
  function projection([[x,y],[r,s],[p,q],[l,m]]){
    const a=r-p,b=l-p,c=x-r+p-l,d=s-q,e=m-q,f=y-s+q-m;
    const det=a*e-b*d;
    if(Math.abs(det)<1e-6)throw Error('Invalid document corners');
    const g=(c*e-b*f)/det,h=(a*f-c*d)/det;
    return (u,v)=>{
      const z=1+g*u+h*v;
      return [(x+(r-x+g*r)*u+(l-x+h*l)*v)/z,(y+(s-y+g*s)*u+(m-y+h*m)*v)/z];
    };
  }
  function rectify(src,out,quad){
    const map=projection(quad),w=src.width,h=src.height;
    for(let j=0;j<out.height;j++)for(let i=0;i<out.width;i++){
      const [x,y]=map((i+.5)/out.width,(j+.5)/out.height);
      const a=Math.max(0,Math.min(w-2,Math.floor(x))),b=Math.max(0,Math.min(h-2,Math.floor(y)));
      const u=Math.min(1,Math.max(0,x-a)),v=Math.min(1,Math.max(0,y-b)),k=4*(b*w+a),o=4*(j*out.width+i);
      for(let c=0;c<3;c++){
        const t=k+c,p=src.data;
        out.data[o+c]=(1-v)*((1-u)*p[t]+u*p[t+4])+v*((1-u)*p[t+4*w]+u*p[t+4*w+4]);
      }
      out.data[o+3]=255;
    }
  }
  // This function is serialized into a disposable pixel worker. Keep it self-contained.
  function timerCells(p,w,h){
    const white=(x,y)=>p[(y*w+x)*4]>220&&p[(y*w+x)*4+1]>220&&p[(y*w+x)*4+2]>220;
    for(let y=0;y<h;y+=2){
      let runs=[];
      for(let x=0;x<w;){
        if(!white(x,y)){x++;continue;}
        const start=x;
        while(x<w&&white(x,y))x++;
        if(x-start>=14&&x-start<w/4)runs.push({x:start,w:x-start});
      }
      if(runs.length<4)continue;
      const widest=runs.reduce((w,r)=>Math.max(w,r.w),0);
      runs=runs.filter(r=>r.w>=widest*.88);
      if(![4,6].includes(runs.length))continue;
      const size=runs[0].w;
      if(!runs.every((r,i)=>Math.abs(r.w-size)<size*.12&&
          (!i||Math.abs(r.x-runs[i-1].x-size)<size*.45)))continue;
      for(const r of runs){
        const x=r.x+Math.floor(r.w*.1);
        let a=y,b=y;
        while(a>0&&white(x,a-1))a--;
        while(b<h&&white(x,b))b++;
        r.y=a;r.h=b-a;
      }
      if(runs.every(r=>r.h>size&&r.h<size*2.1&&Math.abs(r.y-runs[0].y)<4&&Math.abs(r.h-runs[0].h)<5))return runs;
    }
    return null;
  }
  async function prepare({data:{file,assets,language,retry=false,initial,region,enhance,zoom,binary,lighting,quad,timer}}){
    try{
      const bitmap=await createImageBitmap(file);
      const {width,height}=bitmap;
      if(width*height>16000000||Math.min(width,height)<24)throw Error();
      const long=height>3000&&height>width*2;
      const tileHeight=long?Math.min(2200,Math.max(1400,Math.ceil(height/6)+160)):height;
      if(long&&height>12000)throw Error();
      const {x,y,w,h}=region||{x:0,y:0,w:width,h:tileHeight};
      const native=(language==='kan'||language==='mixed')&&width>=1000;
      const scale=Math.min(zoom||(native!==retry?1:2),3000/Math.max(w,h),Math.sqrt(3500000/(w*h)));
      const canvas=new OffscreenCanvas(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
      if(region||long)ctx.drawImage(bitmap,x,y,w,h,0,0,canvas.width,canvas.height);
      else ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
      let pages=[];
      if(initial&&!long&&Math.min(width,height)>=320){
        const ratio=360/Math.max(width,height);
        const preview=new OffscreenCanvas(Math.round(width*ratio),Math.round(height*ratio));
        const g=preview.getContext('2d');
        g.drawImage(bitmap,0,0,preview.width,preview.height);
        pages=documentsIn(g.getImageData(0,0,preview.width,preview.height))
          .map(q=>q.map(([x,y])=>[x/preview.width,y/preview.height]));
      }
      bitmap.close();
      if(quad){
        const points=quad.map(([x,y])=>[x*canvas.width,y*canvas.height]);
        const length=(a,b)=>Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1]);
        const out=new OffscreenCanvas(Math.round((length(0,1)+length(2,3))/2),Math.round((length(1,2)+length(3,0))/2));
        if(out.width*out.height>3500000)throw Error();
        const g=out.getContext('2d'),pixels=g.createImageData(out.width,out.height);
        rectify(ctx.getImageData(0,0,canvas.width,canvas.height),pixels,points);
        g.putImageData(pixels,0,0);
        // The English reader normally doubles small inputs. Avoid scaling up
        // an already large corrected photograph and amplifying print defects.
        const large=Math.max(out.width,out.height)>=1200;
        const factor=large ? .55 : .8;
        if(Math.min(out.width,out.height)<300){postMessage(await out.convertToBlob());return;}
        const reduced=new OffscreenCanvas(Math.round(out.width*factor),Math.round(out.height*factor));
        const paint=reduced.getContext('2d');
        if(large)paint.drawImage(out,0,0,reduced.width,reduced.height);
        else{
          // Keep every edge of small sheets while separating them from the page boundary.
          paint.fillStyle='white';paint.fillRect(0,0,reduced.width,reduced.height);
          paint.filter='grayscale(1) contrast(1.5)';
          paint.drawImage(out,10,10,reduced.width-20,reduced.height-20);
        }
        postMessage(await reduced.convertToBlob());return;
      }
      // Encode the untouched candidate before pixel readback changes GPU rasterisation.
      const source=enhance?null:await canvas.convertToBlob();
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),p=pixels.data;
      if(timer){
        const cells=timerCells(p,canvas.width,canvas.height);
        if(!cells){postMessage({empty:true});return;}
        const first=cells[0],last=cells.at(-1);
        const strip=new OffscreenCanvas(last.x+last.w-first.x,first.h);
        const brush=strip.getContext('2d');
        brush.fillStyle='white';brush.fillRect(0,0,strip.width,strip.height);
        for(const cell of cells){
          const dx=Math.ceil(cell.w*.09),dy=Math.ceil(cell.h*.11);
          const sx=cell.x+dx,sy=cell.y+dy,cw=cell.w-2*dx,ch=cell.h-2*dy;
          brush.drawImage(canvas,sx,sy,cw,ch,sx-first.x,dy,cw,ch);
        }
        const image=new Uint8Array(await (await strip.convertToBlob()).arrayBuffer());
        postMessage({image,scale,x:x+first.x/scale,y:y+first.y/scale,w:strip.width/scale,h:strip.height/scale,count:cells.length},[image.buffer]);
        return;
      }
      let total=0,lo=255,hi=0;
      for(let i=0;i<p.length;i+=4){
        const g=(77*p[i]+150*p[i+1]+29*p[i+2])>>8;
        total+=g;lo=Math.min(lo,g);hi=Math.max(hi,g);
        if(enhance)p[i]=g;
      }
      const dark=total/(p.length/4)<120,range=hi-lo;
      if(enhance){
        // Estimate paper brightness locally so that phone shadows do not become ink.
        if(lighting){
          const blur=new OffscreenCanvas(canvas.width,canvas.height).getContext('2d');
          blur.filter='blur(9px)';
          blur.drawImage(canvas,0,0);
          const bg=blur.getImageData(0,0,canvas.width,canvas.height).data;
          for(let i=0;i<p.length;i+=4){
            const mean=(77*bg[i]+150*bg[i+1]+29*bg[i+2])>>8;
            p[i]=p[i+1]=p[i+2]=255-4*(mean-p[i]);
          }
        }else for(let i=0;i<p.length;i+=4){
          let value=(dark?hi-p[i]:p[i]-lo)*255/Math.max(1,range);
          if(binary)value=value<155?0:255;
          p[i]=p[i+1]=p[i+2]=value;
        }
        ctx.putImageData(pixels,0,0);
      }
      const image=await (source||await canvas.convertToBlob()).arrayBuffer();
      const result={pages,scale,x,y,w,h,width,height,long,dark,range,image:new Uint8Array(image)};
      const transfer=[image];
      if(initial){
        const bytes=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
        result.main=bytes(assets.main);result.runtime=bytes(assets.worker);
        transfer.push(result.main.buffer,result.runtime.buffer);
      }
      postMessage(result,transfer);
    }catch{postMessage(null);}
  }
  const fail=(code,message)=>Object.assign(Error(message),{code});
  const MAX_BYTES=8*1024*1024, MAX_PIXELS=16000000;
  // Read the format and size from the file header. Gallery apps sometimes omit or misstate the type.
  async function imageHeader(file){
    const head=file.slice(0,262144);
    const b=new Uint8Array(head.arrayBuffer?await head.arrayBuffer():await new Promise((ok,no)=>{
      const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsArrayBuffer(head);
    }));
    const u16=(i,le)=>le?b[i]|b[i+1]<<8:b[i]<<8|b[i+1];
    const u32=(i,le)=>le?(u16(i,1)|u16(i+2,1)<<16)>>>0:(u16(i)<<16|u16(i+2))>>>0;
    const tag=(i,s)=>String.fromCharCode(...b.subarray(i,i+s.length))===s;
    if(b.length>=24&&tag(0,'\x89PNG\r\n\x1a\n')&&tag(12,'IHDR'))return {type:'image/png',width:u32(16),height:u32(20)};
    if(b.length>=30&&tag(0,'RIFF')&&tag(8,'WEBP')){
      if(tag(12,'VP8X'))return {type:'image/webp',width:1+(b[24]|b[25]<<8|b[26]<<16),height:1+(b[27]|b[28]<<8|b[29]<<16)};
      if(tag(12,'VP8L'))return {type:'image/webp',width:1+(u16(21,1)&0x3fff),height:1+((u16(22,1)>>6|b[24]<<10)&0x3fff)};
      if(tag(12,'VP8 '))return {type:'image/webp',width:u16(26,1)&0x3fff,height:u16(28,1)&0x3fff};
    }
    if(b[0]===0xff&&b[1]===0xd8){
      let i=2,turn=false;
      while(i+9<b.length&&b[i]===0xff){
        const m=b[i+1],n=u16(i+2);
        if(m===0xe1&&tag(i+4,'Exif')){
          const t=i+10,le=tag(t,'II'),ifd=t+u32(t+4,le);
          for(let k=0;k<u16(ifd,le)&&ifd+14+k*12<b.length;k++){
            const e=ifd+2+k*12;
            if(u16(e,le)===0x112)turn=u16(e+8,le)>=5;
          }
        }
        if(m>=0xc0&&m<=0xcf&&![0xc4,0xc8,0xcc].includes(m)){
          const h=u16(i+5),w=u16(i+7);
          return {type:'image/jpeg',width:turn?h:w,height:turn?w:h};
        }
        i+=2+n;
      }
      return {type:'image/jpeg'};
    }
    throw fail('format','Invalid file');
  }
  async function inspect(file){
    if(!file||!file.size)throw fail('format','Invalid file');
    if(file.size>MAX_BYTES)throw fail('size','Image too large');
    const info=await imageHeader(file);
    const {width,height}=info;
    if(!width||!height||Math.min(width,height)<24)throw fail('decode','Invalid dimensions');
    if(width*height>MAX_PIXELS||height>12000)throw fail('size','Image too large');
    return info;
  }
  async function decode(file,assets,language,options,signal){
    const src=url([documentsIn.toString(),projection.toString(),rectify.toString(),timerCells.toString(),';self.onmessage=',prepare.toString()]);
    let thread,timer,stop;
    try{
      return await new Promise((resolve,reject)=>{
        thread=new Worker(src);
        stop=()=>reject(aborted());signal.addEventListener("abort",stop,{once:true});
        timer=setTimeout(()=>reject(Error('Decode timeout')),20000);
        thread.onerror=reject;
        thread.onmessage=e=>e.data?resolve(e.data):reject(fail('decode','Decode failed'));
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
      return {text:group.map(w=>w.text).join(' '),x,y,words:group,
        w:Math.max(...group.map(t=>t.x+t.w))-x,h:Math.max(...group.map(t=>t.y+t.h))-y,
        confidence:group.reduce((n,w)=>n+w.confidence,0)/group.length,
        strong:group.filter(w=>w.confidence>=85).length,weak:group.some(w=>!(w.confidence>=75))};
    }).sort(order);
    return {mode,raw:data.text||rows.map(r=>r.text).join('\n'),words,rows};
  }
  function order(a,b){return a.y-b.y||a.x-b.x}
  const numeric=s=>/^(?:(?:Rs\.?|INR)\s*)?[\p{Sc}\p{Nd}.,+%\sÃƒÂ¢Ã‹â€ Ã¢â‚¬â„¢-]+$/iu.test(s)&&/[\p{Nd}\p{Sc}]/u.test(s);
  const scripts={eng:/[a-z]/gi,hin:/\p{Script=Devanagari}/gu,kan:/\p{Script=Kannada}/gu,
    mixed:/[a-z\p{Script=Devanagari}\p{Script=Kannada}]/giu};
  function validProse(text,lang){
    if(text.length<12)return false;
    if(lang==='eng')return (text.match(/[a-z]{2,}/gi)||[]).length>=3&&((/\b(?:sub[ -]?total|tax|gst|discount|cash|change)\b/i.test(text)&&
         /\btotal\b/i.test(text)&&(text.match(/\b\d+[.,]\d{2}\b/g)||[]).length>=2)||
      /\b(the|a|your?|we|is|are|will|may|to|our|fee|fees|payment|charge|billed|monthly|renewal|subscription|cancel)\b/i.test(text));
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
  // Preserve only a complete, identical currency token when line-item digits disagree.
  // Never splice the disputed product or quantity into the draft.
  function confirmedDecimal(candidate,hits,crops){
    const t=candidate.text,whole=t.replace('.','');
    if(candidate.confidence>=90&&/^\p{Sc}\d+\.\d{2}$/u.test(t)&&
       hits.some(w=>w.text===whole)&&hits.every(w=>w.text===whole||w.text===t)&&
       crops.length===2&&crops.every(lines=>lines.length===1&&lines[0].text===t&&lines[0].confidence>=90))return t;
  }
  function currencyToken(s){
    const tokens=s.split(/\s+/).filter(t=>/^\p{Sc}\d+\.\d{2}$/u.test(t));
    return tokens.length===1?tokens[0]:null;
  }
  function reconcile(rows,other,{extend=false,receipt=false}={}){
    const result=rows.map(r=>({...r})),used=new Set();
    for(const b of other){
      // Match each source line at most once. Never merge two rows within a single pass.
      const candidates=rows.map((a,i)=>({a,i})).filter(({a,i})=>!used.has(i)&&sameLine(a,b));
      const hit=candidates.find(({a})=>norm(a.text)===norm(b.text))||candidates[0];
      if(!hit){if(extend)result.push({...b});continue}
      const {a,i}=hit;
      used.add(i);
      if(norm(a.text)===norm(b.text)){
        if(receipt&&a.weak&&!b.weak&&b.confidence>a.confidence&&!a.conflict)
          result[i]={...a,weak:false,confidence:b.confidence};
        continue;
      }
      // Never resolve a digit disagreement by voting or formatting the number.
      const conflict=a.conflict||((price(a.text)||price(b.text))&&digits(a.text)!==digits(b.text));
      const token=receipt&&conflict&&!a.conflict&&currencyToken(b.text);
      if(token&&token===currencyToken(a.text)&&Math.max(a.confidence,b.confidence)>=90&&
         (!a.weak||!b.weak))result[i].agreedToken=token;
      const choose=!conflict&&a.weak&&b.confidence>a.confidence+5&&b.text.length>=a.text.length*.75;
      const win=choose?b:a,lose=choose?a:b;
      result[i]={...win,conflict,agreedToken:result[i].agreedToken,alternatives:[...new Set([...(a.alternatives||[]),lose.text])]};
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
      if(!keep){
        if(r.agreedToken)accepted.push(r.agreedToken);
        continue;
      }
      accepted.push(r.text);
      if(!amount&&(r.confidence>=75||r.strong>=3))context.push(r.text);
    }
    const text=accepted.join('\n'),prose=context.join(' ');
    // Standalone amounts may support a readable tax label, never a numbers-only photo.
    const bill=lang==='eng'&&(prose.match(/[a-z]{2,}/gi)||[]).length>=3&&
      /\b(?:tax|gst)\s+\p{Sc}\d+\.\d{2}\b/iu.test(prose)&&
      (text.match(/\p{Sc}\d+\.\d{2}\b/gu)||[]).length>=3;
    return {uncertain,text,valid:bill||validProse(prose,lang)};
  }
  function aborted(){return new DOMException('Reading cancelled','AbortError')}
  async function read(file,progress=()=>{},language='eng',onIncomplete=()=>{},{signal,review,threshold=false}={}){
    if(signal?.aborted)throw aborted();
    if(!Object.hasOwn(scripts,language))throw Error('Unsupported OCR language');
    if(typeof Worker!=='undefined'){
      const info=await inspect(file);
      if(signal?.aborted)throw aborted();
      if(info.type!==file.type)file=file.slice(0,file.size,info.type);
    }else if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>MAX_BYTES)throw Error('Invalid file');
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
        const readable=select(local,language).valid;
        const receipt=language==='eng'&&!first.long&&!threshold&&!tile.dark&&
          (!readable||!rescue||file.type==='image/jpeg')&&
          local.filter(r=>r.weak&&/\d+[.,]\d{2}\b/.test(r.text)).length>=2&&
          local.some(r=>/\b(?:total|subtotal|gst|tax|invoice|receipt)\b/i.test(r.text));
        if(receipt){
          // An unscaled reading avoids interpolation on already legible print.
          const lighting=!readable||!tile.scale||tile.scale<=1;
          const zoom=lighting?Math.min(1,1950/Math.max(tile.width||1,tile.height||1)):1;
          const alt=await pass(await frame({enhance:lighting,lighting,zoom}),6,lighting?'lighting':'native');
          // Only real monetary rows from the failed pass can challenge the relit rows.
          // Stray background digits often overlap the clean lines from a different scale.
          if(lighting&&!readable&&alt.filter(r=>price(r.text)&&!r.weak).length>=2){
            local=reconcile(alt,local.filter(r=>price(r.text)),{receipt:true});
          }else local=reconcile(local,alt,{receipt:true});
        }else if(!first.long&&(threshold||rescue||
            (!local.length&&tile.range>10))){
          const enhanced=await frame({enhance:true,zoom:small?3:undefined,binary:threshold});
          const mode=sparse||!local.length?11:local.length===1?7:6;
          const alt=await pass(enhanced,mode,threshold?'threshold':'contrast');
          local=reconcile(local,alt,{extend:sparse||!local.length});
        }
        // Re-read only risky prices and small unclear lines. Cap extra work across the entire image.
        const targets=local.filter(r=>!r.conflict&&r.h>0&&(price(r.text)&&(r.weak||r.h<11||(!faint&&r.confidence<93))||r.h<12&&r.weak))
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

      // An uncertain label should not discard a separately corroborated price.
      // Keep the line in review. Never reconstruct a sign or combine columns.
      if(language==='eng'&&passes.length>1&&rows.some(r=>/\b(total|subtotal|gst|tax|invoice|receipt)\b/i.test(r.text))){
        const amounts=passes.flatMap(p=>p.words.filter(w=>/\d[.,]\d/.test(w.text)));
        for(const row of rows){
          if(!row.weak||row.agreedToken||!row.words||/[-−+()%]|\p{Sc}\s/u.test(row.text))continue;
          const w=row.words.at(-1);
          if(!w||w.confidence<75||!/^\p{Sc}?\d+[.,]\d{2}$/u.test(w.text))continue;
          const hits=amounts.filter(b=>w!==b&&sameLine(w,b)&&
            Math.abs(w.x+w.w/2-b.x-b.w/2)<Math.min(w.w,b.w)*.35);
          if(hits.some(b=>b.confidence>=75&&Math.max(w.confidence,b.confidence)>=90)&&
             hits.every(b=>b.text===w.text))row.agreedToken=w.text;
        }
      }
      // Preserve exact clock strings and isolated prices corroborated at the same position.
      if(language==='eng'&&passes.length>1&&!first.long){
        const shopping=rows.some(r=>/\b(cart|checkout|shipping|shop|basket|offer)\b/i.test(r.text));
        const countdown=rows.some(r=>/\b(ends?|expires?|countdown|remaining|reserved)\b/i.test(r.text));
        if(shopping||countdown){
          const words=passes.flatMap(p=>p.words.filter(w=>/\d/.test(w.text)));
          // A decimal can disappear in block mode. Check one isolated price at two
          // scales, retaining the original alternatives for mandatory review.
          if(shopping&&!mock&&passes.length<=5){
            for(const w of words){
              if(w.confidence<90||!/^\p{Sc}\d+\.\d{2}$/u.test(w.text)||w.h<14)continue;
              const hits=words.filter(b=>sameLine(w,b)&&Math.abs(w.x+w.w/2-b.x-b.w/2)<Math.min(w.w,b.w)*.35);
              const whole=hits.find(b=>b.text===w.text.replace('.',''));
              if(!whole)continue;
              const row=rows.find(r=>r.words?.includes(whole)&&(r.weak||r.conflict)&&!r.agreedToken);
              if(!row||/[+−%(-]\s*$/.test(row.text.split(whole.text)[0]))continue;
              const x=Math.max(0,Math.round(w.x-w.h*.21)),y=Math.max(0,Math.round(w.y-w.h*.18));
              const region={x,y,w:Math.min(first.width-x,Math.round(w.w+w.h*.42)),h:Math.min(first.height-y,Math.round(w.h*1.36))};
              const checks=[];
              for(const zoom of [1,2])checks.push(await pass(await frame({region,zoom}),7,'decimal check'));
              row.agreedToken=confirmedDecimal(w,hits,checks);
              if(row.agreedToken)row.conflict=true;
              break;
            }
          }
          for(const row of rows){
            if(row.agreedToken||!row.words)continue;
            const w=row.words.at(-1);
            if(!w||w.confidence<80)continue;
            const clock=countdown&&/^(?:\d{1,2}:)?[0-5]\d:[0-5]\d$/.test(w.text);
            const cost=shopping&&row.weak&&/^\p{Sc}\d+[.,]\d{2}$/u.test(w.text)&&!/[+−%(-]\s*$/.test(row.text.slice(0,-w.text.length));
            if(!clock&&!cost)continue;
            const hits=words.filter(b=>b!==w&&sameLine(w,b)&&
              Math.abs(w.x+w.w/2-b.x-b.w/2)<Math.min(w.w,b.w)*.35);
            if(hits.some(b=>b.confidence>=80)&&hits.every(b=>b.text===w.text))row.agreedToken=w.text;
          }
        }
      }
      if(!mock&&language==='eng'&&!first.long&&passes.length<=6){
        const label=rows.find(r=>/\b(?:offer|deal|sale)\s+(?:ends|expires)\s+in\b/i.test(r.text));
        if(label&&!rows.some(r=>/\d:\d\d/.test(r.text))){
          const y=Math.ceil(label.y+label.h);
          const region={x:0,y,w:first.width,h:Math.min(first.height-y,Math.ceil(label.h*12))};
          if(region.h>24){
            const strip=await frame({region,zoom:2,timer:true});
            if(!strip.empty){
              const readDigits=async psm=>{
                const lines=await pass(strip,psm,'boxed timer');
                const digits=lines.map(l=>l.text).join('').replace(/\s/g,'');
                return lines.length&&lines.every(l=>l.confidence>=70)&&/^\d+$/.test(digits)&&digits.length===strip.count?{digits,confidence:Math.min(...lines.map(l=>l.confidence))}:null;
              };
              const a=await readDigits(7),b=await readDigits(8);
              if(a&&a.digits===b?.digits&&!rows.some(r=>sameLine(r,strip)&&!r.weak&&price(r.text)))rows.push({x:strip.x,y:strip.y,w:strip.w,h:strip.h,
                text:a.digits.split('').join(' '),weak:false,confidence:Math.min(a.confidence,b.confidence)});
              rows.sort(order);
            }
          }
        }
      }
      const result=select(rows,language);
      if(language==='mixed'){
        // Cross-script substitutions can score highly even when the spelling is wrong.
        for(const r of rows)if(/[\p{Script=Kannada}\p{Script=Devanagari}]/u.test(r.text)&&!result.uncertain.some(u=>u.text===r.text&&u.y===r.y))result.uncertain.push(r);
      }
      review?.({...result,passes,pages:first.pages});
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
  function straighten(file,quad,signal){
    return decode(file,null,'eng',{quad,zoom:1},signal);
  }
  return {read,inspect,straighten};
})();
