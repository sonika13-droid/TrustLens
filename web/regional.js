// Experimental web checker only. Draft rules and prompts await fluent review.
// Keep the source span unchanged. No translation, model calls or English scores.
const Regional=(()=>{
  const rules={
    hi:{
      negative:/नहीं|नही(?:\s|$)|बिना|माफ|माफ़|मुक्त|निःशुल्क|मुफ्त|मुफ़्त|वैकल्पिक|उदाहरण|क्या |जानकारी के लिए|आपकी अनुमति के बाद/,
      renewal:[/(?:हर|प्रति) (?:महीन[ेा]|माह|साल|वर्ष|सप्ताह)|मासिक|वार्षिक/,
        /काट[ेाी] जा(?:ए|ये)|कटेग|काटा जाएगा|डेबिट (?:होग|किया जाए)|(?:अपने आप|स्वचालित रूप से) (?:नवीनीकृत|नवीनीकरण|भुगतान|रिन्यू)/],
      fee:[/(?:प्रोसेसिंग|प्रोसेसिङ|प्रसंस्करण) (?:फ़?ीस|शुल्क)/,
        /काट[ीेा] जा(?:ए|ये)|दे(?:ना|नी) होग|लगेग|लागू होग|लिया जाए|ली जाए|वसूला जाए/],
      cancel:[/रद्द करने (?:के लिए|हेतु)|रद्द करना हो तो/,
        /शाखा (?:में )?जाना (?:होगा|जरूरी)|केवल (?:फ़?ोन|कॉल|शाखा|कार्यालय)|[०-९0-9]+ दिन पहले .{0,30}(?:देनी होगी|होगा|अनिवार्य)/]
    },
    kn:{
      negative:/ಇಲ್ಲ|ವುದಿಲ್ಲ|ಬೇಕಿಲ್ಲ|ಬೇಕಾಗಿಲ್ಲ|ಬೇಡ|ರಹಿತ|ಉಚಿತ|ಮನ್ನಾ|ಐಚ್ಛಿಕ|ಉದಾಹರಣೆ|ಮಾಹಿತಿಗಾಗಿ|ಅನುಮತಿಯ ನಂತರ/,
      renewal:[/ಪ್ರತಿ ?(?:ತಿ[ಂ೦]ಗಳ|ವರ್ಷ|ವಾರ)|ಮಾಸಿಕ|ವಾರ್ಷಿಕ/,
        /ಕಡಿತವಾಗುತ್ತ|ಕಡಿತ (?:ಮಾಡಲಾಗು|ಆಗು)|ಡೆಬಿಟ್ ಆಗುತ್ತ|ಸ್ವಯಂಚಾಲಿತವಾಗಿ (?:ನವೀಕರಿ|ಪಾವತಿ|ಶುಲ್ಕ)/],
      fee:[/(?:ಸಂಸ್ಕರಣಾ|ಪ್ರಕ್ರಿಯೆ|ಪ್ರೊಸೆಸಿಂಗ್|ಪ್ರೋಸೆಸಿಂಗ್) (?:ಶುಲ್ಕ|ಫೀಸ್)/,
        /ಪಾವತಿಸಬೇಕು|ವಿಧಿಸಲಾಗು|ಕಡಿತವಾಗುತ್ತ|ಕಡಿತ ಮಾಡಲಾಗು|ಅನ್ವಯಿಸುತ್ತ|ತೆರಬೇಕು/],
      cancel:[/ರದ್ದು ಮಾಡಲು|ರದ್ದುಗೊಳಿಸಲು|ರದ್ದತಿಗೆ/,
        /ಶಾಖೆಗೆ (?:ಹೋಗಬೇಕು|ಬರಬೇಕು|ಭೇಟಿ ನೀಡಬೇಕು)|(?:ಫೋನ್|ಶಾಖೆ) ಮೂಲಕ ಮಾತ್ರ|[೦-೯0-9]+ ದಿನಗಳ (?:ಮುಂಚಿತವಾಗಿ|ಮೊದಲು) .{0,25}(?:ತಿಳಿಸಬೇಕು|ನೀಡಬೇಕು)/]
    }
  };
  function check(text){
    const hits=new Map();
    for(const span of text.split(/[।!?;。]|\.(?!\p{Nd})|\n\s*\n|,?\s+(?=लेकिन |ಆದರೆ )/u)){
      const evidence=span.trim();
      if(!evidence||evidence.length>360)continue;
      // Ignore digit grouping only while matching. Keep the original punctuation in evidence.
      const s=evidence.replace(/\s+/g,' ').replace(/(\p{Nd}),(?=\p{Nd})/gu,'$1');
      for(const [lang,rule] of Object.entries(rules)){
        if(rule.negative.test(s))continue;
        for(const topic of ['renewal','fee','cancel']){
          if(hits.has(topic)||!rule[topic].every(r=>r.test(s)))continue;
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
  return {check};
})();
if(typeof module!=='undefined')module.exports=Regional;
