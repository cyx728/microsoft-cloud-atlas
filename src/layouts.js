// Run at build time, without browser APIs. Keep pan, zoom and layer changes responsive
// by solving the physical placement for each supported aspect ratio in advance.
function placementCost({pts,stems,unitX,unitY},ratio){
 const side=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
 let rx=0,ry=0,routes=0,cross=0;
 for(let i=0;i<pts.length;i++){
  const p=pts[i];
  rx=Math.max(rx,Math.abs(p.x)+p.u);ry=Math.max(ry,Math.abs(p.y)+p.v);
  for(let j=i+1;j<pts.length;j++){
   const q=pts[j];
   if(Math.abs(q.x-p.x)<p.u+q.u+.115&&Math.abs(q.y-p.y)<p.v+q.v+.12)return Infinity;
  }
 }
 for(let i=0;i<stems.length;i++){
   const [a,b]=stems[i];
   for(const c of pts){
     if(c===a||c===b)continue;
     if(Math.abs(c.x-(a.x+b.x)/2)>c.u+Math.abs(b.x-a.x)/2||
        Math.abs(c.y-(a.y+b.y)/2)>c.v+Math.abs(b.y-a.y)/2)continue;
     if(Math.abs(side(a,b,c))<Math.abs(b.x-a.x)*c.v+Math.abs(b.y-a.y)*c.u)routes++;
   }
   for(let j=i+1;j<stems.length;j++){
     const [c,d]=stems[j];
     if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)cross+=b.root===d.root?1:2;
   }
 }
 return Math.max(rx*unitX,ry*unitY*ratio)*(1+.19*cross/pts.length+.065*routes/pts.length);
}
const fits={};
for(depth=2;depth<=maxLevel;depth++){
 for(const aspect of screenShapes){
   let best=Infinity;
   for(let variant=0;variant<3;variant++){
     const model=settleNetwork(seedNetwork(aspect,variant)),cost=placementCost(model,aspect);
     if(cost>=best)continue;
     best=cost;
     fits[depth+'/'+aspect]=model.pts.flatMap(p=>[Math.round(p.x*model.unitX),Math.round(p.y*model.unitY)]);
   }
   if(!Number.isFinite(best))throw Error('Overlapping labels at depth '+depth+' aspect '+aspect);
 }
}
return fits;
