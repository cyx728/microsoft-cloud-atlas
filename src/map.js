let layout,view={x:0,y:0,z:1,fit:1},mapWatch,expandedScroll=0;
const rootTitle=()=>focus==='home'?'组织全景':focus==='all'?'全部资源':focus==='saved'?'我的收藏':nodes[focus]?.name;
const homeIds=['tenant','group','azure','registration','entra','m365','sp','graph','site','ca','team','onedrive'];
const homeText={
 tenant:'组织与身份边界',group:'成员与来宾',registration:'应用对象',sp:'服务主体',ca:'登录策略',azure:'云资源与订阅',
 m365:'办公与协作',site:'站点与文档库',onedrive:'个人工作文件',team:'团队与频道',graph:'统一 API 入口',entra:'身份与访问管理'
};
const fixedMaps={
 entra:[['tenant','归属'],['user','用户'],['group','组'],['device','设备'],['directoryrole','管理权'],['registration','应用'],['sp','实例'],['ca','策略'],['azure','云资源'],['graph','API']],
 registration:[['tenant','归属'],['tenantapp','受众'],['redirect','回调'],['credential','凭据'],['owner','维护'],['req','调用'],['expose','公开'],['approle','定义'],['scope','委托'],['sp','实例']],
 sp:[['registration','应用定义'],['assignuser','入口'],['sso','登录'],['scim','预配'],['ca','策略'],['grant','委托'],['assignment','角色'],['managed','类型'],['myapps','可见'],['graph','调用']],
 azure:[['entra','身份来源'],['mg','管理组'],['subscription','订阅'],['rg','资源组'],['resource','资源'],['azrbac','授权'],['policy','治理'],['lock','限制'],['billing','费用'],['arm','管理接口']],
 tenant:[['org','目录属性'],['domain','域名'],['user','账户'],['group','成员'],['device','设备'],['entra','身份'],['license','许可'],['subscription','订阅'],['sp','应用'],['m365','服务']],
 group:[['user','成员'],['owner','所有者'],['securitygroup','授权'],['mgroup','协作'],['dynamic','规则'],['rolegrp','目录'],['assignuser','分配'],['azrbac','授权'],['license','许可'],['au','管理范围']],
 m365:[['entra','身份目录'],['license','许可'],['mgroup','成员'],['team','协作'],['mail','邮件'],['site','站点'],['onedrive','文件'],['power','应用'],['copilot','助手'],['graph','数据入口']],
 graph:[['entra','颁发令牌'],['registration','注册'],['sp','实例'],['scope','委托'],['apppermission','应用'],['mail','邮件'],['site','站点'],['onedrive','文件'],['educlass','班级'],['access','访问凭据']],
 site:[['m365','协作服务'],['spsite','站点'],['library','文档库'],['list','列表'],['folder','文件夹'],['mgroup','成员'],['spgroup','授权'],['inheritance','继承'],['selected','应用'],['driveitem','内容']],
 onedrive:[['site','存储基础'],['drive','工作盘'],['folder','目录'],['driveitem','项目'],['chat','聊天'],['sharing','链接'],['directshare','直接'],['externalshare','外部'],['offboard','交接'],['graph','接口']],
 team:[['mgroup','成员名册'],['channel','标准'],['privatechannel','专用'],['sharedchannel','共享'],['chat','聊天'],['site','频道'],['onedrive','私聊'],['meeting','会议'],['educlass','班级'],['graph','接口']],
 resource:[['rg','资源分组'],['vm','计算'],['webapp','托管'],['aks','容器'],['vnet','网络'],['storage','存储'],['sql','数据'],['vault','机密'],['foundry','AI'],['azrbac','授权']],
 ca:[['entra','身份目录'],['user','主体'],['device','设备'],['risk','风险'],['sp','应用'],['mfa','验证'],['compliance','合规'],['signin','记录'],['pim','激活'],['directoryrole','管理权限']],
 power:[['m365','协作'],['environment','环境'],['apps','应用'],['flows','流程'],['dataverse','数据'],['powerpolicy','策略'],['fabric','工作区'],['powerbi','报表'],['rls','行级'],['entra','身份']],
 purview:[['m365','内容'],['label','分类'],['dlp','流转'],['retention','保留'],['ediscovery','调查'],['intune','终端'],['defender','防护'],['sentinel','分析'],['audit','审核'],['site','站点']]
};
const sideGroups=[['身份与访问',['identity','apps','tokens','govern']],['云基础设施',['azure','workloads']],['协作与数据',['m365','files','drive','teams','power','secure']]];
function mapSidebar(){
 return `<div class="side-head"><h2>资源目录</h2>${ib('side','close','关闭目录','mobileonly')}</div>
 <div class="side-scroll"><button class="side-row home ${focus==='home'?'on':''}" data-act="home">${icon('network',19)}<span>组织全景</span></button>
 ${sideGroups.map(([g,ids])=>`<h3 class="side-group">${g}</h3>${ids.map(id=>{
   let c=cats[id],on=nodes[focus]&&(c.root===focus||(nodes[focus].cat===id&&focus!=='resource')),open=id===expanded;
   return `<div class="side-row ${on?'on':''}"><button class="side-label" data-act="go:${c.root}" title="${esc(c.desc)}">${mark(c.icon,19)}<span>${esc(c.id==='power'?'Power Platform':c.name)}</span></button><button class="disclose" aria-expanded="${open}" aria-label="${open?'收起':'展开'}${c.name}" data-act="expandcat:${id}">${icon(open?'down':'right',15)}</button></div>${open?`<div class="side-sub">${c.ids.map(k=>`<button class="${focus===k?'on':''}" data-act="go:${k}">${esc(nodes[k].name)}</button>`).join('')}</div>`:''}`
 }).join('')}`).join('')}
 </div><div class="side-end"><button class="side-row ${focus==='all'?'on':''}" data-act="go:all">${icon('grid')}<span>全部资源</span><small>${total}</small></button><button class="side-row ${focus==='saved'?'on':''}" data-act="go:saved">${icon('bookmark')}<span>我的收藏</span><small>${marksSaved.size}</small></button><button class="side-row" data-act="sources">${icon('book')}<span>参考文档</span></button></div>`
}
function related(i){return unique([...(fixedMaps[i]||[]).map(q=>q[0]),...nodes[i].rel,...Object.values(nodes).filter(n=>n.rel.includes(i)).map(n=>n.id)]).filter(k=>k!==i)}
function overview(mobile){
 let pts=[],links=[];
 const point=(id,x,y,w=202,h=74)=>pts.push({id,x,y,w,h,hub:id==='entra'});
 const edge=(a,b,d,l,x,y,t=0)=>links.push({a,b,d,l,x,y,t});
 if(mobile){
   point('tenant',196,34,166,56);point('entra',196,130,205,82);
   let labels=['group','azure','registration','m365','sp','site','ca','onedrive','graph','team'];
   labels.forEach((id,i)=>point(id,i%2?296:96,220+Math.floor(i/2)*83,172,58));
   edge('tenant','entra','M196 62V89','',0,0);
   edge('entra','group','M154 171V180Q154 185 147 185H96V191','',0,0);
   edge('entra','azure','M238 171V180Q238 185 245 185H296V191','',0,0,1);
   edge('entra','registration','M190 171V297Q190 303 183 303H182','',0,0);
   edge('entra','m365','M202 171V297Q202 303 209 303H210','',0,0,1);
   edge('registration','sp','M96 332V357','实例',129,344);
   edge('sp','ca','M96 415V440','约束',129,428,1);
   edge('m365','site','M296 332V357','站点',328,344,2);
   edge('site','onedrive','M296 415V440','存储',328,428,2);
   edge('onedrive','team','M296 498V523','聊天',328,511,2);
   edge('sp','graph','M182 386H193Q196 386 196 392V544Q196 552 188 552H182','',0,0,1);
   edge('graph','team','M182 552H210','',0,0,1);
   return {pts,links,w:392,h:587,mobile}
 }
 point('tenant',415,56,216,74);
 for(const [i,y] of [112,263,418,567].entries()){
  point(['group','registration','sp','ca'][i],116,y);
  point(['azure','m365','site','onedrive'][i],714,y);
 }
 point('entra',415,263,246,132);point('graph',415,418,218);point('team',415,567,218);
 edge('tenant','entra','M415 93V197','身份目录',415,145);
 edge('group','entra','M217 112C285 112 241 232 292 232','管理',255,167);
 edge('entra','registration','M292 263H217','定义',254,263);
 edge('registration','sp','M116 300V381','租户实例',116,341);
 edge('sp','ca','M116 455V530','访问策略',116,492,1);
 edge('sp','graph','M217 418H306','调用',261,418,1);
 edge('entra','graph','M415 329V381','令牌',415,355,1);
 edge('entra','azure','M538 232C589 232 545 112 613 112','信任',575,167,1);
 edge('entra','m365','M538 263H613','认证',575,263,1);
 edge('m365','site','M714 300V381','团队站点',714,341,2);
 edge('site','onedrive','M714 455V530','存储基础',714,492,2);
 edge('graph','site','M524 418H613','访问',568,418,1);
 edge('graph','team','M415 455V530','协作 API',415,492,1);
 edge('team','onedrive','M524 567H613','私聊文件',568,567,2);
 edge('team','site','M524 547C589 547 548 444 613 444','频道文件',568,492,2);
 return {pts,links,w:830,h:638,mobile}
}
function localLayout(id,mobile){
 const info=fixedMaps[id]||related(id).slice(0,10).map(i=>[i,'']);
 const pts=[],links=[];
 function add(i,x,y,w=211,h=74,hub=false){pts.push({id:i,x,y,w,h,hub})}
 if(mobile){
  let h=139+Math.ceil(info.length/2)*86;
  add(id,196,55,222,91,true);
  links.push({a:id,b:id,d:`M196 100V${151+Math.floor((info.length-1)/2)*86}`,l:'',t:0});
  info.forEach(([k],i)=>{
    let x=i%2?296:96,y=151+Math.floor(i/2)*86;add(k,x,y,172,62);
    links.push({a:id,b:k,d:'M196 '+y+'H'+(i%2?210:182),t:i%2?2:0,l:''});
  });
  return {pts,links,w:392,h,mobile}
 }
 add(id,415,310,242,132,true);
 let mid=info.slice(0,1),rest=info.slice(1);
 if(info.length%2===0){mid.push(info.at(-1));rest.pop()}
 mid.forEach(([k,l],i)=>{let y=i?560:60;add(k,415,y,220);links.push({a:id,b:k,d:i?'M415 376V523':'M415 244V97',t:0,l,x:415,y:i?450:170})});
 const half=rest.length/2;
 rest.forEach(([k,l],i)=>{
  let j=i%half,r=i>=half,x=r?708:122,y=half===1?310:half===2?195+j*230:half===3?120+j*190:88+j*148;
  let start=310+(j-(half-1)/2)*(half===4?26:36),x1=r?536:294,x2=r?602.5:227.5;
  let t=['m365','drive','files','teams','power','workloads','azure'].includes(nodes[k].cat)?2:['tokens','govern','secure'].includes(nodes[k].cat)||['assignuser','assignment','grant','req','adminconsent','consent','approle','rolegrp','au'].includes(k)?1:0;
  let sx=(x1+x2)/2;
  add(k,x,y);
  links.push({a:id,b:k,l,t,x:sx,y:(start+y)/2,d:`M${x1} ${start}C${sx+(r?14:-14)} ${start} ${sx+(r?-14:14)} ${y} ${x2} ${y}`});
 });
 return {pts,links,w:830,h:624,mobile}
}
function graphLayout(){return expandedOverview()?layeredOverview(window.innerWidth/Math.max(100,window.innerHeight-185)):focus==='home'?overview(small()):localLayout(focus,small())}
function segmented(items,sel,action,cls=''){return `<div class="seg ${cls}">${items.map(([k,l,i])=>`<button type="button" class="${k===sel?'on':''}" aria-pressed="${k===sel}" data-act="${action}:${k}">${i?icon(i,16):''}${esc(l)}</button>`).join('')}</div>`}
function renderMap(){
 branchZoom='';
 mapWatch?.disconnect();
 document.body.classList.toggle('layer-mode',expandedOverview());
 if(focus==='home'&&hierarchy.get(selected)?.level>depth)selected='entra';
 if(kind==='graph'){
   layout=graphLayout();
   if(!layout.pts.some(p=>p.id===selected))selected=focus==='home'?'entra':focus;
 }
 const counts=kind==='graph'?layout.pts.length:focus==='saved'?marksSaved.size:focus==='all'?total:focus==='home'?layerIds().length:related(focus).length+1;
 const switcher=focus==='all'||focus==='saved'?'':segmented([['graph','图谱','network'],['list','列表','list']],kind,'kind');
 $('#main').innerHTML=`<aside id="aside" class="sidebar">${mapSidebar()}</aside><button class="scrim" data-act="dismiss" aria-label="收起面板"></button>
 <section class="workspace"><div class="mapbar"><div class="title-wrap">${ib('side','menu','打开资源目录','mobileonly',21)}
 ${focus!=='home'?ib('home','home','返回组织全景','homelink',18)+'<span class="slash">/</span>':''}<h1>${esc(rootTitle())}</h1><span class="count" id="nodecount">${counts} 个${kind==='graph'?'节点':'条目'}</span></div>
 ${focus==='home'?depthControl():''}${switcher}${kind==='graph'?ib('svg','download','导出当前图谱为 SVG','export-btn',19):''}</div>
 ${kind==='graph'?canvasHTML():listHTML()}</section><aside id="inspector" class="inspector" aria-label="节点详情"></aside>
 <button class="mini-selected" data-act="detailopen"></button>`;
 if(kind==='graph')bindGraph();else listRows();
 updateInspector();reflectPanes();
 let sc=$('.side-scroll');if(expanded){let act=$('.side-sub .on');if(act){let y=act.getBoundingClientRect().top-sc.getBoundingClientRect().top;if(y>sc.clientHeight-48)sc.scrollTop+=y-100}}
}
function listHTML(){return `<div class="catalog"><div class="list-filters"><label class="input">${icon('search',18)}<input id="catalog-q" type="search" placeholder="筛选当前条目" aria-label="筛选当前条目"></label>${focus==='all'?`<select aria-label="资源分类" id="catalog-select"><option value="all">全部分类</option><option value="extra" ${catalogFilter==='extra'?'selected':''}>新增节点（${Object.values(nodes).filter(n=>n.branch).length}）</option>${Object.values(cats).map(c=>`<option value="${c.id}" ${catalogFilter===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:''}</div><div id="listRows"></div></div>`}
function listRows(){
 if(!$('#listRows'))return;
 let ids=focus==='home'?layerIds():focus==='saved'?[...marksSaved]:focus==='all'?Object.keys(nodes):[focus,...related(focus)];
 let q=$('#catalog-q').value;
 let filtered=findNodes(q,focus==='all'?catalogFilter:'all').filter(n=>ids.includes(n.id));
 if(!q)filtered.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));
 $('#nodecount').textContent=filtered.length+' 个条目';
 $('#listRows').innerHTML=filtered.length?filtered.map(n=>lineNode(n,'pick',n.summary)).join(''):`<div class="empty">${focus==='saved'&&!marksSaved.size?'在节点详情中点击书签图标，即可在这里找到它。':'没有找到匹配的条目，请更改关键词或分类。'}<br>${btn('go:all','grid','查看全部资源')}</div>`;
 all('#listRows .line-node').forEach(n=>n.classList.toggle('on',n.dataset.act==='pick:'+selected));
}
// Full names and API identifiers remain available in tooltips, search and the inspector.
const shortGraphNames={
 externalid:'External ID',collab:'B2B Guest',b2bdirect:'Direct connect',crosssync:'Cross-tenant',mto:'MTO',licensesku:'subscribedSku',plan:'servicePlanId',grouplicense:'Group licensing',
 upn:'UPN',member:'userType',nested:'组成员关系',registereddev:'Registered',joineddev:'Entra joined',hybriddev:'Hybrid joined',dirscope:'Role scope',customrole:'Custom role',appadmin:'应用与代理管理',cloudappadmin:'企业应用管理',pra:'PRA',useradmin:'User Admin',authadmin:'验证方法管理',caadmin:'策略管理',lockedau:'Restricted AU',eligible:'Eligible',activeassignment:'Active',workflow:'Join · Move · Exit',
 strength:'验证组合要求',passkey:'Passkey / FIDO2',tap:'TAP',sspr:'SSPR',location:'Named location',endpointdef:'Endpoint',clouddef:'Cloud security',maildef:'Office 365',pvaudit:'Purview Audit',irm:'Insider Risk',encryptlabel:'文件使用权限',
 appid:'Client ID',manifest:'Manifest',publisher:'Publisher',appowner:'App owner',publicclient:'SPA / Native',confidential:'Server app',pkce:'授权码保护',clientsecret:'Client secret',certificate:'keyCredentials',appuri:'identifierUris',preauthorized:'API 客户端',spowner:'SP owner',gallery:'App gallery',requireassign:'分配与登录',principalgrant:'Principal',allgrant:'AllPrincipals',approval:'Consent review',resourceapi:'resourceId',mapping:'Attribute map',workload:'Workload ID',sysmi:'System identity',usermi:'User identity',agentidentity:'Agent ID',agentblue:'Blueprint',
 graphme:'Graph · /me',graphusers:'Graph · /users',membershipapi:'memberOf',graphdelta:'deltaLink',notify:'Notifications',throttle:'HTTP 429',searchapi:'Search API',connector:'Copilot 连接器',externalitem:'externalItem',tenantclaim:'tid / oid / iss',cae:'CAE',listsselected:'Selected · List',itemsselected:'Selected · Item',filesselected:'Selected · File',
 azassign:'角色与作用域',dataactions:'DataActions',accessadmin:'访问权管理',rbacadmin:'分配管理',bicep:'Bicep',initiative:'Initiative',blobreader:'Blob · Read',blobwriter:'Blob · Write',fileshare:'Azure Files',storqueue:'Queue Storage',tabledata:'Table Storage',sas:'SAS',kvkey:'Key Vault · Key',kvsecret:'Secret',kvcert:'Certificate',disk:'Managed disk',vmss:'VMSS',acr:'ACR',containerapps:'Container Apps',nsg:'NSG',peering:'VNet peering',dns:'Azure DNS',logworkspace:'Log Analytics',insights:'App Insights',activitylog:'Activity log',alert:'Monitor alerts',integration:'Integration',servicebus:'Service Bus',eventgrid:'Event Grid',apim:'APIM',logicapps:'Logic Apps',postgres:'Flexible Server',devproject:'Project',devrepo:'Azure Repos',devpipeline:'Pipelines',
 teamsite:'Team site',commsite:'发布与阅读',sitepage:'sitePage',sitequota:'Site storage',sporgadmin:'站点与共享管理',spowners:'Owners',spmembers:'Members',spvisitors:'Visitors',contribute:'Contribute',listitem:'listItem',column:'columnDefinition',restrictedsite:'RAC',blockdownload:'浏览器访问',containersp:'Embedded',containerlabel:'容器保护',drivetype:'driveType',packagefile:'Package',versions:'File versions',uploadsession:'Upload session',odrestricted:'允许组限制',unmanaged:'设备访问限制',odpolicy:'外部访问范围',sharepermission:'permission',shareurl:'sharedDriveItem',handover:'文件与保留',
 teamsadmin:'Teams Admin',federatedchat:'External access',teamsapp:'App availability',rsc:'RSC',chatroom:'Chat',meetingpolicy:'会议功能控制',meetingrole:'演示与参与',recording:'Recording',submission:'Submission',outcome:'Outcome',event:'Event',roommail:'Room mailbox',todolist:'To Do',notebook:'Notebook',bookings:'预约服务',datasecurity:'Security role',runonly:'Run-only',fabricworkspace:'Workspace',onelake:'Fabric 数据湖',semantic:'Build',scopetag:'Scope tags',appguard:'MAM',configprofile:'配置与分配',excelbook:'Workbook',caldelegate:'Delegate',powerpages:'网站与表权限',studio:'智能体和连接',domainservices:'Domain Services',cloudsync:'Cloud Sync',secattr:'授权属性',appdeveloper:'App Developer',workloadca:'应用访问条件',secdefault:'默认身份保护',odsync:'Sync app',extension:'扩展属性'
};
function shortSub(n){
 if(shortGraphNames[n.id])return shortGraphNames[n.id];
 const subs={hybrid:'Connect / Cloud Sync',orglink:'组织成员共享',mfa:'MFA',claims:'aud / tid / scp / roles',aks:'AKS 集群',authmethod:'Passkeys · MFA',defender:'威胁检测与响应',arm:'ARM 管理面',lock:'只读与防删',billing:'成本与账单',copilot:'组织数据与 AI',calendar:'日历和资源邮箱',spgroup:'站点成员角色',inheritance:'继承与独立权限',splevel:'完全控制 / 编辑 / 读',distgroup:'邮件组类型',officefile:'Word · Excel · PPT',req:'权限请求清单',apppermission:'App-only',credential:'证书与机密',grant:'委托授权记录',assignment:'App role assignment',mg:'管理层级',selected:'精选资源权限',approle:'App roles',orgchart:'主管与下属',azrbac:'主体、角色、范围',scope:'委托 · scp',authcode:'Code + PKCE',obo:'OBO',rolegrp:'目录特权组',offboard:'用户离开后的保留',privateaccess:'网络访问',cross:'跨组织协作',federation:'身份联合',group:'成员与所有者',identity:'身份',managed:'Managed identity'};
 return subs[n.id]||n.sub
}
function canvasHTML(){
 return `<div id="canvas" tabindex="0" aria-label="可缩放关系图。用方向键平移，按加减号缩放，按 0 适应画布"><div id="stage" style="width:${layout.w}px;height:${layout.h}px">
 ${layout.dense?layerStage():`<svg class="wires" viewBox="0 0 ${layout.w} ${layout.h}" aria-hidden="true">${layout.links.map(e=>drawEdge(e,false)).join('')}</svg>
 ${layout.pts.map(p=>{let n=nodes[p.id],long=n.name.length>12||n.name.replace(/[^\u4e00-\u9fff]/g,'').length>6;
 return `<button data-id="${p.id}" data-act="pick:${p.id}" class="node ${p.hub?'hub':''} ${long?'long':''}" style="left:${p.x-p.w/2}px;top:${p.y-p.h/2}px;width:${p.w}px;height:${p.h}px" title="${esc(n.name)} · ${esc(n.sub)}" aria-label="${esc(n.name)}，${esc(n.sub)}">
 ${mark(n.icon,p.hub?(layout.mobile?34:47):(layout.mobile?28:35))}<span class="nodeText"><strong>${esc(({bookings:'Bookings',defender:'Defender XDR',copilot:'M365 Copilot',officefile:'Office 文档',distgroup:'邮件组',defaultscope:'.default',authmethod:'认证方法',privateaccess:'全局安全访问',directoryrole:'目录角色'})[n.id]||n.name)}</strong><small>${esc(focus==='home'?homeText[p.id]:shortSub(n))}</small></span></button>`}).join('')}`}</div>
 ${layout.dense?`<div class="depth-path" aria-live="polite"></div>`:`<div class="map-legend">${[['','目录关系'],['access','授权与访问'],['data','服务关联']].map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div>`}
 <div class="mapcontrols">${layout.dense?'<button class="ib branch-btn" type="button" data-act="branchmenu" aria-label="放大分支" title="放大分支">'+icon('network',18)+'<span>放大分支</span></button>'+ib('searchlayer','search','在图中定位节点','locate-btn',18):''}<div class="zoomset">${ib('minus','minus','缩小', '',17)}<button class="pct" data-act="reset" title="适应画布">100%</button>${ib('plus','plus','放大','',17)}</div>${ib('reset','zoom','适应画布','fit-btn',19)}${ib('wide','expand','专注视图','wide-btn',18)}</div>
 <div class="map-hover" role="tooltip"></div></div>`
}
function drawEdge(e,exporting){
 let color=exporting?['#839ed7','#916fdb','#44a8a6'][e.t]:'var(--line'+e.t+')',w=labelWidth(e.l)+13;
 return `<g class="edge e${e.t}" data-a="${e.a}" data-b="${e.b}"><path d="${e.d}" fill="none" stroke="${color}" stroke-width="1.9" ${e.t===1?'stroke-dasharray="6 5"':''} stroke-linecap="round"/>${e.l?`<rect x="${e.x-w/2}" y="${e.y-11}" rx="5" width="${w}" height="22" fill="${exporting?'#f7faff':'var(--canvas)'}"/><text x="${e.x}" y="${e.y+4.5}" text-anchor="middle" font-size="13" fill="${exporting?'#43577b':'var(--label'+e.t+')'}">${esc(e.l)}</text>`:''}</g>`
}
function labelWidth(text){return Array.from(text||'').reduce((n,c)=>n+(c.charCodeAt(0)>255?13:7),0)}
function setCamera(){
 const el=$('#stage');if(!el)return;
 let c=$('#canvas');let w=c.clientWidth,h=c.clientHeight;
 view.x=Math.min(w-56,Math.max(view.x,56-layout.w*view.z));view.y=Math.min(h-65,Math.max(view.y,32-layout.h*view.z));
 el.style.transform=`translate(${view.x}px,${view.y}px) scale(${view.z})`;
 $('.pct').textContent=Math.round(view.z/view.fit*100)+'%';
 c.style.backgroundPosition=`${view.x%21}px ${view.y%21}px`;
}
function fitGraph(){
 let c=$('#canvas');if(!c||!c.clientWidth)return;
 let w=c.clientWidth,h=c.clientHeight-(layout.mobile?48:73),m=layout.mobile?0:14;
 if(layout.dense){
   if(branchZoom){branchZoom='';branchButton();resetNetworkFocus();paintBranch('')}
   const width=w-(layout.mobile?12:30),height=c.clientHeight-(layout.mobile?61:78);
   const plan=layeredOverview(width/Math.max(20,height));
   if(plan.key!==layout.key){
     layout=plan;const stage=$('#stage');
     stage.style.width=layout.w+'px';stage.style.height=layout.h+'px';
     stage.innerHTML=layerStage();updateInspector();
   }
   let f=Math.min(width/layout.w,Math.max(10,height)/layout.h,1.4);
   view={fit:f,z:f,x:(w-layout.w*f)/2,y:(height-layout.h*f)/2+(layout.mobile?6:12)};
   setCamera();return;
 }
 let f=Math.max(.1,Math.min((w-2*m)/layout.w,(h-2*m)/layout.h,layout.mobile?1.2:1.35));
 if(layout.mobile&&w<=520)f=Math.max(f,Math.min((w-2*m)/layout.w,.86));
 view={fit:f,z:f,x:(w-layout.w*f)/2,y:Math.max(m,(h-layout.h*f)/2)+(layout.mobile?0:10)};
 setCamera();
}
function zoom(z,x,y){
 let c=$('#canvas');if(!c)return;
 let f=Math.max(view.fit*.45,Math.min(layout.dense?Math.max(2,view.fit*4):view.fit*3.5,z));
 x=x??c.clientWidth/2;y=y??(c.clientHeight-55)/2;
 view.x=x-(x-view.x)*f/view.z;view.y=y-(y-view.y)*f/view.z;view.z=f;setCamera()
}
function highlight(id){
 if(layout?.dense){paintBranch(id);return}
 let near=new Set([id]);all('.edge').forEach(el=>{let hit=el.dataset.a===id||el.dataset.b===id;
 if(hit){near.add(el.dataset.a);near.add(el.dataset.b)}
 el.classList.toggle('emph',!!id&&hit);el.classList.toggle('dim',!!id&&!hit)});
 all('.node').forEach(el=>el.classList.toggle('dim',!!id&&!near.has(el.dataset.id)));
}
function bindGraph(){
 let canvas=$('#canvas'),pts=new Map(),drag=false,dist=0,skipUntil=0,downPt;
 mapWatch=new ResizeObserver(()=>{if(!canvas.isConnected)return;if(small()!==layout.mobile){renderMap();return}fitGraph()});mapWatch.observe(canvas);
 fitGraph();
 canvas.addEventListener('wheel',e=>{e.preventDefault();let r=canvas.getBoundingClientRect();zoom(view.z*Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0018),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 canvas.addEventListener('pointerdown',e=>{
   if(e.target.closest('.mapcontrols')||e.button!==0)return;
   pts.set(e.pointerId,[e.clientX,e.clientY]);downPt=[e.clientX,e.clientY];
   if(pts.size===2){let [a,b]=[...pts.values()];dist=Math.hypot(a[0]-b[0],a[1]-b[1]);drag=true}
   if(!e.target.closest('button'))canvas.setPointerCapture(e.pointerId)
 });
 canvas.addEventListener('pointermove',e=>{
    let p=pts.get(e.pointerId);if(!p)return;
    if(!drag&&Math.hypot(e.clientX-downPt[0],e.clientY-downPt[1])<5)return;
    if(!drag){drag=true;canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');highlight('')}
    pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size>=2){let [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=canvas.getBoundingClientRect();if(dist>1)zoom(view.z*d/dist,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);dist=d}
    else{view.x+=e.clientX-p[0];view.y+=e.clientY-p[1];setCamera()}
 });
 function done(e){pts.delete(e.pointerId);if(!pts.size){if(drag)skipUntil=Date.now()+170;drag=false;canvas.classList.remove('dragging')}}
 ['pointerup','pointercancel','lostpointercapture'].forEach(t=>canvas.addEventListener(t,done));
 canvas.addEventListener('click',e=>{if(Date.now()<skipUntil&&!e.target.closest('.mapcontrols')){e.preventDefault();e.stopPropagation()}},true);
 canvas.addEventListener('dblclick',e=>{let n=e.target.closest('.node');if(n)goMap(n.dataset.id)});
 if(layout.dense){
  canvas.addEventListener('click',e=>{if(!e.target.closest('button,.mapcontrols'))resetNetworkFocus()});
  canvas.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||drag)return;const n=e.target.closest('.tree-node');if(n&&n!==e.relatedTarget?.closest?.('.tree-node'))paintBranch(n.dataset.id)});
  canvas.addEventListener('pointerout',e=>{if(e.target.closest('.tree-node')&&!e.relatedTarget?.closest?.('.tree-node'))paintBranch('')});
  canvas.addEventListener('focusin',e=>{if(e.target.matches('.tree-node:focus-visible'))paintBranch(e.target.dataset.id)});
  canvas.addEventListener('focusout',e=>{if(e.target.matches('.tree-node'))paintBranch('')});
 }else for(let el of all('.node',canvas)){
   el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!drag)highlight(el.dataset.id)});
   el.addEventListener('pointerleave',()=>highlight(''));
 }
 canvas.addEventListener('keydown',e=>{
 if(e.key==='+'||e.key==='=')zoom(view.z*1.18);
 else if(e.key==='-')zoom(view.z/1.18);
 else if(e.key==='0')fitGraph();
 else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();view.x+=({'ArrowLeft':36,'ArrowRight':-36}[e.key]||0);view.y+=({'ArrowUp':36,'ArrowDown':-36}[e.key]||0);setCamera()
 }});
}
function pick(id){
 if(!nodes[id])return;
 selected=id;part='intro';if(narrow()||wide||expandedOverview())mobileDetail=true;
 updateInspector();reflectPanes();setHash();
}
function updateInspector(){
 let n=nodes[selected],el=$('#inspector');if(!el||!n)return;
 let isSaved=marksSaved.has(n.id);
 if(expandedOverview())paintBranch(n.id);
 all('.node').forEach(k=>{let on=k.dataset.id===n.id;k.setAttribute('aria-pressed',on);k.classList.toggle('selected',on)});
 all('#listRows .line-node').forEach(k=>k.classList.toggle('on',k.dataset.act==='pick:'+n.id));
 let info=part==='intro'?`<p class="lead">${esc(n.summary)}</p><h3>${icon('shield',17)}权限边界</h3><p>${esc(n.access)}</p>
 <h3>${icon('link',17)}关联资源</h3>${chipGroup(n.rel,true)}`:
 part==='path'?pathPanel(n):part==='case'?`<h3>${icon('school',18)}校园示例</h3><p>${esc(n.example)}</p><h3>${icon('lab')}试一试</h3>${practiceLinks(n.id)}
 ${tip('如何验证',verifyPoint(n))}`:`<p>以下微软官方资料说明了这个节点的对象关系与权限要求。</p>${sourceChips(n.refs)}${btn('sources','book','全部参考文档','textbutton')}`;
 let mainAction=focus===n.id&&kind==='graph'?'reading:'+n.id:'go:'+n.id;
 el.innerHTML=`<div class="ins-title"><h2>节点详情</h2><div>${ib('save:'+n.id,'bookmark',isSaved?'移除收藏':'收藏节点',isSaved?'marked':'',19)}${ib('hidedetail','close','收起详情','',19)}</div></div>
 <div class="ins-scroll"><div class="entity">${mark(n.icon,51)}<div class="entity-name"><h2>${esc(n.name)}</h2><small>${esc(n.sub)}</small></div></div>
 <div class="subtabs">${[['intro','概览'],['path','路径'],['case','示例'],['refs','资料']].map(([id,name])=>`<button class="${part===id?'on':''}" data-act="part:${id}" aria-pressed="${part===id}">${name}</button>`).join('')}</div>
 <div class="ins-content">${info}</div></div><div class="ins-end">${btn(mainAction,mainAction.startsWith('go:')?'network':'guide',mainAction.startsWith('go:')?'展开关系图':'阅读完整说明','primary block')}</div>`;
 $('.mini-selected').innerHTML=`${mark(n.icon,24)}<b>${esc(n.name)}</b><span>查看详情</span>`;
}
const pathTypes={
 azure:['Azure 权限继承','以订阅内的 Blob 为例，沿祖先作用域向下检查。','mg|跨订阅分配角色与策略','subscription|确认当前目录和订阅','rg|检查从上级继承的分配','storage|核对账户级资源授权','blob|检查容器作用域和数据权限','角色授权可累加。还要检查分配条件、适用拒绝与网络。管理锁通常只影响控制面。'],
 files:['站点到文件','以一个团队文档为例，寻找最近的独立权限边界。','spsite|检查站点种类和成员来源','library|默认继承，也可单独授权','folder|核对父文件夹的授权','driveitem|确认原件和目标操作','sharing|叠加有效的链接与直接访问','若某层打断继承，请从该层实际保留的授权继续核对。只读链接不会覆盖原有的编辑权。'],
 drive:['个人盘文件共享','以学校账号分享个人盘文件为例。','externalshare|检查组织与站点的共享上限','onedrive|确认是工作盘还是个人账户','folder|核实上级共享范围','driveitem|查看文件的独立权限','sharing|验证链接范围与接收人','组织策略还可能限制外部共享、下载和转发。'],
 identity:['按组管理应用访问','以一名参与社团的学生为例。','tenant|定位实际资源所在的目录','user|确认当前登录的用户对象','group|核对直接成员与嵌套关系','assignuser|看企业应用中的具体分配','approle|由应用校验业务角色','登录状态、许可和角色分别核对。部门、主管等属性不能直接推导出资源权限。'],
 apps:['应用访问组织资源','以应用读取指定站点为例。','registration|开发者声明需要的权限','sp|定位本租户的客户端实例','assignment|管理员授予 API 应用角色','access|取得面向该 API 的令牌','selected|检查站点上是否分配了角色','本例使用应用身份。用户委托还要同时检查用户自身权限和委托同意。'],
 tokens:['用户委托路径','以网站读取本人资料为例。','authcode|用户登录并完成授权码流程','grant|确认已同意的委托范围','access|获得面向 Graph 的令牌','graph|目标 API 校验受众与范围','user|读取当前登录人的基本资料','登录所用的 ID 令牌与交给 Graph 的访问令牌用途不同。'],
 teams:['频道文件路径','以标准频道中新上传的文件为例。','mgroup|团队的组成员关系','team|定位宿主团队','channel|确认是标准频道','site|进入父团队站点','library|默认库内对应的文件夹','专用、共享频道各有独立站点。私聊新上传文件通常存放在发送人的 OneDrive。'],
 govern:['治理与审批','以两周有效的临时访问为例。','catalog|列出允许申请的组织资源','package|组合组、应用和站点角色','review|按规则复核成员资格','audit|核查分配与回收记录','到期回收特定分配后，应继续核对其他授权路径。'],
 m365:['邮箱代理访问','以成员代为管理活动邮箱为例。','user|确认操作者的工作账户','mail|定位目标邮箱所在组织','mailbox|核实内容读取与发送委派','calendar|单独核对日历共享范围','Full Access、Send As 与代发分别授权。客户端入口和产品许可无法替代委派。'],
 power:['业务应用的数据访问','以共享一款登记应用为例。','environment|确认工作环境与访问范围','apps|检查用户是否获准运行应用','flows|识别下游调用的连接身份','dataverse|核对表、记录和字段权限','若应用直接访问数据源，则按对应的连接和用户身份检查。'],
 secure:['受保护内容','以托管设备查看学校资料为例。','intune|获取受管设备状态','compliance|检查合规要求','ca|评估登录与访问条件','label|核实文件加密与使用限制','dlp|核对外发、复制等操作的策略','各项由不同服务负责，列出的是人工核对路径，实际执行顺序取决于请求。']
};
function pathPanel(n){
 if(n.branch){
   const trail=showLayerDetail(n.id);
   return `<h3>${icon('route',17)}全景中的位置</h3><p>按主题逐层定位。点击名称可查看该节点的定义和授权边界。</p><div class="access-rail">${trail.map(id=>`<button data-act="reading:${id}" class="${id===n.id?'current':''}">${mark(nodes[id].icon,25)}<span><b>${esc(nodes[id].name)}</b><small>${esc(nodes[id].sub)}</small></span></button>`).join('')}</div>
   <p class="p-note">这是主题路径，实际权限还需核对授权主体和作用域。</p><h3>${icon('shield',17)}核对权限</h3><p>${esc(n.access)}</p>${practiceLinks(n.id)}`;
 }
 const route=pathTypes[n.cat==='workloads'?'azure':n.cat];
 return `<h3>${icon('route',17)}${route[0]}</h3><p>${route[1]}</p><div class="access-rail">${route.slice(2,-1).map(row=>{let [id,d]=row.split('|');return `<button data-act="reading:${id}" class="${id===n.id?'current':''}">${mark(nodes[id].icon,25)}<span><b>${nodes[id].name}</b><small>${d}</small></span></button>`}).join('')}</div><p class="p-note">${route.at(-1)}</p>`;
}
function verifyPoint(n){
 if(['files','drive','teams'].includes(n.cat))return '核对原件位置、站点成员、上级继承以及“管理访问权限”中显示的直接共享和链接。';
 if(['azure','workloads'].includes(n.cat))return '先确认当前目录和订阅，再看目标资源的“访问控制 (IAM)”，区分继承的角色与本级授权。';
 if(['apps','tokens'].includes(n.cat))return '对照应用注册的 API 权限、企业应用的授权与分配，以及目标资源上的实际访问范围。';
 if(n.cat==='govern')return '区分已生效和仅报告的策略。若有相应权限，可查看登录日志、审核日志及角色激活时间。';
 return '先确认自己所在的组织、产品许可和直接组关系，再到目标服务核对相应角色。'
}
function practiceLinks(id){
 let n=nodes[id],keys=Object.keys(cases).filter(k=>cases[k].ids.includes(id));
 if(!keys.length)keys=[({apps:'entry',tokens:'graph',identity:'entry',govern:'pim',azure:'azure',workloads:'azure',files:'file',drive:'file',teams:'team',m365:'mail',power:'report',secure:'file'})[n.cat]||'file'];
 return `<div class="practice">${keys.slice(0,3).map(k=>btn('case:'+k,'lab',cases[k].title,'soft')).join('')}</div>`;
}
function reading(id){
 let n=nodes[id];
 showModal(n.name,`<div class="modal-body prose"><div class="entity">${mark(n.icon,45)}<div><b>${esc(n.sub)}</b><small>${esc(cats[n.cat].name)}</small></div></div>
 <p>${esc(n.summary)}</p><h3>权限边界</h3><p>${esc(n.access)}</p><h3>校园示例</h3><p>${esc(n.example)}</p>${practiceLinks(id)}<h3>关联资源</h3>${chipGroup(related(id))}<h3>微软官方资料</h3>${sourceChips(n.refs)}</div>`)
}
function reflectPanes(){
 document.body.classList.toggle('wide',wide);
 document.body.classList.toggle('with-side',sideOpen);
 document.body.classList.toggle('with-detail',mobileDetail);
 document.body.classList.toggle('ins-closed',!!windowHide&&page==='map');
 if($('.wide-btn')){$('.wide-btn').innerHTML=icon(wide?'shrink':'expand');$('.wide-btn').title=wide?'退出专注视图':'专注视图';$('.wide-btn').setAttribute('aria-label',$('.wide-btn').title)}
}
let windowHide=false;
function exportGraph(){
 if(!layout||kind!=='graph')return;
 if(layout.dense)return exportLayers();
 const {pts,links,w,h}=layout;
 const obj=pts.map(p=>{
   let n=nodes[p.id],act=n.id===selected,size=p.hub&&!layout.mobile?42:30;
   let cy=p.y+(p.hub&&!layout.mobile?18:0),l=p.hub&&!layout.mobile?p.x:p.x-p.w/2+size+20;
   let i=n.icon,body=marks[i]?`<image width="${size}" height="${size}" href="${marks[i]}"/>`:mark(i,size).replace(/<span[^>]*>|<\/span>/g,'');
   let tx=p.hub&&!layout.mobile?p.x-size/2:p.x-p.w/2+11,ty=p.hub&&!layout.mobile?p.y-52:p.y-size/2;
   let sub=focus==='home'?homeText[n.id]:shortSub(n),room=p.hub&&!layout.mobile?p.w-12:p.w-size-26;
   let font=Math.min(p.hub?19:16,room/Math.max(1,labelWidth(n.name))*13);
   let cut=sub;while(labelWidth(cut)>room-6)cut=cut.slice(0,-1);
   return `<g color="#235ad1"><rect x="${p.x-p.w/2}" y="${p.y-p.h/2}" width="${p.w}" height="${p.h}" fill="#fff" rx="13" stroke="${act?'#2565ef':'#cfdae9'}" stroke-width="${act?2.4:1.3}"/><g transform="translate(${tx} ${ty})">${body}</g><g text-anchor="${p.hub&&!layout.mobile?'middle':'start'}"><text x="${l}" y="${cy-2}" font-size="${font}" font-weight="600" fill="#132038">${esc(n.name)}</text><text x="${l}" y="${cy+18}" font-size="12" fill="#52647c">${esc(cut)}${cut!==sub?'…':''}</text></g></g>`
 }).join('');
 const html=`<svg xmlns="http://www.w3.org/2000/svg" width="${(w+40)*2}" height="${(h+120)*2}" viewBox="0 0 ${w+40} ${h+120}" font-family="Segoe UI, Microsoft YaHei, sans-serif"><rect width="100%" height="100%" fill="#f7faff"/><text x="30" y="39" font-size="20" font-weight="bold" fill="#12294a">Microsoft 云图谱 · ${esc(rootTitle())}</text><g transform="translate(20 50)">${links.map(e=>drawEdge(e,true)).join('')}${obj}</g>${['目录关系','授权与访问','服务关联'].map((t,i)=>`<text x="${30+i*120}" y="${h+90}" font-size="14" fill="${['#375896','#7946b7','#167675'][i]}">${t}</text>`).join('')}</svg>`;
 downloadBlob(html,'image/svg+xml;charset=utf-8','Microsoft-'+rootTitle()+'.svg')
}
