import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const read=n=>fs.readFileSync(path.join('src',n),'utf-8').trim();
const lines=n=>read(n).split(/\r?\n/).map(i=>i.trim()).filter(Boolean);
const docs={},nodes={},cats={},marks={};
for(const l of [...lines('references.txt'),...lines('extra-references.txt')]){
  let [id,title,url]=l.split('|');
  if(docs[id])throw Error('duplicate source '+id);
  if(!url.startsWith('https://'))url='https://learn.microsoft.com/en-us/'+url;
  if(!/^https:\/\/(learn|support)\.microsoft\.com\//.test(url))throw Error(url);
  docs[id]={title,url};
}
for(const name of fs.readdirSync('src/marks').filter(n=>n.endsWith('.svg'))){
  const b=fs.readFileSync('src/marks/'+name);
  if(!b.toString().includes('<svg')||/<script|<foreignObject|onload=|(?:href|src)=["']https?:/i.test(b.toString()))throw Error('invalid mark '+name);
  marks[name.slice(0,-4)]='data:image/svg+xml;base64,'+b.toString('base64');
}
for(let file of ['identity','cloud','office','control','expansion']){
 let current;
 for(const l of lines(file+'.txt')){
  let f=l.split('|').map(x=>x.trim());
  if(l.startsWith('#')){
    let [id,name,root,icon,desc]=f;id=id.slice(1);
    if(file==='expansion'){
      if(!Object.hasOwn(cats,id))throw Error('unknown category '+id);
      current=cats[id];continue;
    }
    current=cats[id]={id,name,root,icon,desc,ids:[]};continue;
  }
  const branch=file==='expansion'?f.shift():null;
  let [id,name,sub,summary,access,example,refs,rel,icon]=f;
  if(file==='expansion'&&(!branch||!nodes[branch]))throw Error('unknown branch '+branch+' for '+id);
  if(f.length!==9||nodes[id]||!f.every(Boolean))throw Error('malformed '+id+' '+f.length);
  nodes[id]={id,name,sub,summary,access,example,refs:refs.split(' '),rel:rel.split(' '),icon,cat:current.id};
  if(branch){
    nodes[id].branch=branch;
    nodes[id].rel=[...new Set([branch,...nodes[id].rel])];
  }
  current.ids.push(id);
 }
}
const errors=[];
for(const n of Object.values(nodes)){
 for(const i of n.rel)if(!nodes[i]||i===n.id)errors.push(n.id+' node '+i);
 for(const i of n.refs)if(!docs[i])errors.push(n.id+' doc '+i);
}
for(const c of Object.values(cats))if(!nodes[c.root])errors.push(c.id);
if(errors.length)throw Error(errors.join(', '));
console.log(Object.keys(nodes).length+' concepts, '+Object.keys(cats).length+' sections, '+Object.keys(docs).length+' references, '+Object.values(nodes).reduce((a,n)=>a+n.rel.length,0)+' links');
if(process.argv.includes('--check'))process.exit(0);
const js=['icons','ui','map','layers','network','guide','lab','start'].map(n=>read(n+'.js')).join('\n\n');
const css=read('style.css')+'\n'+read('views.css')+'\n'+read('mobile.css')+'\n'+read('layers.css');
const template=read('template.html');
// Evaluate the same hierarchy and layout code in the builder as on the page.
const solve=new vm.Script('(function(nodes,exists,total,homeIds){\n'+read('layers.js')+'\n'+read('network.js')+'\n'+read('layouts.js')+'\n})').runInThisContext();
const fits=solve(nodes,Object.hasOwn,Object.keys(nodes).length,[]);
function writePage(dest){
 let data=JSON.stringify({nodes,docs,cats,marks}).replace(/</g,'\\u003c');
 let code=`(function(){\n'use strict';\nconst {nodes,docs,cats,marks}=${data};\nconst fittedMaps=${JSON.stringify(fits)};\n${js}\n})();`;
 new vm.Script(code);
 if(/<\/script/i.test(code))throw Error('unexpected end tag');
 const hash=createHash('sha256').update(code).digest('base64');
 let html=template.replace('@@HASH@@',hash).replace('/*@STYLE*/',()=>css).replace('/*@CODE*/',()=>code);
 fs.writeFileSync(dest,html);
 console.log(path.basename(dest),Buffer.byteLength(html),'bytes');
}

fs.mkdirSync('docs',{recursive:true});
writePage('docs/index.html');
