// Custodian-only workflow. Never train or update the website from these inputs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const R=require('./research');
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const required=['id','provider','url','date','region','heading','context','t','split'];
const fields=[...required,'pair','effective'];
const text=x=>typeof x==='string'&&x.trim().length>0;
function validDate(value){
  const d=new Date(value+'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(+d)&&d.toISOString().slice(0,10)===value;
}
function audit(sources){
  const ids=new Set(),pairs=new Map();
  for(const r of sources){
    if(!required.every(k=>text(r[k]))||Object.keys(r).some(k=>!fields.includes(k))||
       !['test','dev'].includes(r.split))throw Error('Invalid or incomplete source');
    const url=new URL(r.url);
    if(url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.')||
       !validDate(r.date)||Date.parse(r.date)>Date.now()||(r.effective&&!validDate(r.effective)))
      throw Error('Check public URL and dates');
    if(ids.has(r.id))throw Error('Duplicate ID');
    ids.add(r.id);
    if(r.split==='test'){
      if(!text(r.pair))throw Error('Missing pair');
      pairs.set(r.pair,(pairs.get(r.pair)||0)+1);
    }
  }
  const test=R.checkSources(sources);
  if(test.length<80)throw Error('At least 80 test passages required');
  if([...pairs.values()].some(n=>n!==2))throw Error('Each pair needs two test passages');
  return test;
}
function prepare(sources){
  const rows=audit(sources),digest=hash(sources);
  function packet(reader){
    const items=rows.map(({pair,split,...item})=>({...item,labels:null,reason:''}));
    for(let i=items.length-1;i>0;i--){
      const j=crypto.randomInt(i+1);
      [items[i],items[j]]=[items[j],items[i]];
    }
    return {reader,digest,rows:items};
  }
  return {a:packet('A'),b:packet('B'),final:packet('final')};
}
function merge(sources,a,b,final){
  const rows=audit(sources),digest=hash(sources);
  const maps=[a,b,final].map((packet,i)=>{
    if(packet.reader!==['A','B','final'][i])throw Error('Wrong reader packet');
    if(packet.digest!==digest)throw Error('Source digest mismatch');
    const map=new Map(packet.rows.map(r=>[r.id,r]));
    if(map.size!==rows.length||packet.rows.length!==rows.length)throw Error('Duplicate or missing reviews');
    return map;
  });
  const reviewed=rows.map(source=>{
    const answers=maps.map(map=>{
      const row=map.get(source.id);
      if(!row||!Array.isArray(row.labels))throw Error('Missing review');
      if(!text(row.reason))throw Error('Each review and final decision needs a reason');
      if(fields.some(k=>!['pair','split'].includes(k)&&row[k]!==source[k]))throw Error('Source changed during review');
      return row;
    });
    const [first,second,decision]=answers;
    return {...source,a:first.labels,b:second.labels,l:decision.labels,reason:decision.reason};
  });
  R.validate(reviewed);
  const pairs=new Map(),labels=new Set();
  for(const r of reviewed){
    pairs.set(r.pair,(pairs.get(r.pair)||0)+Number(r.l.length>0));
    for(const id of r.l)labels.add(id);
  }
  if([...pairs.values()].some(n=>n!==1))throw Error('Each pair needs one positive and one benign decision');
  if(!['auto_debit','high_cost','non_refundable','cancellation_obstruction'].every(id=>labels.has(id))||
     !['data_sale','data_sharing','tracking_retention','sensitive_data','contact_access','consent_override'].some(id=>labels.has(id)))
    throw Error('Missing target topic coverage');
  return reviewed;
}
module.exports={prepare,merge};
