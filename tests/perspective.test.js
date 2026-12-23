const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
function geometry(){
 const w={};
 vm.runInNewContext(fs.readFileSync('web/ocr.js','utf8').replace('return {read,inspect,straighten};','return {documentsIn,projection,rectify};'),{window:w});
 return w.TrustLensOCR;
}
function scene(count){
 const width=320,height=240,data=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const page=y>20&&y<220&&(x>35-y*.1&&x<126+y*.08||count===2&&x>176+y*.08&&x<280+y*.1);
  const ink=y%19===0&&x%100>40;
  data.set(page&&!ink?[208,211,212,255]:[110,80,45,255],(y*width+x)*4);
 }
 return {width,height,data};
}
test('automatic paper boundaries separate angled receipts and reject uniform backgrounds',()=>{
 const {documentsIn}=geometry();
 const im=scene(2),pages=documentsIn(im);
 assert.equal(pages.length,2);
 assert.ok(pages[0][0][0]<40&&pages[0][2][0]<150&&pages[1][0][0]>170);
 assert.equal(documentsIn(scene(1)).length,1);
 im.data.fill(255);assert.equal(documentsIn(im).length,0);
 im.data.fill(0);assert.equal(documentsIn(im).length,0);
});
test('rectification maps all four corners and preserves the original pixels',()=>{
 const {projection,rectify}=geometry(),src=scene(1),saved=src.data.slice();
 const quad=[[33,21],[127,21],[143,219],[13,219]],map=projection(quad);
 for(const [i,[x,y]] of [[0,0],[1,0],[1,1],[0,1]].entries()){
  const [a,b]=map(x,y);
  assert.ok(Math.hypot(a-quad[i][0],b-quad[i][1])<.001);
 }
 const out={width:100,height:190,data:new Uint8ClampedArray(100*190*4)};
 rectify(src,out,quad);assert.deepEqual(src.data,saved);
 assert.ok(out.data.filter((v,i)=>i%4===0&&v>170).length>16000);
});
