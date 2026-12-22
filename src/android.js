// Only the Android build includes this adapter, in an isolated world or extension popup.
window.TrustLensAndroid = (()=>{
  const privateArea='[contenteditable]:not([contenteditable=false]),textarea,[role=textbox],[hidden],[inert],[aria-hidden=true]';
  function visible(el){
    return !el.closest(privateArea) && !el.querySelector(privateArea) &&
      (el.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})??!!el.getClientRects().length);
  }
  const clause=/\b(?:cancel\w*|renew\w*|billing|fees?|deduct\w*|debit\w*|share[sd]?|collect\w*|sell|licen[cs]e|retain\w*|waive\w*|refund\w*)\b/i;
  // Match a named, positive price on the same short line. Never infer a fee from a total delta.
  function extras(){
    const rows=[],seen=new Set();
    for(const el of document.querySelectorAll('p,li,tr,div,span,small,dd,[role=row]')){
      if(rows.length>=6)break;
      if(el.childElementCount>6||el.closest('label,button')||el.querySelector('input,select,p,li,tr,div,[role=row]'))continue;
      const text=el.textContent.replace(/\s+/g,' ').trim();
      if(text.length>144||(text.match(/(?:₹|INR|Rs\.?|\$|£|€)\s*\d/gi)||[]).length!==1||!/(?:₹|INR|Rs\.?|\$|£|€)\s*[1-9]\d*/i.test(text)||
         /\b(?:no|never|not|free|waived|removed|discount|refunded|excluded|optional|example|if|may)\b/i.test(text))continue;
      const type=/\b(?:automatically added|added by default) to (?:your |the )?(?:cart|basket|order)\b/i.test(text)?'basket_extra':
        /\b(?:processing|convenience|platform|handling) (?:fees?|charges?)\b/i.test(text)?'extra_fee':null;
      if(!type||seen.has(text)||!visible(el))continue;
      seen.add(text);
      rows.push({id:type+'-'+rows.length,type,el,snippet:text,severity:2,title:type==='extra_fee'?'Check the extra fee':'Check the added item',
        detail:type==='extra_fee'?'This charge may raise the total or reduce your loan payout.':'An automatically added item may cost you extra.'});
    }
    return rows;
  }
  // Android-only copy. Hindi and Kannada are pending native review.
  const copy={
    en:['Check the extra fee','Check the added item','This fee may change what you pay or receive.','An added item can increase your total.','Compare the fee with the final total.','Remove the item if you did not choose it.','Automatic checks stay on this page. Tapping Check linked terms requests up to two English pages from this site without cookies.','Preselected option','This selection could add a cost or share data.'],
    hi:['अतिरिक्त शुल्क जाँचें','जोड़ी गई वस्तु जाँचें','शुल्क से भुगतान या मिलने वाली राशि बदल सकती है।','जोड़ी गई वस्तु से कुल कीमत बढ़ सकती है।','शुल्क और अंतिम राशि मिलाएँ।','अगर आपने नहीं चुना तो वस्तु हटाएँ।','स्वचालित जाँच केवल इस पेज पर है। लिंक की शर्तें जाँचने पर इसी साइट से बिना कुकी के अधिकतम दो अंग्रेज़ी पेज मँगाए जाएँगे।','पहले से चुना विकल्प','इससे खर्च बढ़ सकता है या डेटा साझा हो सकता है।'],
    kn:['ಹೆಚ್ಚುವರಿ ಶುಲ್ಕ ಪರಿಶೀಲಿಸಿ','ಸೇರಿಸಿದ ವಸ್ತು ಪರಿಶೀಲಿಸಿ','ಶುಲ್ಕದಿಂದ ಪಾವತಿ ಅಥವಾ ಸಿಗುವ ಮೊತ್ತ ಬದಲಾಗಬಹುದು.','ಸೇರಿಸಿದ ವಸ್ತುವಿನಿಂದ ಒಟ್ಟು ಬೆಲೆ ಏರಬಹುದು.','ಶುಲ್ಕ ಮತ್ತು ಒಟ್ಟು ಮೊತ್ತ ಹೋಲಿಸಿ.','ನೀವು ಆಯ್ಕೆ ಮಾಡದ ವಸ್ತುವನ್ನು ತೆಗೆದುಹಾಕಿ.','ಸ್ವಯಂಚಾಲಿತ ಪರಿಶೀಲನೆ ಈ ಪುಟಕ್ಕೆ ಮಾತ್ರ. ಲಿಂಕ್ ಷರತ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿದಾಗ ಇದೇ ಸೈಟ್‌ನಿಂದ ಕುಕೀಗಳಿಲ್ಲದೆ ಎರಡು ಇಂಗ್ಲಿಷ್ ಪುಟಗಳವರೆಗೆ ತರಲಾಗುತ್ತದೆ.','ಮೊದಲೇ ಆಯ್ಕೆಯಾದ ಆಯ್ಕೆ','ವೆಚ್ಚ ಹೆಚ್ಚಬಹುದು ಅಥವಾ ಮಾಹಿತಿ ಹಂಚಿಕೆಯಾಗಬಹುದು.']
  };
  const i=window.TrustLensI18n;
  for(const [lang,words] of Object.entries(copy)){
    Object.assign(i.UI[lang],{extra_feeAction:words[4],basket_extraAction:words[5],localPage:words[6],
      checkLinked:{en:'Check linked terms',hi:'लिंक की शर्तें जाँचें',kn:'ಲಿಂಕ್ ಷರತ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ'}[lang]});
  }
  for(const [method,offset] of [['domTitle',0],['domText',2]]){
    const original=i[method];
    i[method]=(lang,type,fallback)=>{
      const words=copy[lang]||copy.en;
      if(type==='prechecked')return words[offset?8:7];
      if(type==='extra_fee'||type==='basket_extra')return words[offset+Number(type==='basket_extra')];
      return original(lang,type,fallback);
    };
  }
  function action(type){
    return ['basket_extra','extra_fee'].includes(type)?type+'Action':type==='prechecked'?'uncheck':'checkChoice';
  }
  function place(card,details){
    const v=window.visualViewport;
    const x=v?.offsetLeft||0,y=v?.offsetTop||0,width=v?.width||innerWidth,height=v?.height||innerHeight;
    card.style.visibility='hidden';
    if(width<240||height<280||document.querySelector('dialog:modal'))return;
    const w=Math.min(360,width-24);
    card.style.width=w+'px';
    const protectedAreas=document.querySelectorAll('nav,header,footer,[role=navigation],a[href],button,label,input,select,textarea,[tabindex],[contenteditable],summary,[role=button],[role=checkbox],[role=radio],[role=switch],iframe,video');
    const controls=[];
    for(const el of protectedAreas){
      const r=el.getBoundingClientRect();
      if(r.width&&r.height&&r.bottom>y&&r.top<y+height)controls.push(r);
    }
    controls.sort((a,b)=>a.top-b.top);
    let best=0;
    for(const left of [x+12,x+width-w-12]){
      let top=y+12;
      for(const r of [...controls,{left,right:left+w,top:y+height-4,bottom:y+height}]){
        if(r.left>=left+w||r.right<=left)continue;
        const gap=Math.floor(Math.min(height*.6,r.top-top-8));
        if(gap>best){
          best=gap;
          Object.assign(card.style,{left:left+'px',top:top+'px',maxHeight:best+'px'});
        }
        top=Math.max(top,r.bottom+8);
      }
    }
    if(best>=180 && (details||card.scrollHeight<=card.clientHeight+1))card.style.visibility='visible';
  }
  // Only supply authored guidance. Never include the quote, excerpt or page URL.
  function reader(lang,[title,why,action],schedule=()=>{}){
    const wrap=window.TrustLensReader?.control(lang,[title,why,action]);
    if(!wrap)return null;
    wrap.dataset.readWarning='';
    const button=wrap.querySelector('button');
    button.style.minHeight='44px';
    button.setAttribute('aria-description',title);
    const speed=wrap.querySelector('select'),voice=wrap.querySelector('label');
    const options=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent=speed.getAttribute('aria-label')+' · '+voice.firstChild.textContent;
    summary.style.cssText='cursor:pointer;min-height:44px;display:list-item;line-height:44px';
    options.append(summary,speed,voice);
    wrap.append(options);
    options.ontoggle=schedule;
    wrap.addEventListener('click',schedule);
    return wrap;
  }
  // Only allow public policy paths, never arbitrary page-selected endpoints.
  function allowed(u){
    return /^https?:$/.test(u.protocol)&&u.origin===location.origin&&!u.username&&!u.password&&
      !u.href.includes('?')&&!u.hash&&u.href!==location.href.split('#')[0]&&
      /^\/(?:legal\/)?(?:terms(?:-of-(?:use|service)|-and-conditions)?|privacy(?:-policy)?)(?:\.html?|\/)?$/i.test(u.pathname);
  }
  async function fetchTerms(url,signal){
    try{
      if(!allowed(new URL(url)))return {ok:false};
      const r=await fetch(url,{signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store'});
      const mime=r.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
      const limit=512*1024;
      if(r.status!==200||!['text/html','text/plain'].includes(mime)||Number(r.headers.get('content-length'))>limit){
        await r.body?.cancel();return {ok:false};
      }
      const stream=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
      let size=0,text='';
      try{
        while(true){
          const {done,value}=await stream.read();
          if(done)break;
          size+=value.byteLength;
          if(size>limit)throw Error();
          text+=decoder.decode(value,{stream:true});
        }
        return {ok:true,text:text+decoder.decode(),plain:mime==='text/plain'};
      }finally{await stream.cancel()}
    }catch{return {ok:false}}
  }
  return {privateArea,visible,clause,extras,action,place,reader,allowed,fetchTerms};
})();
