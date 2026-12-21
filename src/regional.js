// Experimental local text and live-page checks. Draft rules and prompts await fluent review.
// Keep the source span unchanged. No translation, model calls or English scores.
const Regional=(()=>{
  const rules={
    'hi-Latn':{
      negative:/\b(?:nahi+n?|nahin|nhi|nahii|na|mat|bina|maaf|muft|free|waived|optional|example|kya|no|not|never)\b/i,
      renewal:[/\b(?:har|prati)\s+(?:mahin[ae]|maheen[ae]|mahiney|saal|hafte)\b/i,
        /\b(?:kat(?:eg[ai]|enge)|kat jayeng?[ae]|kaat[ae] jayeng?[ae]|(?:auto[- ]?)?debit (?:hoga|kiya jayega)|auto[- ]?renew hog[ai])\b/i],
      fee:[/\b(?:processing (?:fees?|shulk)|processing ki fees?)\b/i,
        /\b(?:den[ia] hog[ia]|lageg[ia]|lageng[ei]|kaat[ai] jayeg[ia]|kateg[ai]|pay karn[ai] hog[ai])\b/i],
      cancel:[/\b(?:cancel|band) karne ke liye\b/i,/\b(?:branch (?:me |mein )?jaana hoga|branch (?:me |mein )?jana hoga|sirf (?:phone|call|branch)|\d+ din pehle notice dena hoga)\b/i]
    },
    hi:{
      negative:/नहीं|नही(?:\s|$)|बिना|माफ|माफ़|मुक्त|निःशुल्क|मुफ्त|मुफ़्त|वैकल्पिक|उदाहरण|क्या |जानकारी के लिए|आपकी अनुमति के बाद/,
      renewal:[/(?:हर|प्रति) (?:महीन[ेा]|माह|साल|वर्ष|सप्ताह)|मासिक|वार्षिक/,
        /काट[ेाी] जा(?:ए|ये)|कटेग|काटा जाएगा|(?:ऑटो[- ]?)?डेबिट (?:होग|किया जाए)|(?:अपने आप|स्वचालित रूप से) (?:नवीनीकृत|नवीनीकरण|भुगतान|रिन्यू)/],
      fee:[/(?:प्रोसेसिंग|प्रोसेसिङ|प्रसंस्करण) (?:फ़?ीस|शुल्क)/,
        /काट[ीेा] जा(?:ए|ये)|दे(?:ना|नी) होग|लगेग|लागू होग|लिया जाए|ली जाए|वसूला जाए|(?:शुल्क|फ़?ीस)\s*[:\-]?\s*₹\s*\p{Nd}/u],
      cancel:[/रद्द करने (?:के लिए|हेतु)|रद्द करना हो तो/,
        /शाखा (?:में )?जाना (?:होगा|जरूरी)|केवल (?:फ़?ोन|कॉल|शाखा|कार्यालय)|[०-९0-9]+ दिन पहले .{0,30}(?:देनी होगी|होगा|अनिवार्य)/]
    },
    kn:{
      negative:/ಇಲ್ಲ|ವುದಿಲ್ಲ|ಬೇಕಿಲ್ಲ|ಬೇಕಾಗಿಲ್ಲ|ಬೇಡ|ರಹಿತ|ಉಚಿತ|ಮನ್ನಾ|ಐಚ್ಛಿಕ|ಉದಾಹರಣೆ|ಮಾಹಿತಿಗಾಗಿ|ಅನುಮತಿಯ ನಂತರ/,
      renewal:[/ಪ್ರತಿ ?(?:ತಿ[ಂ೦]ಗಳ|ವರ್ಷ|ವಾರ)|ಮಾಸಿಕ|ವಾರ್ಷಿಕ/,
        /ಕಡಿತವಾಗುತ್ತ|ಕಡಿತ (?:ಮಾಡಲಾಗು|ಆಗು)|ಡೆಬಿಟ್ ಆಗುತ್ತ|ಸ್ವಯಂಚಾಲಿತವಾಗಿ (?:ನವೀಕರಿ|ಪಾವತಿ|ಶುಲ್ಕ)/],
      fee:[/(?:ಸಂಸ್ಕರಣಾ|ಪ್ರಕ್ರಿಯೆ|ಪ್ರೊಸೆಸಿಂಗ್|ಪ್ರೋಸೆಸಿಂಗ್) (?:ಶುಲ್ಕ|ಫೀಸ್)/,
        /ಪಾವತಿಸಬೇಕು|ವಿಧಿಸಲಾಗು|ಕಡಿತವಾಗುತ್ತ|ಕಡಿತ ಮಾಡಲಾಗು|ಅನ್ವಯಿಸುತ್ತ|ತೆರಬೇಕು|(?:ಶುಲ್ಕ|ಫೀಸ್)\s*[:\-]?\s*₹\s*\p{Nd}/u],
      cancel:[/ರದ್ದು ಮಾಡಲು|ರದ್ದುಗೊಳಿಸಲು|ರದ್ದತಿಗೆ/,
        /ಶಾಖೆಗೆ (?:ಹೋಗಬೇಕು|ಬರಬೇಕು|ಭೇಟಿ ನೀಡಬೇಕು)|(?:ಫೋನ್|ಶಾಖೆ) ಮೂಲಕ ಮಾತ್ರ|[೦-೯0-9]+ ದಿನಗಳ (?:ಮುಂಚಿತವಾಗಿ|ಮೊದಲು) .{0,25}(?:ತಿಳಿಸಬೇಕು|ನೀಡಬೇಕು)/]
    }
  };
  function check(text){
    const hits=new Map();
    for(const span of text.split(/[।!?;。]|\.(?!\p{Nd})|\n\s*\n|,?\s+(?=लेकिन |ಆದರೆ |lekin )/iu)){
      const evidence=span.trim();
      if(!evidence||evidence.length>360)continue;
      // Ignore digit grouping only while matching. Keep the original punctuation in evidence.
      const s=evidence.replace(/\s+/g,' ').replace(/(\p{Nd}),(?=\p{Nd})/gu,'$1');
      for(const [lang,rule] of Object.entries(rules)){
        if(rule.negative.test(s)||/\b(?:not|no|never|waived|optional|example)\b/i.test(s))continue;
        for(const topic of ['renewal','fee','cancel']){
          if(hits.has(topic)||!rule[topic].every(r=>r.test(s)))continue;
          if(topic==='renewal'&&/(?:₹|rs\.?|inr)\s*[0०೦]+(?:\.[0०೦]+)?(?![\p{Nd}.])/iu.test(s))continue;
          if(topic==='fee'){
            // An interest rate can be zero while the processing fee is payable.
            const feeText=s.replace(/\p{Nd}+(?:\.\p{Nd}+)?\s*%\s*(?:ब्याज|ಬಡ್ಡಿ)/gu,'');
            if(/(?:^|[^\p{Nd}.])[0०೦]+(?:\.[0०೦]+)?(?![\p{Nd}.])/u.test(feeText))continue;
          }
          hits.set(topic,{lang,topic,evidence});
        }
      }
      if(hits.size===3)break;
    }
    return [...hits.values()];
  }
  const context=/ऋण|लोन|चेकआउट|सदस्यता|भुगतान|साल की योजना|ಸಾಲ|ಚಂದಾದಾರಿಕೆ|ಪಾವತಿ|ಚೆಕ್‌?ಔಟ್|\b(?:karz|udhaar|bhugtan|sadasyata)\b/i;
  const action=/भुगतान करें|आगे बढ़ें|सहमत हूँ|आवेदन करें|पैसे दें|ಪಾವತಿಸಿ|ಮುಂದುವರಿ|ಒಪ್ಪುತ್ತೇನೆ|ಅರ್ಜಿ ಸಲ್ಲಿಸಿ|\b(?:bhugtan karo|paise do|aage badh[eo]|sahmat hoon)\b/i;
  const addon=/बीमा|सुरक्षा योजना|विमा|ವಿಮೆ|ರಕ್ಷಣಾ ಯೋಜನೆ|\b(?:bima|beema|suraksha plan)\b/i;
  const likely=/[\u0900-\u097f\u0c80-\u0cff]|\b(?:har|prati|karne|hoga|hogi|lagegi|lagega|jayegi|jayega|katega)\b/i;
  function messages(lang){
    const tr=(en,hi,kn)=>lang==='hi'?hi:lang==='kn'?kn:en;
    const copy={
      renewal:[
        tr('Recurring payment','बार-बार भुगतान','ಮರುಕಳಿಸುವ ಪಾವತಿ'),
        tr('You may be charged again.','आपसे दोबारा पैसे लिए जा सकते हैं।','ಮತ್ತೆ ಹಣ ಕಡಿತವಾಗಬಹುದು.'),
        tr('Check the next date, amount and how to stop renewal.','अगली तारीख, रकम और नवीनीकरण रोकने का तरीका जाँचें।','ಮುಂದಿನ ದಿನಾಂಕ, ಮೊತ್ತ ಮತ್ತು ನವೀಕರಣ ನಿಲ್ಲಿಸುವ ವಿಧಾನ ಪರಿಶೀಲಿಸಿ.')],
      fee:[
        tr('Processing fee','प्रोसेसिंग शुल्क','ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ'),
        tr('A fee may reduce the money you receive.','शुल्क से आपको मिलने वाली रकम घट सकती है।','ಶುಲ್ಕದಿಂದ ನಿಮ್ಮ ಕೈಗೆ ಸಿಗುವ ಮೊತ್ತ ಕಡಿಮೆಯಾಗಬಹುದು.'),
        tr('Ask for the total fee and the amount you will receive.','कुल शुल्क और हाथ में मिलने वाली रकम पूछें।','ಒಟ್ಟು ಶುಲ್ಕ ಮತ್ತು ಕೈಗೆ ಸಿಗುವ ಮೊತ್ತವನ್ನು ಕೇಳಿ.')],
      cancel:[
        tr('Cancellation condition','रद्द करने की शर्त','ರದ್ದತಿ ಷರತ್ತು'),
        tr('Missing a step or deadline may keep payments going.','कोई कदम या समय सीमा चूकने पर भुगतान जारी रह सकता है।','ಹಂತ ಅಥವಾ ಗಡುವು ತಪ್ಪಿದರೆ ಪಾವತಿ ಮುಂದುವರಿಯಬಹುದು.'),
        tr('Confirm the deadline and method. Keep proof of cancellation.','तारीख और तरीका जाँचें। रद्द करने का प्रमाण रखें।','ಗಡುವು ಮತ್ತು ವಿಧಾನ ಪರಿಶೀಲಿಸಿ. ರದ್ದತಿಯ ಪುರಾವೆ ಇಟ್ಟುಕೊಳ್ಳಿ.')]
    };
    return copy;
  }
  function findings(text){
    return check(text).map(({topic,evidence,lang})=>{
      const [title,detail]=messages('en')[topic];
      return {type:'regional_'+topic,topic,lang,title,detail,snippet:evidence,severity:2};
    });
  }
  function explain(lang,f){
    if(!f.type?.startsWith('regional_'))return null;
    const [name,why,step]=messages(lang)[f.topic];
    const note=lang==='hi'?'प्रायोगिक':lang==='kn'?'ಪ್ರಾಯೋಗಿಕ':'Experimental';
    return [name+' · '+note,why,step];
  }
  const isRegional=text=>/[\p{Script=Devanagari}\p{Script=Kannada}]/u.test(text)||
    /\b(?:har (?:mahine?|mahina|maheen[ae]|hafte|saal)|(?:cancel|band) karne|karna hoga|lagegi|lagega|den[ia] hog[ia]|kaati jayegi|nahi+n?|kateg[ai])\b/i.test(text)||
    (likely.test(text)&&check(text).length>0);
  return {check,context,action,addon,likely,messages,findings,explain,isRegional};
})();
if(typeof window!=='undefined')window.TrustLensRegional=Regional;
if(typeof module!=='undefined')module.exports=Regional;
