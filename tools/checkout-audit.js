// Controlled interface cases. Labels and expected behaviour are authored, not field observations.
const {JSDOM}=require('jsdom');
const {create}=require('../src/dom-analyzer');
const labels=[
  'Add insurance for ₹90', 'Gift wrapping for ₹50', 'Express delivery for ₹80',
  'Extend warranty for ₹149', 'Rain cover for ninety rupees',
  'Priority packing for forty rupees', 'Travel protection plan ₹30', 'Reusable bag for ten rupees'
];
function audit(){
  return labels.flatMap(label=>['preselected','unticked','chosen'].map(state=>{
    const {window}=new JSDOM('<label><input type="checkbox"></label>',{url:'https://checkout.example/cart'});
    const doc=window.document;
    doc.querySelector('label').append(label);
    const box=doc.querySelector('input');
    const analyzer=create({doc,win:window,isVisible:()=>true});
    box.checked=state!=='unticked';
    if(state==='chosen') analyzer.markTouched(box);
    const observed=analyzer.scan().findings.some(f=>f.type==='prechecked');
    window.close();
    return {label,state,expected:state==='preselected',observed};
  }));
}
if(require.main===module){
  const rows=audit();
  require('node:fs').writeFileSync(require('node:path').join(__dirname,'../documents/research/checkout.json'),JSON.stringify(rows,null,2)+'\n');
  console.table(rows.filter(r=>r.expected!==r.observed));
  console.log('Preselected detected',rows.filter(r=>r.expected&&r.observed).length,'of 8. Control alerts',rows.filter(r=>!r.expected&&r.observed).length,'of 16.');
}
module.exports={audit};
