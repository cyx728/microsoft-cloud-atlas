function navigate(a){
 const [op,k]=a.split(':');
 if(!['closemodal','reading','sources','help','search'].includes(op))closeModal();
 if(op==='search')return searchBox();
 if(op==='sources')return sources();
 if(op==='closemodal')return closeModal();
 if(op==='help')return showHelp();
 if(op==='theme'){theme=theme==='dark'?'light':'dark';putPref('theme',theme);gtheme();header();return}
 if(op==='home'){windowHide=false;goMap();return}
 if(op==='page'){if(k==='map')windowHide=false;goPage(k);return}
 if(op==='go'){windowHide=false;goMap(k);return}
 if(op==='jump'){windowHide=false;jump(k);return}
 if(op==='reading'){reading(k);return}
 if(op==='pick'){windowHide=false;pick(k);return}
 if(op==='branchmenu'){if(branchZoom)fitGraph();else chooseBranch();return}
 if(op==='branch'){zoomBranch(k);return}
 if(op==='searchlayer'){layerSearch();return}
 if(op==='locate'){focusLayerNode(k);return}
 if(op==='part'){part=k;updateInspector();return}
 if(op==='kind'){kind=k;renderPage(true);return}
 if(op==='side'){sideOpen=!sideOpen;mobileDetail=false;reflectPanes();return}
 if(op==='dismiss'){sideOpen=mobileDetail=false;reflectPanes();return}
 if(op==='detailopen'){if(!narrow()&&!wide)windowHide=false;mobileDetail=true;reflectPanes();return}
 if(op==='hidedetail'){mobileDetail=false;windowHide=!narrow()&&!wide&&!expandedOverview();reflectPanes();return}
 if(op==='save'){saveIt(k);return}
 if(op==='expandcat'){
  let y=$('.side-scroll').scrollTop;expanded=expanded===k?'':k;$('#aside').innerHTML=mapSidebar();$('.side-scroll').scrollTop=y;
  let el=$('.disclose[aria-expanded=true]');if(el)el.scrollIntoView({block:'nearest'});return
 }
 if(op==='plus'||op==='minus'){zoom(view.z*(op==='plus'?1.2:1/1.2));return}
 if(op==='reset')return fitGraph();
 if(op==='wide'){wide=!wide;mobileDetail=false;reflectPanes();return}
 if(op==='svg')return exportGraph();
 if(op==='lesson'){lesson=k;goPage('guide');return}
 if(op==='case'||op==='roles'||op==='role'){
  if(op==='role'){return reading(roles[Number(k)][4])}
  if(op==='roles'||k==='roles'){labPane='roles';roleFilter='全部'}
  else{scenario=k;labPane='test';resetCase()}
  goPage('lab');return
 }
 if(op==='rf'){roleFilter=k;renderLab();return}
 if(op==='resetcase'){resetCase();renderLab();return}
 if(op==='tenantmode')tenantMode=k;
 else if(op==='panelmode')panelMode=k;
 else if(op==='granttype')grantType=k;
 else if(op==='flow'){flowStep=0;flowType=k}
 else if(op==='step')flowStep=Number(k);
 else if(op==='apimode')apiMode=k;
 else if(op==='pack')packageStage=Number(k);
 else return;
 $('#lessonBody').innerHTML=guideBody();
 let newBtn=all('#lessonBody [data-act]').find(b=>b.dataset.act===a&&!b.disabled);newBtn?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(el&&!el.disabled)navigate(el.dataset.act);
 if(e.target===$('#modal')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal()}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='query')searchHits(t.value);
 if(t.id==='docq')sourceHits(t.value);
 if(t.id==='catalog-q')listRows();
 if(t.hasAttribute('data-flag')){flags[Number(t.dataset.flag)]=t.checked;verdict()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='depth'){setDepth(e.target.value);return}
 if(e.target.id==='catalog-select'){catalogFilter=e.target.value;listRows()}
});
document.addEventListener('keydown',e=>{
 let typing=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||!typing&&e.key==='/'){e.preventDefault();searchBox();return}
 if($('#modal').open){
   if(e.target.id==='query'||e.target.id==='find-layer'){
     let hits=all('#hits button');
     if(!hits.length)return;
     if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();searchIndex=(searchIndex+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;
      hits.forEach((el,i)=>el.classList.toggle('chosen',i===searchIndex));hits[searchIndex].scrollIntoView({block:'nearest'})
     }
     if(e.key==='Enter'&&!e.isComposing){e.preventDefault();hits[searchIndex]?.click()}
   }
   return
 }
 if(e.key==='Escape'){if(sideOpen||mobileDetail){sideOpen=mobileDetail=false}else wide=false;reflectPanes()}
});
window.addEventListener('popstate',()=>{windowHide=false;parseRoute();renderPage()});
window.addEventListener('resize',()=>{if(!narrow()&&sideOpen){sideOpen=false;reflectPanes()}});
gtheme();resetCase();parseRoute();renderPage();
