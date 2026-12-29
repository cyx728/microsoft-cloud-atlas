const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const getPref=(key,def)=>{try{return JSON.parse(localStorage.getItem('public-cloud-map.v1.'+key))??def}catch{return def}};
const putPref=(key,value)=>{try{localStorage.setItem('public-cloud-map.v1.'+key,JSON.stringify(value))}catch{}};
const exists=(o,i)=>Object.prototype.hasOwnProperty.call(o,i);
const unique=l=>[...new Set(l)];
const fmt=i=>Number(i).toLocaleString('en-US'),total=Object.keys(nodes).length;
const pages={map:['network','资源图谱'],guide:['guide','Entra 详解'],lab:['lab','权限实验室']};
let page='map',focus='home',selected='entra',kind='graph',part='intro',expanded='',mobileDetail=false,sideOpen=false,wide=false;
let marksSaved=new Set((getPref('bookmarks',[])||[]).filter?.(x=>exists(nodes,x))||[]);
let theme=getPref('theme','light'),toastTimer,returnTarget,searchIndex=0,searchFilter='all',catalogFilter='all';
const narrow=()=>window.innerWidth<1010, small=()=>window.innerWidth<=700;
const gtheme=()=>document.documentElement.setAttribute('data-theme',theme==='dark'?'dark':'light');
const btn=(a,ico,label,cls='',attrs='')=>`<button type="button" class="btn ${cls}" data-act="${esc(a)}" ${attrs}>${ico?icon(ico):''}${esc(label)}</button>`;
const ib=(a,ico,label,cls='',sz=18)=>`<button type="button" class="ib ${cls}" data-act="${esc(a)}" title="${esc(label)}" aria-label="${esc(label)}">${icon(ico,sz)}</button>`;
const refLink=(id,verbose=false)=>{let r=docs[id];return `<a class="ref" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${icon('book',17)}<span>${esc(r.title)}${verbose?'<small>'+esc(r.url.replace('https://','').split('?')[0])+'</small>':''}</span></a>`};
function toast(message){let box=$('#toast');box.textContent=message;box.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.classList.remove('show'),2700)}
function header(){
 $('#header').innerHTML=`<button class="brand" data-act="home" aria-label="Microsoft 云图谱首页">${brandmark()}<span>Microsoft <b>云图谱</b></span></button>
 <nav class="navtop" aria-label="视图">${Object.entries(pages).map(([id,[ico,label]])=>`<button class="navtab ${page===id?'active':''}" data-act="page:${id}" ${page===id?'aria-current="page"':''}>${icon(ico,19)}<span>${label}</span></button>`).join('')}<button class="navtab" data-act="sources">${icon('book',19)}<span>参考文档</span></button></nav>
 <div class="headtools"><button class="quick" data-act="search" aria-label="搜索资源或权限">${icon('search',18)}<span>搜索资源或权限</span><kbd>Ctrl K</kbd></button>${ib('theme',theme==='dark'?'sun':'moon',theme==='dark'?'切换到浅色':'切换到深色','',20)}${ib('help','help','使用帮助','help-btn',20)}</div>`;
}
function crumb(label,extra=''){return `<div class="headingline"><h1>${esc(label)}</h1>${extra}</div>`}
function orient(id){return nodes[id]?cats[nodes[id].cat].name:'组织全景'}
function sourceChips(ids){return `<div class="sourcelist">${unique(ids).map(x=>refLink(x)).join('')}</div>`}
function nodeChip(id,compact=false){let n=nodes[id];if(!n)return '';return `<button class="chip ${compact?'compact':''}" data-act="jump:${id}">${mark(n.icon,18)}<span>${esc(n.name)}</span></button>`}
function chipGroup(ids,compact){return `<div class="chips">${unique(ids).filter(i=>nodes[i]).map(id=>nodeChip(id,compact)).join('')}</div>`}
function tip(title,body,mode='info'){return `<div class="notice ${mode}">${icon(mode==='warn'?'shield':'info',19)}<div>${title?'<b>'+esc(title)+'</b>':''}<p>${esc(body)}</p></div></div>`}
function setHash(){
 let val=page==='map'?[page,focus,selected,kind]:page==='guide'?[page,lesson]:[page,labPane,scenario];
 if(page==='map'&&depth>1)val.push(depth);
 let hash='#'+val.join('/');
 if(location.hash===hash)return;
 try{history.pushState(null,'',hash)}catch{location.hash=hash}
}
function parseRoute(){
 const [p,a,b,c,d]=location.hash.slice(1).split('/');
 page=exists(pages,p)?p:'map';
 if(page==='map'){depth=Number.isInteger(+d)&&+d>0&&+d<=maxLevel?+d:1;focus=exists(nodes,a)||['home','all','saved'].includes(a)?a:'home';selected=exists(nodes,b)?b:nodes[focus]?focus:'entra';kind=focus==='all'||focus==='saved'||c==='list'?'list':'graph';part='intro';expanded=nodes[focus]?.cat||''}
 else if(page==='guide')lesson=exists(lessons,a)?a:'model';
 else if(page==='lab'){labPane=a==='roles'?'roles':'test';scenario=exists(cases,b)?b:'file';resetCase()}
}
function renderPage(push=false){
 const origins=networkOrigins();
 closeModal();header();mobileDetail=false;sideOpen=false;wide=false;
 document.body.classList.remove('wide','with-side','with-detail','layer-mode','ins-closed');
 document.title=`${page==='map'?(nodes[focus]?.name||'资源图谱'):pages[page][1]} · Microsoft 云图谱`;
 $('#main').className=page+'-page';
 if(page==='map')renderMap();
 if(page==='guide')renderGuide();
 if(page==='lab')renderLab();
 if(origins)unfoldNetwork(origins);
 if(push)setHash();
}
function goPage(p){page=p;renderPage(true)}
function goMap(id='home',what='graph',pick){
 if(!nodes[id]&&!['home','all','saved'].includes(id))return;
 let prevFocus=focus;
 focus=id;selected=pick||nodes[id]?.id||'entra';kind=['all','saved'].includes(id)?'list':what;part='intro';
 expanded=nodes[id]?.cat||'';catalogFilter='all';page='map';
 if(prevFocus==='home'&&id==='home')expanded='';
 renderPage(true);
}
function jump(id){if(!exists(nodes,id))return;goMap(id,'graph',id);if(narrow()){mobileDetail=true;reflectPanes()}}
function showModal(title,html,type=''){
 let d=$('#modal');if(!d.open)returnTarget=document.activeElement;
 d.className=type;d.innerHTML=`<div class="modal-head"><h2 id="modalName">${esc(title)}</h2>${ib('closemodal','close','关闭')}</div>${html}`;
 if(!d.open)d.showModal();
 let f=$('input[type=search]',d)||$('button',d);f?.focus({preventScroll:true});
}
function closeModal(){let d=$('#modal');if(d.open){d.close();if(returnTarget?.isConnected)returnTarget.focus({preventScroll:true})}}
function showHelp(){
 showModal('探索 Microsoft 云图谱',`<div class="modal-body prose"><h3>从一个问题开始</h3><p>组织全景可从 1 层逐步展开到 4 层。选“4 层 · 全部”可在一张画布上查看所有节点，点击右下角「放大分支」定位一个主题，也可用滚轮或双指缩放，点击节点查看详情。第 2 至 4 层以 Microsoft Entra ID 为中心向外展开。实线连接主题分支，虚线表示资源关联。把鼠标移到节点上，可以高亮中心路径和当前图中与它直接关联的资源。点击画布空白处可清除选中状态。连线不代表实际的权限继承。</p><p>点图中的服务查看它管什么、访问权来自哪里。在节点详情中选择“展开关系图”，把这个服务移到图谱中央。左侧可以逐层查找全部 ${total} 个条目。</p>
 <div class="how-grid">${[['search','Ctrl K 或 /','检索术语、权限名和应用'],['map','移动与缩放','拖动画布，滚轮或双指缩放'],['bookmark','收藏节点','只在本浏览器保存条目编号'],['download','导出 SVG','保存当前概念图为矢量文件']].map(([i,t,d])=>`<div>${icon(i,21)}<b>${t}</b><small>${d}</small></div>`).join('')}</div>
 <h3>怎样读懂结果</h3><p>资源图展示微软产品的通用关系。实线和虚线旁的文字说明关联方式，连线本身不表示实际授权。权限实验室可对比不同假设，实际结果还要结合租户策略和资源配置。</p>
 <p>这是独立的公开学习工具。示例均为通用情境，页面不连接任何租户，无需登录。收藏和主题仅保存在当前浏览器。</p>
 ${btn('sources','book','浏览参考文档','primary')}</div>`);
}
const synonyms={entra:'Azure AD AAD Active Directory 身份验证 标识 EntraID',sp:'SP Enterprise Applications 服务对象 企业应用程序',registration:'App registrations client ID 应用程序注册',m365:'Office 365 O365 微软365 M365',user:'账号 组织用户 用户名 UPN',site:'站点 网站 共享空间 SP Online SPO',onedrive:'网盘 云盘 同步 文件 个人盘',team:'团队 聊天 频道',directoryrole:'特权角色管理员 用户管理员 目录权限 角色管理',grant:'授权 同意 oauth2permissiongrants',azrbac:'IAM 角色分配 访问控制 RBAC',scope:'Files.Read.All User.Read offline_access Mail.Read',license:'A1 A3 A5 教育 订阅 许可证',au:'AU',mail:'电子邮件 email Outlook 邮箱',selected:'Files.SelectedOperations.Selected Lists.SelectedOperations.Selected ListItems.SelectedOperations.Selected',ca:'CA MFA',tenant:'tenant id tid 组织架构',graph:'API Graph Explorer /me',myapps:'我的应用 门户',managed:'MSI workload identity',credential:'证书 机密 密码 凭据 key secret'}
const normalize=q=>String(q??'').toLowerCase().normalize('NFKC').replace(/[\s._\-·/]/g,'');
let nodeIdx;
function findNodes(q,filter='all'){
 nodeIdx??=Object.values(nodes).map(n=>[n,[n.name,conciseNames[n.id]||'',n.sub,n.id+' '+(synonyms[n.id]||''),n.summary,n.access+' '+n.example,cats[n.cat].name].map(normalize)]);
 const tokens=q.trim().split(/\s+/).map(normalize).filter(Boolean),query=tokens.join('');
 let out=[];
 for(let [n,fields] of nodeIdx){
   if(filter==='extra'?!n.branch:filter!=='all'&&filter!==n.cat)continue;
   // Whole names, API names and node IDs outrank partial text in another entry.
   if(query&&(fields[0]===query||n.id===query||fields[2]===query)){
     out.push([n,fields[0]===query?-103:n.id===query?-102:-101]);continue
   }
   let rank=0;
   for(let t of tokens){let hit=fields.findIndex(f=>f.includes(t));if(hit===-1){rank=9999;break}rank+=fields[0]===t?-5:fields[0].startsWith(t)?-2:hit}
   if(rank<9999)out.push([n,rank])
 }
 return out.sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
}
function lineNode(n,a='jump',body=''){return `<button data-act="${a}:${n.id}" class="line-node">${mark(n.icon,31)}<span><b>${esc(n.name)}</b><small>${esc(n.sub)}</small>${body?`<span>${esc(body)}</span>`:''}</span><em>${esc(cats[n.cat].name)}</em></button>`}
function searchBox(){searchIndex=0;
 showModal('搜索资源或权限',`<div class="findbar">${icon('search',22)}<input type="search" id="query" autocomplete="off" aria-label="搜索全部条目" placeholder="试试企业应用、Sites.Selected、Azure RBAC"><kbd>Esc</kbd></div><div id="hits" class="results"></div><div class="search-foot">方向键选择　 Enter 打开　 Esc 关闭</div>`,'search-modal');
 searchHits('');
}
function searchHits(query){
 let q=query.trim();searchIndex=0;
 let hits=q?findNodes(q):['registration','sp','scope','graph','azrbac','sharing','selected','mgroup'].map(id=>nodes[id]);
 let extra=[];
 if(q){
 Object.entries(cases).forEach(([id,x])=>{if(normalize(x.title+x.about).includes(normalize(q)))extra.push(['case:'+id,'lab',x.title,'权限实验'])});
 roles.forEach((x,i)=>{if(normalize(x[1]+x[2]).includes(normalize(q)))extra.push(['role:'+i,'badge',x[1],'角色对照'])});
 Object.entries(lessons).forEach(([id,x])=>{if(normalize(x.title+x.desc).includes(normalize(q)))extra.push(['lesson:'+id,'book',x.title,'Entra 详解'])});
 }
 let bonus=extra.map(([a,i,t,c])=>`<button class="line-node" data-act="${a}">${mark(i,30)}<span><b>${esc(t)}</b></span><em>${esc(c)}</em></button>`).join('');
 let rows=hits.map(n=>lineNode(n));
 $('#hits').innerHTML=`<div class="minor">${q?`${hits.length+extra.length} 项结果`:'常用条目'}</div>${rows.slice(0,4).join('')}${bonus}${rows.slice(4).join('')}${!rows.length&&!extra.length?'<div class="empty">没有匹配的资源。请尝试产品英文名、权限名称或更短的词。</div>':''}`;
 $('#hits').scrollTop=0;all('#hits button')[0]?.classList.add('chosen');
}
function sources(){
 showModal('参考文档',`<div class="findbar">${icon('search',20)}<input id="docq" type="search" aria-label="筛选微软官方资料" placeholder="按标题、产品或网址筛选"></div><div class="modal-body"><div id="docrows"></div><p class="smallnote">产品名称与标志属于 Microsoft。图中使用 Microsoft 官方产品图标与自绘的对象符号，仅用于架构说明。本图谱为独立学习工具。资料核对于 2026 年 12 月 29 日，具体功能以实际云环境、许可和当前产品文档为准。</p></div>`,'doc-modal');sourceHits('')
}
function sourceHits(q){
 let rows=Object.keys(docs).filter(id=>normalize(docs[id].title+docs[id].url+id).includes(normalize(q)));
 $('#docrows').innerHTML=`<p class="smallnote">${rows.length} 篇 Microsoft Learn 与 Microsoft 支持资料 · 点击在新标签页打开</p>${rows.map(i=>refLink(i,true)).join('')||'<div class="empty">未找到相关文档</div>'}`;$('#docrows').parentElement.scrollTop=0;
}
function saveIt(id){
 if(!nodes[id])return;
 let adding=!marksSaved.has(id);if(adding)marksSaved.add(id);else marksSaved.delete(id);
 putPref('bookmarks',[...marksSaved]);toast(adding?'已加入收藏':'已移除收藏');
 if($('#aside'))$('#aside').innerHTML=mapSidebar();
 if($('#inspector'))updateInspector();
 if(kind==='list'&&page==='map')listRows();
}
function downloadBlob(data,mime,name){
 let url=URL.createObjectURL(new Blob([data],{type:mime}));let a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
