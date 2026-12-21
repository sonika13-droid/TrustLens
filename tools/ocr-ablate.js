// Paired probes only where the relevant path can fire. Keep frozen data inaccessible.
const {run}=require('./ocr-eval');
const matrix={
 mono:'mixed,dark-mixed',
 original:'low,dark-mixed,line,small,sparse',
 native:'low,dark-mixed,small',
 grey:'low',
 block:'sparse,line',
 nocrop:'bill,hindi,small,low',
 untiled:'scroll'
};
(async()=>{
 for(const [name,subset] of Object.entries(matrix)){
   await run('development',process.argv[2]||'current','documents/research/ocr/without-'+name+'.json',name,subset);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
