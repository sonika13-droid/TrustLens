const fs=require('node:fs'),path=require('node:path');
module.exports=function chapter(file){
 const absolute=path.resolve(__dirname,'..',file);
 if(fs.existsSync(absolute))return fs.readFileSync(absolute,'utf8');
 const book=fs.readFileSync(path.join(path.dirname(absolute),'README.md'),'utf8');
 const key='chapter-'+path.basename(file,'.md').toLowerCase();
 const start='<a id="'+key+'"></a>';
 if(!book.includes(start))throw Error('Missing chapter '+file);
 return book.split(start)[1].split('<a id="chapter-')[0];
};
