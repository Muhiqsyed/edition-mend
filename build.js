const fs=require('node:fs');
const read=f=>fs.readFileSync('src/'+f,'utf8');
let out=read('index.html');
for(const [token,file] of [['CSS','style.css'],['CORE','edition.js'],['APP','app.js']]){
  const marker='/* '+token+' */';
  if(!out.includes(marker)) throw new Error('Missing '+marker);
  out=out.replace(marker,()=>read(file));
}
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',out);
