// Clockwise order keeps collaboration and identity services close to their peers.
const orbitOrder=['tenant','azure','m365','site','onedrive','team','graph','sp','registration','ca','group','entra'];
const orbitLabels={ca:'条件访问',m365:'Microsoft 365',graph:'Microsoft Graph',team:'Microsoft Teams'};
const orbitColors={tenant:'#4262c3',entra:'#2864de',group:'#4774d3',ca:'#0a8d8e',registration:'#754bd0',sp:'#8e53be',graph:'#4963d8',azure:'#007cc4',m365:'#c35825',site:'#008274',onedrive:'#1579d6',team:'#6459c2'};
const networkCache=new Map();
function orbitBox(id,root){
 const {level,parent}=hierarchy.get(id),main=level===1,hub=id==='entra';
 const title=orbitLabels[id]||conciseNames[id]||nodes[id].name;
 const font=hub?21:main?19:level===2?17:16;
 const text=Array.from(title).reduce((s,c)=>s+(/[\u3000-\uffff]/.test(c)?1:/[W@Mm]/.test(c) ? .9 : /[ijlt .I]/.test(c) ? .31 : /[A-Z]/.test(c) ? .66 : .55),0);
 const w=hub?228:Math.max(main?134:74,Math.ceil(text*font)+(main?55:level===2?31:25));
 const h=hub?102:main?53:level===2?36:33;
 return {id,root,level,parent:parent||(hub?'':'entra'),title,font,w,h,color:orbitColors[root],hub};
}
// Use an elliptical fan with an angular budget proportional to the size of each branch.
// Positions are solved in label units, because a horizontal name occupies several times its height.
const screenShapes=[.56,.86,1.2,1.55,1.84,2.1,2.36,2.75,3.3];
function seedNetwork(ratio,variant=0){
 const pts=[],branches=[],unitX=120,unitY=48;
 let area=0;
 function subtree(node,root){
   const p=orbitBox(node.id,root);
   pts.push(p);
   p.u=p.w/unitX/2;p.v=p.h/unitY/2;
   area+=(p.w+26)*(p.h+17);
   const kids=node.children.filter(n=>n.level<=depth).map(n=>subtree(n,root));
   const weight=(p.w+40)/150*(p.level===1?1.48:1)+kids.reduce((s,k)=>s+k.weight,0);
   return {p,kids,weight};
 }
 for(let id of orbitOrder)branches.push(subtree(hierarchy.get(id),id));
 const ref=new Map(pts.map(p=>[p.id,p]));
 const rx=Math.sqrt(area*1.5*ratio)/unitX/2,ry=Math.sqrt(area*1.5/ratio)/unitY/2;
 const total=branches.reduce((s,t)=>s+t.weight,0);
 function place(branch,start,range){
   const {p,kids}=branch;
   const a=(start+range*.5)*Math.PI*2/total;
   const c=Math.sin(a),s=-Math.cos(a),norm=Math.pow(c**4+s**4,.25);
   const f=(start*.61803399)%1;
   const r=p.hub ? 0 : p.level===1 ? (variant===2 ? .37 : .32) :
     p.level===2 ? (kids.length ? .55 : [ .682, .65+f*.31, .835 ][variant]) :
     p.level===3 ? (kids.length ? .74 : [ .861, .73+f*.27, .93 ][variant]) : .992;
   p.x=p.ax=rx*c*r/norm;p.y=p.ay=ry*s*r/norm;
   if(!kids.length)return;
   const sum=kids.reduce((v,k)=>v+k.weight,0);
   let cursor=start;
   for(const child of kids){
     const span=range*child.weight/sum;
     place(child,cursor,span);cursor+=span;
   }
 }
 let a=-branches[0].weight/2;
 for(const b of branches){place(b,a,b.weight);a+=b.weight}
 const stems=pts.filter(p=>p.parent).map(p=>[ref.get(p.parent),p]);
 return {pts,ref,stems,rx,ry,unitX,unitY};
}
function settleNetwork(model){
 const {pts,stems,rx,ry}=model;
 function move(a,b,dx,dy){
   if(!a.hub){a.x-=dx;a.y-=dy}
   if(!b.hub){b.x+=dx;b.y+=dy}
 }
 // A padded rectangle constraint keeps labels apart, including the diagonal branches.
 function separate(pad){
   let residual=0;
   for(let i=0;i<pts.length;i++){
     const a=pts[i];
     for(let j=i+1;j<pts.length;j++){
       const b=pts[j],dx=b.x-a.x,ox=a.u+b.u+pad-Math.abs(dx);
       if(ox<=0)continue;
       const dy=b.y-a.y,oy=a.v+b.v+pad-Math.abs(dy);
       if(oy<=0)continue;
       residual=Math.max(residual,Math.min(ox,oy));
       const f=a.hub||b.hub?1:.502;
       if(ox<oy)move(a,b,(dx>0?1:-1)*ox*f,0);
       else move(a,b,0,(dy>0?1:-1)*oy*f);
     }
   }
   return residual;
 }
 // Keep the space between two endpoints clear. Displace a blocking node and both ends
 // along the shortest separating axis instead of bending the whole branch around it.
 function clearStems(strength){
  for(const [a,b] of stems){
   const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
   const bx=(a.x+b.x)/2,by=(a.y+b.y)/2,hx=Math.abs(dx/2),hy=Math.abs(dy/2);
   for(const c of pts){
     if(c===a||c===b)continue;
     const x=c.x-bx,ox=hx+c.u+.095-Math.abs(x);if(ox<=0)continue;
     const y=c.y-by,oy=hy+c.v+.095-Math.abs(y);if(oy<=0)continue;
     const side=x*nx+y*ny,dist=Math.abs(nx)*c.u+Math.abs(ny)*c.v+.115-Math.abs(side);
     if(dist<=0)continue;
     let fx,fy;
     if(dist<=ox&&dist<=oy){fx=nx*dist*Math.sign(side||1);fy=ny*dist*Math.sign(side||1)}
     else if(ox<oy){fx=ox*Math.sign(x||1);fy=0}
     else{fx=0;fy=oy*Math.sign(y||1)}
     const t=Math.max(.08,Math.min(.92,.5+(dx*x+dy*y)/(len*len)));
     fx*=strength;fy*=strength;
     if(!c.hub){c.x+=fx;c.y+=fy}
     if(!a.hub){a.x-=fx*(1-t);a.y-=fy*(1-t)}
     b.x-=fx*t;b.y-=fy*t;
   }
  }
 }
 for(let k=0;k<155;k++){
   const cooling=Math.min(1,(155-k)/45);
   for(const p of pts){
     if(p.hub)continue;
     const pull=(p.level===1 ? .26 : .051)*cooling;
     p.x+=(p.ax-p.x)*pull;p.y+=(p.ay-p.y)*pull;
     p.x-=Math.sign(p.x)*Math.max(0,Math.abs(p.x)+p.u-rx)*.36*cooling;
     p.y-=Math.sign(p.y)*Math.max(0,Math.abs(p.y)+p.v-ry)*.36*cooling;
   }
   for(const [a,b] of stems){
     if(a.hub)continue;
     const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||1;
     const pull=Math.max(0,d-1.29)/d*.012*cooling;
     move(a,b,-x*pull,-y*pull);
   }
   separate(.23+.14*cooling);
   if(k>1)clearStems(.43);
 }
 // Dense sector boundaries sometimes need more iterations than the open sectors.
 for(let k=0;k<750;k++)if(separate(.185)<.009)break;
 return model;
}
function computeNetwork(ratio){
 const model=seedNetwork(ratio);
 const preset=typeof fittedMaps==='undefined'?null:fittedMaps[depth+'/'+ratio];
 const {pts,ref,stems,unitX,unitY}=model;
 if(preset){
   pts.forEach((p,i)=>{p.x=preset[2*i]/unitX;p.y=preset[2*i+1]/unitY});
 }else settleNetwork(model);
 const cw=Math.ceil(Math.max(...pts.map(p=>Math.abs(p.x*unitX)+p.w/2)))+7;
 const ch=Math.ceil(Math.max(...pts.map(p=>Math.abs(p.y*unitY)+p.h/2)))+7;
 for(const p of pts){p.x=Math.round(p.x*unitX)+cw;p.y=Math.round(p.y*unitY)+ch}
 const wire=networkRouter(pts);
 const links=stems.map(([a,b])=>({a:a.id,b:b.id,color:b.color,primary:b.level===1,d:wire(a,b)}));
 const pairs=[['registration','sp'],['sp','graph'],['graph','team'],['team','onedrive'],['site','onedrive'],['m365','site']];
 for(const [a,b] of pairs)links.push({a,b,color:ref.get(a).color,cross:true,d:wire(ref.get(a),ref.get(b))});
 return {w:cw*2,h:ch*2,pts,ref,links,dense:true,wire};
}
function layeredOverview(ratio){
 const aspect=screenShapes.reduce((best,r)=>Math.abs(r-ratio)<Math.abs(best-ratio)?r:best);
 const key=depth+'/'+aspect;
 if(!networkCache.has(key))networkCache.set(key,computeNetwork(aspect));
 return {...networkCache.get(key),key,mobile:small()};
}

// Route along clear sight lines. Reuse corners across related edges in a single map.
function networkRouter(pts){
 const corners=[],blocks=pts.map(p=>{
  const {x,y}=p,w=p.w/2+5,h=p.h/2+3;
  for(const i of [-1,1])for(const j of [-1,1])corners.push({x:x+i*(w+2),y:y+j*(h+.75)});
  return {x,y,w,h,p};
 });
 const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.75);
 function blocked(a,b){
   const dx=b.x-a.x,dy=b.y-a.y,mx=(a.x+b.x)/2,my=(a.y+b.y)/2,ux=Math.abs(dx),uy=Math.abs(dy);
   for(const c of blocks){
     const x=c.x-mx;
     if(Math.abs(x)>=c.w+ux/2||c.p===a||c.p===b)continue;
     const y=c.y-my;
     if(Math.abs(y)>=c.h+uy/2)continue;
     if(Math.abs(dx*y-dy*x)<c.w*uy+c.h*ux)return true;
   }
   return false;
 }
 const neighbors=new Map();
 function around(a){
   if(neighbors.has(a))return neighbors.get(a);
   const near=corners.filter(q=>q!==a&&Math.abs(a.x-q.x)<390&&Math.abs(a.y-q.y)<210&&!blocked(a,q));
   neighbors.set(a,near);return near;
 }
 function route(start,end){
   const open=new Set([start]),dist=new Map([[start,0]]),prev=new Map(),score=new Map([[start,0]]);
   while(open.size){
     let cur,best=Infinity;
     for(const v of open)if(score.get(v)<best){best=score.get(v);cur=v}
     if(cur===end){
       const result=[cur];
       while(prev.has(cur)){cur=prev.get(cur);result.unshift(cur)}
       return result;
     }
     open.delete(cur);
     const to=blocked(cur,end)?around(cur):[end];
     for(const v of to){
       const alt=dist.get(cur)+distance(cur,v)+5;
       if(alt>=(dist.get(v)??Infinity))continue;
       dist.set(v,alt);prev.set(v,cur);open.add(v);score.set(v,alt+distance(v,end));
     }
   }
   return [start,end];
 }
 const coord=p=>Number(p.x.toFixed(1))+' '+Number(p.y.toFixed(1));
 function cut(p,q){
   const t=Math.min(.42,13/distance(p,q));
   return {x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t};
 }
 return function wire(a,b){
   const via=route(a,b);
   let d='M'+coord(a);
   if(via.length===2){
     // A slight curve gives each spoke a distinct tangent at its hub.
     const dx=b.x-a.x,dy=b.y-a.y,mx=a.x+.5*dx,my=a.y+.5*dy;
     for(const t of [.17,-.14,.07,-.06]){
       const q={x:mx+t*dx,y:my-t*dy};
       if(!blocked(a,q)&&!blocked(q,b))return d+'Q'+coord(q)+' '+coord(b);
     }
   }
   for(let i=1;i<via.length-1;i++){
     const p=via[i];
     d+='L'+coord(cut(p,via[i-1]))+'Q'+coord(p)+' '+coord(cut(p,via[i+1]));
   }
   return d+'L'+coord(b);
 };
}


// Existing nodes move from their previous screen positions. New nodes branch out
// from their parent, with a short stagger between generations.
function networkOrigins(){
 if(!expandedOverview()||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return null;
 const old=new Map();
 if($('#depth')&&Math.abs(view.z/view.fit-1)<.03){
   for(const el of all('#stage .node')){
     const r=el.getBoundingClientRect();
     old.set(el.dataset.id,{x:r.left+r.width/2,y:r.top+r.height/2});
   }
 }
 return old;
}
function unfoldNetwork(old){
 if(!old||!layout?.dense)return;
 const stage=$('#stage'),bounds=stage.getBoundingClientRect();
 const opts={easing:'cubic-bezier(.18,.78,.24,1)',fill:'backwards'};
 const delay=p=>old.has(p.id)?0:55*(p.level-1);
 const duration=300;
 // Read all SVG measurements before starting any animations to avoid repeated layout.
 const paths=all('#stage .edge path').map(path=>[path,path.getTotalLength()]);
 const start=performance.now();
 function play(el,frames,timing){
   const anim=el.animate(frames,timing);
   anim.startTime=start;
 }
 for(const el of all('#stage .tree-node')){
   const p=layout.ref.get(el.dataset.id),last=old.get(p.id),origin=layout.ref.get(p.parent)||p;
   const dx=(last?(last.x-bounds.left)/view.z:origin.x)-p.x;
   const dy=(last?(last.y-bounds.top)/view.z:origin.y)-p.y;
   if(p.hub&&!last)continue;
   play(el,[{transform:`translate(${dx}px,${dy}px) scale(${last?1:.73})`,opacity:last ? .8 : 0},
               {transform:'none',opacity:1}],{...opts,delay:delay(p),duration});
 }
 for(const [path,len] of paths){
   const e=path.parentElement,p=layout.ref.get(e.dataset.b);
   const a={...opts,delay:delay(p)+20,duration};
   if(e.classList.contains('bridge')||old.has(p.id)){
     play(path,[{opacity:0},{opacity:1}],a);
   }else{
     play(path,[{strokeDasharray:len+'px',strokeDashoffset:len+'px'},{strokeDasharray:len+'px',strokeDashoffset:'0px'}],a);
   }
 }
}
function resetNetworkFocus(){
 if(!expandedOverview()||selected==='entra')return;
 selected='entra';part='intro';updateInspector();setHash();
}


// Zooming a branch keeps the whole graph on the canvas and preserves its geometry.
let branchZoom='';
function chooseBranch(){
 if(!expandedOverview())return;
 const cards=panoramaGroups.map(([k,label])=>{
   const count=layout.pts.filter(p=>p.root===k).length;
   return `<button data-act="branch:${k}" class="branch-card"><span>${mark(nodes[k].icon,27)}<b>${esc(label)}</b></span><small>${count} 个节点</small></button>`;
 }).join('');
 showModal('放大主题分支',`<div class="modal-body branch-body"><p>按当前 ${depth} 层定位。按 0 或点击「返回全图」可以恢复完整网络。</p><div class="branch-grid">${cards}</div></div>`);
}
function branchButton(){
 const el=$('.branch-btn');
 if(!el)return;
 const name=branchZoom?'返回全图':'放大分支';
 el.title=name;el.setAttribute('aria-label',name);
 el.innerHTML=icon(branchZoom?'zoom':'network',18)+`<span>${name}</span>`;
 el.classList.toggle('active',!!branchZoom);
}
function zoomBranch(id){
 if(!expandedOverview())return;
 const points=layout.pts.filter(p=>p.root===id);
 if(!points.length)return;
 branchZoom=id;branchButton();
 const c=$('#canvas'),w=c.clientWidth,h=c.clientHeight-(layout.mobile?56:66);
 const x1=Math.min(...points.map(p=>p.x-p.w/2)),x2=Math.max(...points.map(p=>p.x+p.w/2));
 const y1=Math.min(...points.map(p=>p.y-p.h/2)),y2=Math.max(...points.map(p=>p.y+p.h/2));
 view.z=Math.min(2.1,(w-26)/(x2-x1),(h-20)/(y2-y1));
 view.x=(w-(x1+x2)*view.z)/2;view.y=(h-(y1+y2)*view.z)/2;
 selected=id;part='intro';updateInspector();setHash();setCamera();c.focus({preventScroll:true});
}
