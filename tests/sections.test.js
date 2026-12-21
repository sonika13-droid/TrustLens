const test=require('node:test'), assert=require('node:assert/strict');
const src=require('fs').readFileSync(require.resolve('../src/content.js'),'utf8');
const helpers=()=>Function(src.slice(src.indexOf('function policyParts('),src.indexOf('function htmlToText('))+';return {policyParts,cookieEvidence}')();
test('combined documents split at headings, not mentions in clauses',()=>{
 const {policyParts}=helpers();
 const text='Terms\nSee our privacy policy for details.\n10. Privacy and tracking\nWe keep data.';
 const parts=policyParts('Terms & Conditions · Privacy Policy',text);
 assert.equal(parts.length,2);
 assert.match(parts[0].text,/See our privacy/);
 assert.match(parts[1].text,/We keep/);
 assert.equal(policyParts('Terms',text).length,1);
});
test('cookie evidence is scoped to cookie disclosures and does not assume consent',()=>{
 const {cookieEvidence}=helpers();
 assert.deepEqual(cookieEvidence('We share data.\nInformation for advertisers.'),[]);
 assert.deepEqual(cookieEvidence('Cookies remember your cart.\nWe may sell data.'),['Cookies remember your cart.']);
});

const read=file=>require('node:fs').readFileSync('src/'+file,'utf8');
test('Store policy extraction reads nested public descriptions only',()=>{
 const s=read('content.js');
 const extract=Function(s.slice(s.indexOf('function shopDescriptions('),s.indexOf('function htmlToText('))+';return shopDescriptions')();
 const fields={descriptionText:'Return within 30 days.',richDescription:{content:[{content:[{nodeType:'text',value:'Gift cards are non-refundable.'}]}]}};
 const entry={data:{description:[{fields:{categoryDescriptionText:[{fields}]}}]}};
 const state={reducer:{shopPage:{shopPage:{entries:[entry]}},account:'private'}};
 const json=JSON.stringify({props:{initialState:JSON.stringify(state)}});
 assert.equal(extract(json),'Return within 30 days.\nGift cards are non-refundable.');
 assert.equal(extract('{broken'),'');
});

test('extension detail view filters by source or topic without changing original findings',()=>{
 const w=new (require('jsdom').JSDOM)('').window;
 const build=Function('document',src.slice(src.indexOf('function reviewFilter('),src.indexOf('function buildPanel('))+';return reviewFilter')(w.document);
 const rows=[['one','fee'],['one','sale'],['two','sale']].map(([source,topic])=>({source,topic,el:w.document.createElement('div')}));
 const select=build(rows,'All','Sources','Topics');
 for(const [value,hidden] of [['one',[false,false,true]],['sale',[true,false,false]],['',[false,false,false]]]){
   select.value=value;select.dispatchEvent(new w.Event('change'));assert.deepEqual(rows.map(r=>r.el.hidden),hidden);
 }
 w.close();
});
