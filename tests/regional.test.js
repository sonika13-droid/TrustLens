// Authored development probes only. Native review pending.
const test=require('node:test'),assert=require('node:assert/strict');
test('zero interest does not suppress a separate nonzero processing fee',()=>{
 for (const text of ['0% ब्याज पर प्रोसेसिंग शुल्क ₹500 देना होगा।','೦% ಬಡ್ಡಿ ಸಾಲಕ್ಕೆ ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ₹೫೦೦ ಪಾವತಿಸಬೇಕು.'])
   assert.equal(check(text)[0]?.topic,'fee',text);
 for (const text of ['₹500 ऋण पर प्रोसेसिंग शुल्क ₹0 देना होगा।','ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ₹೦ ಪಾವತಿಸಬೇಕು.'])
   assert.deepEqual(check(text),[],text);
});
const {check}=require('../web/regional');
test('Kannada OCR substitution inside month keeps the original quote and requires a debit',()=>{
 const wording='ಪ್ರತಿ ತಿ೦ಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ';
 assert.equal(check(wording)[0]?.evidence,wording);
 assert.deepEqual(check('ಪ್ರತಿ ತಿ೦ಗಳು 249 ರೂಪಾಯಿ ಪಾವತಿ'),[]);
});
const probes=[
 ['hi','renewal','आपके खाते से हर महीने 249 रुपये काटे जाएंगे।'],
 ['hi','renewal','सदस्यता हर साल अपने आप नवीनीकृत होगी।'],
 ['hi','fee','ऋण से ₹500 प्रोसेसिंग फीस काटी जाएगी।'],
 ['hi','fee','प्रसंस्करण शुल्क २% देना होगा।'],
 ['hi','cancel','रद्द करने के लिए केवल शाखा में जाना होगा।'],
 ['hi','cancel','सदस्यता रद्द करने के लिए 30 दिन पहले सूचना देनी होगी।'],
 ['kn','renewal','ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.'],
 ['kn','renewal','ಪ್ರತಿ ವರ್ಷ ಚಂದಾದಾರಿಕೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನವೀಕರಿಸಲಾಗುತ್ತದೆ.'],
 ['kn','fee','ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ₹೫೦೦ ಪಾವತಿಸಬೇಕು.'],
 ['kn','fee','ಸಾಲದಿಂದ ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕ ಕಡಿತ ಮಾಡಲಾಗುತ್ತದೆ.'],
 ['kn','cancel','ರದ್ದು ಮಾಡಲು ಶಾಖೆಗೆ ಹೋಗಬೇಕು.'],
 ['kn','cancel','ರದ್ದುಗೊಳಿಸಲು 30 ದಿನಗಳ ಮುಂಚಿತವಾಗಿ ತಿಳಿಸಬೇಕು.']
];
test('three experimental cues per language preserve exact evidence and avoid repeating categories',()=>{
 for(const [lang,topic,line] of probes){
   const got=check(line+' '+line);
   assert.equal(got.length,1,line);
   assert.equal(got[0].lang,lang);assert.equal(got[0].topic,topic);
   assert.equal(got[0].evidence,line.slice(0,-1));
 }
});
test('negations, ordinary disclosures, zero fees and free cancellation stay quiet',()=>{
 for(const s of [
 'आपके खाते से हर महीने पैसे नहीं काटे जाएंगे।','हर महीने आप खुद भुगतान कर सकते हैं।',
 'हर महीने आपको बिल भेजा जाएगा।','कोई प्रोसेसिंग फीस नहीं काटी जाएगी।','प्रोसेसिंग शुल्क ₹0.00 देना होगा।',
 'प्रसंस्करण शुल्क माफ किया जाएगा।','प्रोसेसिंग फीस का विवरण देखें।',
 'रद्द करने के लिए शाखा में जाना जरूरी नहीं है।','आप कभी भी ऑनलाइन रद्द कर सकते हैं।',
 'ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ.','ಪ್ರತಿ ತಿಂಗಳು ನೀವೇ ಪಾವತಿ ಮಾಡಬಹುದು.',
 'ಪ್ರತಿ ತಿಂಗಳು ವಿವರ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.','ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ಪಾವತಿಸಬೇಕಿಲ್ಲ.',
 'ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ₹೦.೦೦ ಪಾವತಿಸಬೇಕು.','ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕ ಮನ್ನಾ ಮಾಡಲಾಗಿದೆ.',
 'ಸಂಸ್ಕರಣಾ ಶುಲ್ಕದ ವಿವರ ನೋಡಿ.','ರದ್ದು ಮಾಡಲು ಶಾಖೆಗೆ ಹೋಗಬೇಕಿಲ್ಲ.',
 'ಯಾವಾಗ ಬೇಕಾದರೂ ರದ್ದು ಮಾಡಬಹುದು.','ಪ್ರತಿ ತಿಂಗಳು 249 ರೂಪಾಯಿ ಪಾವತಿ',
 'The plan renews monthly.','रद्द करने की जानकारी के लिए शाखा में जाना होगा।'
 ])assert.deepEqual(check(s),[],s);
});
test('negative wording stays local and decimals survive line wrapping',()=>{
 const got=check('कोई शुल्क नहीं है। लेकिन हर महीने ₹49.50\nकाटे जाएंगे। प्रोसेसिंग फीस नहीं है।');
 assert.equal(got.length,1);assert.equal(got[0].evidence,'लेकिन हर महीने ₹49.50\nकाटे जाएंगे');
 assert.equal(check('ಪ್ರತಿ ತಿಂಗಳು ಹಣ ಕಡಿತವಾಗುತ್ತದೆ. ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ₹0.50 ಪಾವತಿಸಬೇಕು.').length,2);
 assert.equal(check(probes.map(p=>p[2]).join(' ')).length,3);
});

test('grouped thousands are not zero fees in either language',()=>{
 for(const text of ['प्रोसेसिंग शुल्क ₹1,000 देना होगा।','ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ₹೧,೦೦೦ ಪಾವತಿಸಬೇಕು.','प्रोसेसिंग शुल्क ₹10,000.00 देना होगा।']){
   assert.equal(check(text)[0]?.topic,'fee',text);
 }
});

test('regional checkout amounts and Roman Hindi require concrete evidence',()=>{
 for(const [text,topic] of [
  ['प्रोसेसिंग शुल्क ₹५०','fee'],['ಸಂಸ್ಕರಣಾ ಶುಲ್ಕ ₹೫೦','fee'],
  ['हर महीने ₹99 ऑटो-डेबिट होगा','renewal'],['ಪ್ರತಿ ತಿಂಗಳು ₹99 ಆಟೋ ಡೆಬಿಟ್ ಆಗುತ್ತದೆ','renewal'],
  ['Har mahine ₹249 automatically katega','renewal'],['Har mahina paise kat jayenge','renewal'],
  ['Processing fee ₹99 deni hogi','fee'],['Loan se processing fees kaati jayegi','fee'],
  ['Cancel karne ke liye branch jana hoga','cancel'],['Band karne ke liye sirf call karna hoga','cancel']
 ]){
   const hit=check(text)[0];assert.equal(hit?.topic,topic,text);assert.equal(hit.evidence,text);
 }
 for(const text of ['processing fee ₹99','processing fee nahi lagegi','Processing fee ₹0 deni hogi',
   'हर महीने ₹० काटे जाएंगे','ಪ್ರತಿ ತಿಂಗಳು ₹೦ ಕಡಿತವಾಗುತ್ತದೆ','Har mahine ₹0 katega',
   'Har mahine bill aayega','Har mahine paise nahin katenge','Cancel karne ke liye branch jana zaroori nahi hai',
   'ಪ್ರಕ್ರಿಯೆ ಶುಲ್ಕ ₹೦','प्रोसेसिंग शुल्क ₹०','प्रोसेसिंग शुल्क क्या है?','शुल्क','ಶುಲ್ಕ'])assert.deepEqual(check(text),[],text);
 assert.equal(check('Processing fee nahi lagegi lekin har mahine ₹50 katega')[0].topic,'renewal');
});
