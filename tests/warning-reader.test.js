const test=require('node:test'), assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
test('warning reader uses only matching local voices, stops and reports missing language',()=>{
  const w=new JSDOM('',{runScripts:'outside-only'}).window;
  const spoken=[];
  let stops=0;
  w.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
  w.speechSynthesis={getVoices:()=>[{lang:'hi-IN',localService:false},{lang:'hi-IN',localService:true},{lang:'en-US',localService:true}],
    speak:u=>spoken.push(u),cancel:()=>stops++};
  w.eval(require('fs').readFileSync(require.resolve('../src/warning-reader.js'),'utf8'));
  const hi=w.TrustLensReader.control('hi',['सावधान','जाँचें']);
  const button=hi.querySelector('button');
  button.click();
  assert.equal(spoken[0].voice.localService,true);
  assert.equal(spoken[0].lang,'hi-IN');
  assert.equal(spoken[0].text,'सावधान');
  spoken[0].onend();
  assert.equal(spoken[1].text,'जाँचें');
  button.click();
  assert.equal(stops,1);
  w.TrustLensReader.control('en',['Warning']).querySelector('button').click();
  assert.equal(spoken[2].lang,'en-US');
  spoken[2].onend();
  w.speechSynthesis.getVoices=()=>[{lang:'hi-IN',localService:false}];
  button.click();
  assert.equal(spoken.length,3);
  assert.match(hi.querySelector('[role=status]').textContent,/हिन्दी/);
});
test('spoken words follow UTF-16 boundaries and stale callbacks cannot restore highlights',()=>{
  const w=new JSDOM('',{runScripts:'outside-only'}).window;
  let utterance;
  w.SpeechSynthesisUtterance=class {};
  w.speechSynthesis={getVoices:()=>['en','hi'].map(lang=>({lang,localService:true})),speak:u=>utterance=u,cancel(){}};
  w.eval(require('fs').readFileSync(require.resolve('../src/warning-reader.js'),'utf8'));
  for(const [lang,text,word] of [['hi','पहले जाँचें फिर','जाँचें'],['en','Review these charges','these']]){
    const control=w.TrustLensReader.control(lang,[text]);
    const button=control.querySelector('button');
    button.click();
    utterance.onstart();
    utterance.onboundary({name:'word',charIndex:text.indexOf(word)+1});
    assert.equal(control.querySelector('mark').textContent,word);
    button.click();
    utterance.onboundary({name:'word',charIndex:0});
    assert.equal(control.querySelector('mark'),null);
  }
});
test('pause freezes the word, resume and rate changes restart only the current word',()=>{
 const w=new JSDOM('',{runScripts:'outside-only'}).window;
 const spoken=[];
 w.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
 w.speechSynthesis={getVoices:()=>['en','hi'].map(lang=>({lang,localService:true})),speak:u=>spoken.push(u),cancel(){}};
 w.eval(require('fs').readFileSync(require.resolve('../src/warning-reader.js'),'utf8'));
 for(const [lang,line] of [['hi','पहले जाँचें'],['en','Check first']]){
  const view=w.TrustLensReader.control(lang,[line]);
  const [play,pause]=view.querySelectorAll('button'),speed=view.querySelector('select');
  play.click();
  const old=spoken.at(-1);
  old.onboundary({name:'word',charIndex:line.indexOf(' ')+1});
  pause.click();
  old.onend();
  speed.value='1.5';speed.dispatchEvent(new w.Event('change'));
  assert.equal(spoken.at(-1),old);
  pause.click();
  assert.equal(spoken.at(-1).text,line.split(' ')[1]);
  assert.equal(spoken.at(-1).rate,1.5*old.rate);
  speed.value='0.75';speed.dispatchEvent(new w.Event('change'));
  assert.equal(spoken.at(-1).rate,0.75*old.rate);
  play.click();
  assert.equal(pause.hidden,true);
 }
});
test('offline voice picker changes English speakers and Hindi delivery during playback',()=>{
 const w=new JSDOM('',{runScripts:'outside-only'}).window;
 let last;
 w.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
 w.speechSynthesis={getVoices:()=>['Albert','Rishi','Samantha','Lekha','Online'].map(name=>({lang:name==='Lekha'?'hi-IN':'en-US',name,localService:name!=='Online'})),speak:u=>last=u,cancel(){}};
 w.eval(require('fs').readFileSync(require.resolve('../src/warning-reader.js'),'utf8'));
 for(const lang of ['en','hi']){
  const view=w.TrustLensReader.control(lang,[lang==='hi'?'ऑटो-डेबिट / शुल्क. SMS जाँचें।.':'Auto-debit / recurring charges.']);
  view.querySelector('button').click();
  assert.equal(last.voice.name,lang==='hi'?'Lekha':'Samantha');
  assert.ok(!last.text.includes('/'));
  const picker=view.querySelector('select[data-voice]');
  assert.equal(picker.labels[0]?.firstChild.textContent,lang==='hi'?'आवाज़ चुनें':'Choose voice');
  assert.ok(!picker.textContent.includes('Online'));
  const initial=last;
  picker.selectedIndex=1;picker.dispatchEvent(new w.Event('change'));
  assert.notEqual(initial,last);
  if(lang==='hi')assert.notEqual(initial.pitch,last.pitch);
  else assert.equal(last.voice.name,'Rishi');
  w.TrustLensReader.stop();
 }
});
