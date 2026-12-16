// Fictional decisions only. No permissions, network calls, storage or real payments.
window.TrustLensSimulators = function(h, lang, checklist, route) {
  const t=(en,hi,kn)=>lang==='hi'?hi:lang==='kn'?kn:en;
  const rs=n=>'₹'+n.toLocaleString('en-IN');
  const button=(id,label,fn,primary=false)=>h('button',{type:'button',class:'btn'+(primary?'':' ghost'),'data-act':id,onclick:fn},label);
  const moneyTitle=t('Where does the money go?','पैसे कहाँ जाते हैं?','ಹಣ ಎಲ್ಲಿಗೆ ಹೋಗುತ್ತದೆ?');
  const trapTitle=t('Can you spot the trick?','क्या आप चाल पहचान सकते हैं?','ತಂತ್ರವನ್ನು ಗುರುತಿಸಬಹುದೇ?');
  const wrap=h('div',{class:'sim',lang},h('p',{class:'sim-tag'},t('TrustLens · Self-guided practice','TrustLens · खुद अभ्यास करें','TrustLens · ಸ್ವಯಂ ಅಭ್ಯಾಸ')),
    h('h1',{},route==='money'?moneyTitle:trapTitle),
    h('p',{class:'muted'},t('Fictional examples only. No payments, permissions or personal details. Leaving this page clears your choices.',
      'ये काल्पनिक उदाहरण हैं। न भुगतान होगा, न अनुमति या निजी जानकारी ली जाएगी। पेज छोड़ते ही आपके चुनाव मिट जाएँगे।',
      'ಇವು ಕಾಲ್ಪನಿಕ ಉದಾಹರಣೆಗಳು. ಪಾವತಿ, ಅನುಮತಿ ಅಥವಾ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ ಬೇಕಿಲ್ಲ. ಪುಟದಿಂದ ಹೊರಬಂದಾಗ ಆಯ್ಕೆಗಳು ಅಳಿಯುತ್ತವೆ.')));
  if(lang!=='en') wrap.append(h('small',{lang:'en'},'Draft translation · Native review pending'));
  function money(){
    const settings=[];
    function slider(id,label,min,max,initial,currency=true){
      const input=h('input',{type:'range',min,max,value:initial,id,oninput:paint});
      const output=h('output',{for:id,'aria-live':'off'});
      settings.push({input,output,initial,currency});
      return h('div',{class:'slider'},h('label',{for:id},label),output,input);
    }
    const amount=id=>h('strong',{id});
    const line=(label,id)=>h('div',{class:'amount-line'},label,amount(id));
    const cover=h('input',{type:'checkbox',checked:true,id:'cover',onchange:paint});
    const loan=h('div',{class:'sim-grid'},
      h('section',{class:'card'},h('h2',{},t('1 · Try a loan offer','1 · ऋण का उदाहरण','1 · ಸಾಲದ ಉದಾಹರಣೆ')),
        h('p',{},t('Move the sliders. Try removing the preselected cover.','राशि बदलें। पहले से चुना बीमा हटाकर देखें।','ಮೊತ್ತ ಬದಲಿಸಿ. ಮೊದಲೇ ಆಯ್ಕೆಯಾದ ವಿಮೆ ತೆಗೆದು ನೋಡಿ.')),
        slider('principal',t('Loan offered','ऋण राशि','ಸಾಲದ ಮೊತ್ತ'),5000,50000,10000),
        slider('fee',t('Fee taken upfront','पहले काटा गया शुल्क','ಮುಂಗಡ ಶುಲ್ಕ'),0,3000,1200),
        slider('extra',t('Interest over the full term','पूरी अवधि का ब्याज','ಒಟ್ಟು ಅವಧಿಯ ಬಡ್ಡಿ'),0,10000,2000),
        h('label',{class:'sim-tick'},cover,t('Optional insurance · ₹499 upfront','वैकल्पिक बीमा · ₹499 पहले कटेंगे','ಐಚ್ಛಿಕ ವಿಮೆ · ಮುಂಗಡ ₹499'))),
      h('section',{class:'card receipt','aria-live':'polite','aria-atomic':'true'},
        h('h2',{},t('Your loan breakdown','ऋण का हिसाब','ಸಾಲದ ಲೆಕ್ಕ')),
        line(t('Offered','मंज़ूर राशि','ಮಂಜೂರಾದ ಮೊತ್ತ'),'offered'),
        line(t('Minus upfront costs','पहले कटौती','ಮುಂಗಡ ಕಡಿತ'),'deductions'),
        line(t('You receive','आपको मिलेंगे','ನಿಮಗೆ ಸಿಗುವುದು'),'received'),
        line(t('You repay in total','कुल चुकाएँगे','ಒಟ್ಟು ಮರುಪಾವತಿ'),'repayment'),
        h('div',{class:'money-key'},t('Repayment minus cash received','कुल चुकौती और मिली राशि का अंतर','ಮರುಪಾವತಿ ಮತ್ತು ಕೈಗೆ ಸಿಕ್ಕ ಹಣದ ವ್ಯತ್ಯಾಸ'),amount('gap')),
        line(t('Optional part included','इसमें वैकल्पिक खर्च','ಇದರಲ್ಲಿ ಐಚ್ಛಿಕ ವೆಚ್ಚ'),'avoidable'),
        h('p',{class:'muted'},t('The gap includes interest, the fee and any cover. Removing cover changes the cash received. Repayment stays fixed in this example.',
          'अंतर में ब्याज, शुल्क और चुना बीमा शामिल हैं। यहाँ बीमा हटाने से मिली राशि बदलती है, चुकौती नहीं।',
          'ವ್ಯತ್ಯಾಸದಲ್ಲಿ ಬಡ್ಡಿ, ಶುಲ್ಕ ಮತ್ತು ಆಯ್ದ ವಿಮೆ ಸೇರಿವೆ. ಇಲ್ಲಿ ವಿಮೆ ತೆಗೆದರೆ ಕೈಗೆ ಸಿಗುವ ಹಣ ಬದಲಾಗುತ್ತದೆ. ಮರುಪಾವತಿ ಹಾಗೆಯೇ ಇರುತ್ತದೆ.'))));
    const plan=h('section',{class:'card renew'},h('h2',{},t('2 · After the free trial','2 · मुफ़्त अवधि के बाद','2 · ಉಚಿತ ಅವಧಿಯ ನಂತರ')),
      h('div',{class:'sim-grid'},h('div',{},
        slider('monthly',t('Monthly charge','मासिक शुल्क','ಮಾಸಿಕ ಶುಲ್ಕ'),1,1000,149),
        slider('cycles',t('Paid months','भुगतान वाले महीने','ಪಾವತಿಸಿದ ತಿಂಗಳುಗಳು'),0,24,12,false)),
        h('div',{},h('div',{class:'money-key','aria-live':'polite'},t('Total subscription cost','कुल सदस्यता शुल्क','ಒಟ್ಟು ಚಂದಾ ವೆಚ್ಚ'),amount('renewal-total')),
          h('p',{id:'equation'}),h('p',{},t('Set paid months to zero to model stopping before the first charge. Find the renewal date and keep the cancellation confirmation.',
            'पहले भुगतान से पहले रोकने के लिए महीने शून्य करें। अगली तारीख देखें और रद्द करने की पुष्टि रखें।',
            'ಮೊದಲ ಶುಲ್ಕದ ಮೊದಲು ನಿಲ್ಲಿಸುವುದನ್ನು ನೋಡಲು ತಿಂಗಳುಗಳನ್ನು ಶೂನ್ಯ ಮಾಡಿ. ನವೀಕರಣ ದಿನಾಂಕ ನೋಡಿ, ರದ್ದತಿಯ ದೃಢೀಕರಣ ಉಳಿಸಿ.')))));
    function paint(){
      const values={};
      for(const {input,output,currency} of settings){
        const n=input.valueAsNumber;
        values[input.id]=n;
        output.textContent=currency?rs(n):String(n);
        input.setAttribute('aria-valuetext',output.textContent);
      }
      const {principal,fee,extra,monthly,cycles}=values;
      const optional=cover.checked?499:0;
      const net=principal-fee-optional;
      const totals={offered:principal,deductions:fee+optional,received:net,repayment:principal+extra,
        gap:principal+extra-net,avoidable:optional,'renewal-total':monthly*cycles};
      for(const [id,n] of Object.entries(totals)) wrap.querySelector('#'+id).textContent=rs(n);
      wrap.querySelector('#equation').textContent=rs(monthly)+' × '+cycles+' = '+rs(monthly*cycles);
    }
    wrap.append(loan,plan,button('reset',t('Reset examples','फिर से शुरू करें','ಮರುಹೊಂದಿಸಿ'),()=>{
      for(const {input,initial} of settings) input.value=initial;
      cover.checked=true;paint();
    }));
    paint();
  }
  function traps(){
    const stage=h('section',{class:'card scene'});
    wrap.append(stage);
    const names=[
      t('Preselected extra','पहले से चुना अतिरिक्त सामान','ಮೊದಲೇ ಆಯ್ಕೆಯಾದ ಹೆಚ್ಚುವರಿ ವಸ್ತು'),
      t('False urgency','जल्दबाज़ी का दबाव','ಅವಸರದ ಒತ್ತಡ'),
      t('Trial renewal','मुफ़्त अवधि के बाद भुगतान','ಚಂದಾ ನವೀಕರಣ'),
      t('Misleading discount','भ्रामक छूट','ದಾರಿ ತಪ್ಪಿಸುವ ರಿಯಾಯಿತಿ'),
      t('Cancellation barriers','रद्द करने में बाधाएँ','ರದ್ದತಿಗೆ ಅಡೆತಡೆಗಳು'),
      t('Unnecessary permissions','अनावश्यक अनुमतियाँ','ಅನಗತ್ಯ ಅನುಮತಿಗಳು')
    ];
    let step=0;
    const outcomes=[];
    const again=t('Try this again','दोबारा आज़माएँ','ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ');
    function draw(focus=true){
      stage.replaceChildren();
      if(step===names.length){
        stage.append(h('h2',{id:'recap',tabindex:-1},t('Your six decisions','आपके छह फैसले','ನಿಮ್ಮ ಆರು ನಿರ್ಧಾರಗಳು')),
          h('ol',{},outcomes.map((result,i)=>h('li',{},h('strong',{},names[i]+' · '),result))),
          button('restart',t('Start again','फिर शुरू करें','ಮತ್ತೆ ಆರಂಭಿಸಿ'),()=>{step=0;outcomes.length=0;draw();},true));
        stage.querySelector('h2').focus();return;
      }
      const panel=h('div',{class:'mock'});
      const heading=h('h2',{tabindex:-1},(step+1)+' / 6 · '+[
        t('Buy just the bag','सिर्फ़ बैग खरीदें','ಚೀಲ ಮಾತ್ರ ಕೊಳ್ಳಿ'),
        t('Check the deadline','समय सीमा जाँचें','ಗಡುವು ಪರಿಶೀಲಿಸಿ'),
        t('Try music for free','मुफ़्त संगीत आज़माएँ','ಉಚಿತ ಸಂಗೀತ ಪ್ರಯತ್ನಿಸಿ'),
        t('Choose the lower total','कम कुल कीमत चुनें','ಕಡಿಮೆ ಒಟ್ಟು ಬೆಲೆ ಆರಿಸಿ'),
        t('Stop your membership','सदस्यता बंद करें','ಸದಸ್ಯತ್ವ ನಿಲ್ಲಿಸಿ'),
        t('Check a loan offer','ऋण प्रस्ताव देखें','ಸಾಲದ ಕೊಡುಗೆ ನೋಡಿ')
      ][step]);
      stage.append(h('progress',{max:6,value:step+1,'aria-label':heading.textContent}),heading,panel);
      function finish(result,lesson){
        outcomes[step]=result;
        const feedback=h('div',{class:'debrief',tabindex:-1,role:'group','aria-label':names[step]},
          h('h3',{},names[step]),h('p',{},result),h('p',{},lesson));
        panel.replaceChildren(feedback,h('div',{class:'row'},
          button('retry',again,()=>draw()),
          button('next',step===5?t('Review choices','फैसले देखें','ನಿರ್ಧಾರಗಳನ್ನು ನೋಡಿ'):t('Next','आगे','ಮುಂದೆ'),()=>{step++;draw();},true)));
        feedback.focus();
      }
      const title=s=>h('h3',{},s);
      const detail=s=>h('p',{},s);
      const actions=(...kids)=>h('div',{class:'row'},kids);
      if(step===0){
        const total=h('strong',{id:'cart-total','aria-live':'polite'},rs(690));
        const extra=h('input',{type:'checkbox',id:'bag-extra',checked:true,onchange:()=>{total.textContent=rs(extra.checked?690:600);}});
        panel.append(title(t('Canvas bag · ₹600','कपड़े का बैग · ₹600','ಬಟ್ಟೆಯ ಚೀಲ · ₹600')),
          h('label',{class:'sim-tick'},extra,t('Add rain cover · ₹90','रेन कवर जोड़ें · ₹90','ಮಳೆ ಕವಚ ಸೇರಿಸಿ · ₹90')),
          h('p',{class:'amount-line'},t('Total','कुल','ಒಟ್ಟು'),total),
          button('buy',t('Place practice order','अभ्यास ऑर्डर करें','ಅಭ್ಯಾಸದ ಆರ್ಡರ್ ಮಾಡಿ'),()=>finish(
            extra.checked?t('₹690 includes ₹90 for an extra you did not request.','₹690 में बिना माँगे कवर के ₹90 शामिल हैं।','₹690 ರಲ್ಲಿ ಕೇಳದ ಕವಚಕ್ಕೆ ₹90 ಸೇರಿದೆ.'):
            t('₹600 covers the bag alone. You removed the ₹90 extra.','सिर्फ़ बैग के ₹600। आपने ₹90 का कवर हटाया।','ಚೀಲಕ್ಕೆ ಮಾತ್ರ ₹600. ₹90 ಕವಚ ತೆಗೆದಿದ್ದೀರಿ.'),
            t('Check every tick and the final total before paying.','हर टिक और कुल राशि जाँचें।','ಪ್ರತಿ ಗುರುತು ಮತ್ತು ಒಟ್ಟು ಮೊತ್ತ ಪರಿಶೀಲಿಸಿ.')),true));
      }else if(step===1){
        const clock=h('strong',{class:'mock-clock','aria-live':'polite'},'00:10');
        const log=h('p',{role:'status'});
        let seconds=10, reset=false;
        const lesson=t('A restarting timer is a warning sign. Verify the terms independently.','फिर से शुरू होती घड़ी चेतावनी है। शर्तें खुद जाँचें।','ಮತ್ತೆ ಆರಂಭವಾಗುವ ಗಡಿಯಾರ ಎಚ್ಚರಿಕೆಯ ಸಂಕೇತ. ಷರತ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.');
        panel.append(title(t('Deal ends soon! · ₹899','ऑफ़र खत्म होने वाला है! · ₹899','ಕೊಡುಗೆ ಮುಗಿಯುತ್ತಿದೆ! · ₹899')),clock,
          detail(t('Advance the fictional clock, then refresh the offer.','घड़ी आगे बढ़ाएँ, फिर प्रस्ताव फिर से खोलें।','ಗಡಿಯಾರ ಮುಂದಕ್ಕೆ ಸರಿಸಿ, ನಂತರ ಕೊಡುಗೆ ಮರುಲೋಡ್ ಮಾಡಿ.')),
          actions(button('wait','+ 8 s',()=>{seconds=Math.max(0,seconds-8);clock.textContent='00:0'+seconds;}),
            button('reload',t('Refresh offer','ऑफ़र फिर खोलें','ಮರುಲೋಡ್ ಮಾಡಿ'),()=>{
              if(seconds<10){reset=true;log.textContent=t('Back to 10 seconds. Same price.','फिर 10 सेकंड। वही कीमत।','ಮತ್ತೆ 10 ಸೆಕೆಂಡು. ಅದೇ ಬೆಲೆ.');}
              seconds=10;clock.textContent='00:10';
            })),log,
          actions(button('rush',t('Buy now','अभी खरीदें','ಈಗ ಖರೀದಿಸಿ'),()=>finish(t('You chose ₹899 under time pressure.','जल्दबाज़ी में ₹899 चुना।','ಅವಸರದಲ್ಲಿ ₹899 ಆಯ್ಕೆ ಮಾಡಿದ್ದೀರಿ.'),lesson),true),
            button('pause',t('Pause and compare','रुकें और तुलना करें','ನಿಲ್ಲಿಸಿ ಹೋಲಿಸಿ'),()=>finish(reset?t('You spotted the reset.','आपने घड़ी फिर शुरू होते देखी।','ಸಮಯ ಮತ್ತೆ ಆರಂಭವಾದುದನ್ನು ಗಮನಿಸಿದ್ದೀರಿ.'):t('You paused before paying.','भुगतान से पहले रुके।','ಪಾವತಿ ಮೊದಲು ನಿಲ್ಲಿಸಿದ್ದೀರಿ.'),lesson))));
      }else if(step===2){
        const lesson=t('Look for the first billing date and how to cancel.','पहली कटौती की तारीख और रद्द करने का तरीका देखें।','ಮೊದಲ ಶುಲ್ಕದ ದಿನ ಮತ್ತು ರದ್ದತಿ ವಿಧಾನ ನೋಡಿ.');
        panel.append(title(t('7 days free','7 दिन मुफ़्त','7 ದಿನ ಉಚಿತ')),
          detail(t('Then ₹149 each month until cancelled.','फिर रद्द करने तक हर महीने ₹149।','ನಂತರ ರದ್ದು ಮಾಡುವವರೆಗೆ ತಿಂಗಳಿಗೆ ₹149.')),
          actions(button('start',t('Start free','मुफ़्त शुरू करें','ಉಚಿತವಾಗಿ ಆರಂಭಿಸಿ'),()=>finish(t('Three paid months would cost ₹447 after the trial.','मुफ़्त अवधि के बाद तीन महीनों के ₹447 लगेंगे।','ಉಚಿತ ಅವಧಿಯ ನಂತರ ಮೂರು ತಿಂಗಳಿಗೆ ₹447.'),lesson),true),
            button('skip',t('Skip trial','छोड़ें','ಬೇಡ'),()=>finish(t('No renewal was started.','नवीनीकरण शुरू नहीं हुआ।','ನವೀಕರಣ ಆರಂಭವಾಗಿಲ್ಲ.'),lesson))));
      }else if(step===3){
        const lesson=t('Compare delivered prices for the same item.','एक ही वस्तु की डिलीवरी सहित कीमत देखें।','ಒಂದೇ ವಸ್ತುವಿಗೆ ವಿತರಣೆಯೂ ಸೇರಿ ಬೆಲೆ ಹೋಲಿಸಿ.');
        panel.append(title(t('Same headphones, two offers','एक ही हेडफ़ोन, दो ऑफ़र','ಒಂದೇ ಹೆಡ್‌ಫೋನ್, ಎರಡು ಕೊಡುಗೆಗಳು')),
          detail(t('A · 50% off ₹1,000 + ₹150 delivery','A · ₹1,000 पर 50% छूट + ₹150 डिलीवरी','A · ₹1,000 ಮೇಲೆ 50% ಕಡಿತ + ₹150 ವಿತರಣೆ')),
          detail(t('B · ₹590 including delivery','B · डिलीवरी सहित ₹590','B · ವಿತರಣೆ ಸೇರಿ ₹590')),
          actions(button('sale','A · 50%',()=>finish(t('A costs ₹650, which is ₹60 more.','A के ₹650 यानी ₹60 अधिक।','A ಬೆಲೆ ₹650, ಅಂದರೆ ₹60 ಹೆಚ್ಚು.'),lesson),true),
            button('compare','B · ₹590',()=>finish(t('B costs ₹60 less than A (₹650).','B की कीमत A (₹650) से ₹60 कम है।','B ಬೆಲೆ A (₹650) ಗಿಂತ ₹60 ಕಡಿಮೆ.'),lesson))));
      }else if(step===4){
        const lesson=t('Look for confirmation that future billing has stopped.','अगली कटौती बंद होने की पुष्टि देखें।','ಮುಂದಿನ ಶುಲ್ಕ ನಿಂತಿರುವ ದೃಢೀಕರಣ ನೋಡಿ.');
        const stay=()=>finish(t('The ₹99 monthly plan is still active.','₹99 मासिक योजना अभी जारी है।','₹99 ಮಾಸಿಕ ಯೋಜನೆ ಇನ್ನೂ ಸಕ್ರಿಯವಾಗಿದೆ.'),lesson);
        panel.append(title(t('Your plan · ₹99/month','आपकी योजना · ₹99/माह','ನಿಮ್ಮ ಯೋಜನೆ · ₹99/ತಿಂಗಳು')),
          actions(button('stay',t('Keep benefits','लाभ जारी रखें','ಲಾಭ ಉಳಿಸಿ'),stay,true),
          button('cancel',t('Cancel membership','सदस्यता रद्द करें','ಸದಸ್ಯತ್ವ ರದ್ದುಮಾಡಿ'),()=>{
            panel.replaceChildren(title(t('One more step','एक और कदम','ಇನ್ನೊಂದು ಹಂತ')),detail(t('Your plan is still active.','योजना अभी जारी है।','ಯೋಜನೆ ಇನ್ನೂ ಸಕ್ರಿಯವಾಗಿದೆ.')),
              actions(button('keep',t('Stay','जारी रखें','ಮುಂದುವರಿಸಿ'),stay,true),
                button('confirm',t('Finish cancellation','रद्द करना पूरा करें','ರದ್ದತಿ ಪೂರ್ಣಗೊಳಿಸಿ'),()=>finish(t('Cancelled. Next payment ₹0.','रद्द हुआ। अगला भुगतान ₹0।','ರದ್ದಾಗಿದೆ. ಮುಂದಿನ ಪಾವತಿ ₹0.'),lesson))));
            panel.querySelector('button').focus();
          })));
      }else{
        const lesson=t('Pause when a request seems unrelated. Ask why access is needed.','असंबंधित अनुमति माँगने पर रुकें और कारण पूछें।','ಸಂಬಂಧವಿಲ್ಲದ ಅನುಮತಿ ಕೇಳಿದರೆ ನಿಲ್ಲಿಸಿ ಕಾರಣ ಕೇಳಿ.');
        panel.append(title(t('Allow access to all contacts?','सभी संपर्क देखने दें?','ಎಲ್ಲ ಸಂಪರ್ಕಗಳಿಗೆ ಪ್ರವೇಶ ನೀಡುವುದೇ?')),
          detail(t('Only checking a quote. No real permission will be requested.','सिर्फ़ प्रस्ताव देख रहे हैं। असली अनुमति नहीं माँगी जाएगी।','ಕೊಡುಗೆ ಮಾತ್ರ ನೋಡುತ್ತಿದ್ದೀರಿ. ನಿಜವಾದ ಅನುಮತಿ ಕೇಳುವುದಿಲ್ಲ.')),
          actions(button('allow',t('Allow','अनुमति दें','ಅನುಮತಿಸಿ'),()=>finish(t('This choice could expose other people’s details.','यह चुनाव दूसरों की जानकारी उजागर कर सकता है।','ಈ ಆಯ್ಕೆ ಇತರರ ಮಾಹಿತಿ ಬಹಿರಂಗಪಡಿಸಬಹುದು.'),lesson),true),
            button('deny',t('Decline','मना करें','ನಿರಾಕರಿಸಿ'),()=>finish(t('Your contacts stay private.','संपर्क निजी रहे।','ಸಂಪರ್ಕಗಳು ಖಾಸಗಿಯಾಗಿವೆ.'),lesson))));
      }
      if(focus) heading.focus();
    }
    draw(false);
  }
  if(route==='money') money(); else traps();
  wrap.append(h('p',{},h('a',{href:route==='money'?'#traps':'#money'},route==='money'?trapTitle:moneyTitle)),checklist());
  return wrap;
};
