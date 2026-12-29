const panoramaGroups=[
 ['tenant','组织租户','indigo',[
  ['org','domain','orgchart'],
  ['license'],
  ['hybrid'],
  ['cross','guest'],
  ['verified']
 ]],
 ['group','用户与组','indigo',[
  ['user','owner'],
  ['securitygroup','rolegrp'],
  ['mgroup','distgroup'],
  ['dynamic'],
  ['device',['intune','compliance']]
 ]],
 ['entra','Microsoft Entra ID','indigo',[
  ['directoryrole','globaladmin','au','pim'],
  ['catalog',['package','review']],
  ['lifecycle'],
  ['signin','audit']
 ]],
 ['ca','条件访问与安全','teal',[
  ['mfa','authmethod'],
  ['risk'],['defender','sentinel'],
  ['privateaccess'],
  ['purview','label','dlp','retention','ediscovery']
 ]],
 ['registration','应用注册','violet',[
  ['tenantapp'],
  ['redirect'],
  ['credential','federation'],
  ['req',['scope','authcode','obo'],['apppermission','client']],
  ['expose','approle']
 ]],
 ['sp','企业应用','violet',[
  ['assignuser','myapps','assignment'],
  ['grant','consent','adminconsent'],
  ['sso','proxy'],
  ['scim'],
  ['managed']
 ]],
 ['graph','Microsoft Graph 与令牌','violet',[
  ['access','claims','defaultscope'],
  ['idtoken'],
  ['refresh'],
  ['selected']
 ]],
 ['azure','Microsoft Azure','blue',[
  ['mg',['subscription','billing','rg']],
  ['arm',['resource','provider','lock'],'arg','policy'],
  ['azrbac',['roledef','reader','contributor','azowner'],'condition','deny'],
  ['storage','blob'],['vault'],
  ['vm'],['aks'],['webapp','functions'],
  ['vnet','endpoint'],
  ['sql'],['cosmos'],['foundry'],
  ['monitor'],['devops']
 ]],
 ['m365','Microsoft 365 与业务应用','teal',[
  ['mail','mailbox','mailapp','calendar','mailrole'],
  ['officefile'],['onenote'],['loop'],['planner'],['copilot'],
  ['power',['environment','apps','flows','dataverse'],'powerpolicy'],
  ['fabric',['powerbi','rls']]
 ]],
 ['site','SharePoint','green',[
  ['spsite','hub'],
  ['spgroup','siteadmin','splevel'],
  ['library',['folder','inheritance']],
  ['list']
 ]],
 ['onedrive','OneDrive','blue',[
  ['drive','driveitem'],
  ['sharing','orglink','existinglink'],
  ['directshare'],
  ['externalshare','anylink','peoplelink'],
  ['offboard']
 ]],
 ['team','Microsoft Teams 与教育','violet',[
  ['channel'],
  ['privatechannel'],
  ['sharedchannel'],
  ['chat'],['meeting'],
  ['sds',['educlass','eduuser','homework']]
 ]]
];

// One canonical path per concept. Other visible relationships appear when the node is focused.
const hierarchy=new Map();
function indexBranch(value,parent='',level=1){
 const [id,...children]=typeof value==='string'?[value]:value;
 if(!exists(nodes,id)||hierarchy.has(id))throw Error('Invalid panorama node '+id);
 const n={id,level,parent,children:[]};hierarchy.set(id,n);
 n.children=children.map(child=>indexBranch(child,id,level+1));return n;
}
for(const [id,,,branches] of panoramaGroups)indexBranch([id,...branches]);
for(const {id,branch} of Object.values(nodes)){
 if(!branch)continue;
 const parent=hierarchy.get(branch);
 if(!parent||parent.level>=4)throw Error('Invalid expansion parent '+branch+' for '+id);
 parent.children.push(indexBranch(id,branch,parent.level+1));
}
if(hierarchy.size!==total||homeIds.some(k=>hierarchy.get(k)?.level!==1))throw Error('Panorama coverage mismatch');
const maxLevel=Math.max(...Array.from(hierarchy.values(),n=>n.level));
let depth=1;
function layerIds(level=depth){return level===1?homeIds:Array.from(hierarchy.values()).filter(n=>n.level<=level).map(n=>n.id)}
function depthControl(){
 return `<label class="depth-control" title="逐层展开资源，选最后一项可同时显示全部节点">${icon('layers',17)}<span>显示层数</span><select id="depth" aria-label="显示层数">${Array.from({length:maxLevel},(_,i)=>{
 let l=i+1;return `<option value="${l}" ${depth===l?'selected':''}>${l} 层 · ${l===maxLevel?'全部 ':''}${layerIds(l).length} 项</option>`}).join('')}</select></label>`
}
function setDepth(value){
 if(focus!=='home')return;
 depth=Math.min(maxLevel,Math.max(1,parseInt(value,10)||1));
 while(hierarchy.get(selected)?.level>depth)selected=hierarchy.get(selected).parent;
 part='intro';windowHide=false;mobileDetail=sideOpen=wide=false;renderPage(true);
 $('#depth')?.focus({preventScroll:true});
}
const expandedOverview=()=>page==='map'&&kind==='graph'&&focus==='home'&&depth>1;
function showLayerDetail(id){
 const trail=[];
 for(let n=hierarchy.get(id);n;n=hierarchy.get(n.parent))trail.unshift(n.id);
 return trail;
}
const conciseNames={
 officefile:'Office 文档',distgroup:'邮件组',authmethod:'验证方法',dist:'通讯组',directoryrole:'目录角色',spgroup:'站点权限组',apppermission:'应用权限',adminconsent:'管理员同意',
 owner:'所有者',rg:'资源组',mailapp:'邮箱应用授权',spsite:'站点与站点集',sentinel:'Sentinel',defender:'Defender XDR',intune:'Intune',authcode:'授权码流',guest:'来宾与外部成员',mgroup:'Microsoft 365 组',rolegrp:'角色分配组',privateaccess:'全局安全访问',verified:'可验证凭据',
 defaultscope:'.default',claims:'令牌声明',client:'客户端凭据流',roledef:'角色定义',offboard:'离校文件保留',copilot:'M365 Copilot',reader:'Reader',azowner:'Owner',contributor:'Contributor',azrbac:'Azure RBAC',blob:'Blob 容器与对象',webapp:'Web 应用',cosmos:'Cosmos DB',sql:'Azure SQL',foundry:'Microsoft Foundry',devops:'Azure DevOps',arg:'资源清单查询',arm:'资源管理器',vnet:'虚拟网络',mg:'管理组',power:'Power Platform',apps:'Power Apps',flows:'Power Automate',dataverse:'Dataverse',fabric:'Microsoft Fabric',powerbi:'Power BI',purview:'Microsoft Purview',compliance:'设备合规性',globaladmin:'全局管理员',oidc:'OIDC',homework:'作业与提交',sds:'学校数据同步',assignment:'应用角色分配',grant:'委托同意记录',access:'访问令牌',obo:'代理用户调用',sp:'企业应用',auth:'身份验证',
 selected:'Sites.Selected',review:'访问评审',lifecycle:'生命周期工作流',mail:'Exchange Online',mailbox:'共享邮箱',calendar:'日历与会议室',onedrive:'OneDrive',subscription:'Azure 订阅',license:'许可与服务计划',storage:'存储账户',hybrid:'混合身份',externalshare:'外部共享策略',eduuser:'教师和学生',educlass:'班级与课程',meeting:'会议与录制',team:'Microsoft Teams',resource:'资源实例',guestuser:'来宾',mailrole:'邮件角色组',token:'令牌',signin:'登录日志',credential:'应用凭据',cross:'跨租户访问',tenantapp:'单租户与多租户',expose:'公开 API',static:'静态权限',federation:'身份联合'
};
function layerStage(){
 const {w,h,pts,links}=layout;
 return `<svg class="wires" viewBox="0 0 ${w} ${h}" aria-hidden="true">
 ${links.map(e=>`<g class="edge ${e.cross?'bridge':e.primary?'trunk':'stem'}" data-a="${e.a}" data-b="${e.b}" style="--branch:${e.color}"><path d="${e.d}"/></g>`).join('')}<g class="peers"></g></svg>
 ${[...pts].sort((a,b)=>Number(b.hub)-Number(a.hub)).map(p=>{
   const main=p.level===1,n=nodes[p.id],label=esc(n.name+' · 第 '+p.level+' 层 · '+n.sub);
   return `<button class="node tree-node tier-${p.level} ${p.hub?'center-node':''}" data-id="${p.id}" data-level="${p.level}" data-act="pick:${p.id}" aria-label="${label}" title="${label}" style="left:${p.x-p.w/2}px;top:${p.y-p.h/2}px;width:${p.w}px;height:${p.h}px;--branch:${p.color};--label-size:${p.font}px">
    ${main?mark(n.icon,p.hub?48:27):'<i aria-hidden="true"></i>'}<strong>${esc(p.title)}</strong></button>`
 }).join('')}`;
}
function paintBranch(id){
 if(!layout?.dense||!$('#stage'))return;
 const key=id||selected,trail=showLayerDetail(key),path=trail[0]==='entra'?trail:['entra',...trail];
 const target=$('.depth-path'),peers=$('.peers'),focusNode=layout.ref.get(key);
 if(!target||!peers||!focusNode)return;
 const centered=branchZoom&&key===branchZoom;
 const active=key!=='entra'&&!centered,seen=new Set(path),direct=new Set(),nearby=new Set();
 all('#stage .edge').forEach(g=>{
   const {a,b}=g.dataset,branch=!g.classList.contains('bridge')&&seen.has(a)&&seen.has(b);
   const linked=a===key||b===key;
   if(linked){direct.add(a);direct.add(b)}
   g.classList.toggle('emph',active&&(branch||linked));
   g.classList.toggle('quiet',centered?layout.ref.get(b).root!==branchZoom:active&&!(branch||linked));
 });
 const more=active?related(key).filter(v=>layout.ref.has(v)&&!direct.has(v)&&!seen.has(v)):[];
 peers.innerHTML=more.map(v=>{
    nearby.add(v);
    return `<path data-a="${key}" data-b="${v}" d="${layout.wire(focusNode,layout.ref.get(v))}"/>`;
 }).join('');
 all('.tree-node').forEach(b=>{
   const v=b.dataset.id;
   b.classList.toggle('onpath',active&&seen.has(v));
   b.classList.toggle('linked',active&&!seen.has(v)&&(direct.has(v)||nearby.has(v)));
   b.classList.toggle('quiet',centered?layout.ref.get(v).root!==branchZoom:active&&!seen.has(v)&&!direct.has(v)&&!nearby.has(v));
   b.classList.toggle('current',active&&key===v);
 });
 target.innerHTML=`<span class="layer-number">${key==='entra'?'中心节点':`第 ${trail.length} 层`}</span>${path.map((k,i)=>`${i?icon('right',13):''}<span>${esc(nodes[k].name)}</span>`).join('')}`;
}
function layerSearch(){
 showModal('在当前图谱中定位',`<div class="findbar">${icon('search',21)}<input type="search" id="find-layer" placeholder="按名称、权限或英文术语查找" aria-label="在当前层数中查找"><kbd>Esc</kbd></div><div id="hits" class="results"></div><div class="search-foot">Enter 放大定位　按 0 或点击适应画布恢复全景</div>`,'search-modal');
 const input=$('#find-layer');const allowed=new Set(layerIds());
 function results(){
   const matched=findNodes(input.value).filter(n=>allowed.has(n.id));
   searchIndex=0;
   $('#hits').innerHTML=`<div class="minor">前 ${depth} 层 · ${matched.length} 项匹配</div>${matched.map(n=>lineNode(n,'locate')).join('')||'<div class="empty">当前层数中没有匹配项，请试试展开全部层级。</div>'}`;
   $('#hits').scrollTop=0;$('#hits button')?.classList.add('chosen');
 }
 input.addEventListener('input',results);results();
}
function focusLayerNode(id){
 if(!expandedOverview())return;
 let p=layout.ref.get(id);if(!p)return;
 branchZoom='';branchButton();
 selected=id;part='intro';updateInspector();setHash();
 const c=$('#canvas');
 view.z=Math.max(view.fit*1.45,Math.min(c.clientWidth/(p.w+70),1.42));
 view.x=c.clientWidth/2-p.x*view.z;view.y=(c.clientHeight-55)/2-p.y*view.z;setCamera();
 c.focus({preventScroll:true});
}
function exportLayers(){
 const {w,h,pts,links}=layout;
 const wires=links.map(e=>`<path data-a="${e.a}" data-b="${e.b}" d="${e.d}" fill="none" stroke="${e.color}" opacity="${e.cross?.56:.72}" stroke-width="${e.primary?3.4:2}" ${e.cross?'stroke-dasharray="7 5"':''}/>`).join('');
 const vertices=pts.map(p=>{
  const main=p.level===1,c=p.color,x=p.x-p.w/2,y=p.y-p.h/2;
  const font=p.font,round=p.hub?20:main?13:16;
  const label=p.title,iconId=nodes[p.id].icon,size=p.hub?46:26;
  const symbol=marks[iconId]?`<image width="${size}" height="${size}" href="${marks[iconId]}"/>`:mark(iconId,size).replace(/<span[^>]*>|<\/span>/g,'');
  const imgX=p.hub?p.x-size/2:x+10,imgY=p.hub?y+10:p.y-size/2;
  const tx=p.x+(main&&!p.hub?17:0),ty=p.y+font*.34+(p.hub?25:0);
  const px=Math.min(font,(p.w-(main&&!p.hub?49:14))*12.4/labelWidth(label));
  return `<g data-id="${p.id}" data-level="${p.level}"><title>${esc(nodes[p.id].name)}</title><rect x="${x}" y="${y}" width="${p.w}" height="${p.h}" rx="${round}" fill="white" stroke="${c}" stroke-width="${p.hub?3:main||p.id===selected?2:1.2}" stroke-opacity="${main?1:.55}"/>
  ${main?`<rect x="${x}" y="${y}" width="${p.w}" height="${p.h}" rx="${round}" fill="${c}" opacity=".08"/>`:''}
  ${main?`<g transform="translate(${imgX} ${imgY})">${symbol}</g>`:''}
  <text x="${tx}" y="${ty}" font-size="${px}" font-weight="${main?700:p.level===2?600:450}" fill="#152843" text-anchor="middle">${esc(label)}</text></g>`
 }).join('');
 const data=`<svg xmlns="http://www.w3.org/2000/svg" width="${2*(w+48)}" height="${2*(h+118)}" viewBox="0 0 ${w+48} ${h+118}" font-family="Segoe UI,Microsoft YaHei,sans-serif"><rect width="100%" height="100%" fill="#f5f8fd"/><text x="24" y="39" font-weight="bold" font-size="23" fill="#14213b">Microsoft 云图谱 · 组织全景　${depth} 层 · ${pts.length} 个节点</text><g transform="translate(24 62)">${wires}${vertices}</g><text x="24" y="${h+94}" font-size="15" fill="#536580">实线连接主题分支，虚线表示跨服务关联。连线不代表实际权限继承。</text></svg>`;
 downloadBlob(data,'image/svg+xml;charset=utf-8','Microsoft-组织全景-'+depth+'层-'+pts.length+'节点.svg');
}
