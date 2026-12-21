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
  return {privateArea,visible,clause,extras};
})();
