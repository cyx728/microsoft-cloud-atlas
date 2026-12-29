const lessons={
 model:{title:'应用注册与企业应用',desc:'从一个校园作品库看清 application 和 servicePrincipal 的区别，以及同一个应用如何进入多个租户。',icon:'blocks',refs:'app appapi spapi tenantapp',ids:'registration sp tenantapp managed'},
 directory:{title:'组织与目录对象',desc:'从租户、人员、组和设备出发，分清业务组织、身份目录和资源管理范围。',icon:'building',refs:'org default groups au external',ids:'org tenant user guest group device au orgchart'},
 objects:{title:'配置一个应用',desc:'从开发者和使用组织两个角度，逐项读懂应用注册、企业应用菜单里的设置。',icon:'window',refs:'appapi spapi redirect cert scim',ids:'redirect credential expose approle sso scim'},
 ids:{title:'应用与对象 ID',desc:'沿着同一个应用在不同目录中的实例，定位客户端、资源 API 和实际的授权对象。',icon:'badge',refs:'app appapi spapi delegated assign claims',ids:'appid objectid resourceapi appuri manifest scope assignment spowner'},
 grant:{title:'分配、同意与授权',desc:'比较三类记录。允许一个人登录应用、让程序代表用户操作和让后台程序独立访问，是三项不同决定。',icon:'key',refs:'req delegated assign adminconsent permissions',ids:'assignment grant assignuser req consent adminconsent'},
 journey:{title:'登录与令牌流向',desc:'逐步查看授权码、后台任务、代理用户三条路径，比较每次令牌交给谁，以及谁执行最终检查。',icon:'route',refs:'code client obo claims validate',ids:'authcode client obo idtoken access claims refresh'},
 apis:{title:'Microsoft Graph 权限',desc:'同名权限在不同调用身份下覆盖范围不同。展开资源路径可见精选权限如何缩小文件访问范围。',icon:'graph',refs:'graphbase permref selected driveperm',ids:'graph scope apppermission selected driveitem mailapp'},
 resources:{title:'组织资源与访问包',desc:'目录记录身份和授权关系。站点、邮箱、团队和 Azure 资源分别保存在相应服务里，权利管理可集中安排申请与回收。',icon:'boxes',refs:'package pkgroles review cloud teamfiles',ids:'catalog package review mgroup site sp azrbac'},
 workload:{title:'工作负载与智能体',desc:'比较服务器应用、Azure 托管标识与智能体的身份、负责人和业务数据访问范围。',icon:'workload',refs:'entwork midentity agentid agentblue studioauth workloadca',ids:'workload sysmi usermi agentidentity agentblue agentsponsor studio managed'},
 governance:{title:'管理员与策略',desc:'区分管理角色、许可和数据权限。顺着一次请求，查明登录、授权和最终执行各由谁负责。',icon:'shield',refs:'roles compare pim ca logs',ids:'directoryrole globaladmin pim ca signin audit'},
 diagnose:{title:'访问问题排查',desc:'根据现象选择最小范围的核对步骤。所有建议以当前账号可见的记录为准。',icon:'search',refs:'logs audit spfilter myapps selected',ids:'signin audit sp scope sharing'}
};
let lesson='model',tenantMode='multi',grantType='delegated',flowType='auth',flowStep=0,apiMode='user',packageStage=1,panelMode='dev';
function renderSide(group,title,action,items,on){
 return `<nav id="aside" class="sidebar article-side" aria-label="${esc(title)}"><div class="side-head"><h2>${esc(title)}</h2>${ib('side','close','关闭目录','mobileonly')}</div>
 <div class="side-scroll">${Object.entries(items).map(([id,item])=>`<button class="side-row ${on===id?'on':''}" data-act="${action}:${id}" ${on===id?'aria-current="page"':''}>${icon(item.icon,18)}<span>${esc(item.title)}</span></button>`).join('')}</div>
 <div class="side-end"><button class="side-row" data-act="sources">${icon('book')}<span>参考文档</span></button>${btn('home','network','返回资源图谱','soft block')}</div></nav><button class="scrim" data-act="dismiss" aria-label="收起目录"></button>`
}
function artHeading(title,desc,section='Entra 详解'){
 return `<div class="crumbline">${ib('side','menu','打开目录','mobileonly',21)}${mark(section==='Entra 详解'?'entra':'lab',22)}<span>${esc(section)}</span></div>
 <h1>${esc(title)}</h1><p class="deck">${esc(desc)}</p>`
}
function basicTable(head,body,opts=''){return `<div class="tablewrap ${opts}"><table><thead><tr>${head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${body.map(row=>`<tr>${row.map((t,i)=>i?`<td>${esc(t)}</td>`:`<th scope="row">${esc(t)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function articleLinks(lesson){
 let x=lessons[lesson],ls=Object.keys(lessons),next=ls[ls.indexOf(lesson)+1];
 return `<section class="article-more"><h2>在图谱中继续探索</h2>${chipGroup(x.ids.split(' '))}
 <details class="sources-drop"><summary>${icon('book')}微软官方资料（${x.refs.split(' ').length}）${icon('down')}</summary>${sourceChips(x.refs.split(' '))}</details>
 ${next?btn('lesson:'+next,'guide','下一节　'+lessons[next].title,'primary'):btn('page:lab','lab','打开权限实验室','primary')}</section>`;
}
function renderGuide(){
 let x=lessons[lesson];$('#main').innerHTML=renderSide('guide','Entra 详解','lesson',lessons,lesson)+
 `<div class="scroller"><article class="article">${artHeading(x.title,x.desc)}
 <div id="lessonBody" class="lesson-body">${guideBody()}</div>${articleLinks(lesson)}</article></div>`;
}
function fragment(node,caption,detail='',key='',css=''){
 return `<button class="frag ${css}" data-act="reading:${node}">${mark(nodes[node].icon,31)}<span><b>${esc(caption)}</b>${detail?`<small>${esc(detail)}</small>`:''}${key?`<code>${esc(key)}</code>`:''}</span></button>`
}
function diagramHead(title,controls=''){return `<div class="diagram-head"><h2>${esc(title)}</h2>${controls}</div>`}
function conceptsTable(ids){return basicTable(['对象','它记录什么','确定权限时要看什么'],ids.map(i=>[nodes[i].name,nodes[i].summary,nodes[i].access]))}
function guideBody(){
 if(lesson==='model'){
  let multi=tenantMode==='multi';
  return `<section class="sheet diagram">${diagramHead('校园作品库',segmented([['single','单租户'],['multi','多租户']],tenantMode,'tenantmode'))}
  <div class="tenant-model"><div class="realm"><div class="realm-name">${icon('building')}学校甲 <small>归属租户</small></div>
  ${fragment('registration','应用注册','定义应用 · application','appId = gallery-01','important')}
  <div class="flow-label">本地实例</div>${fragment('sp','甲校企业应用','本地授权与分配','id = SP-A')}
  <div class="realm-bottom">${icon('users',16)}甲校摄影社 · 编辑角色</div></div>
  <div class="bridge"><div class="bridge-line ${multi?'':'off'}"></div><span>${multi?'同一 appId':'仅校内'}</span></div>
  <div class="realm alt"><div class="realm-name">${icon('building')}学校乙 <small>使用租户</small></div>
  ${multi?`<div class="remote-ref">${icon('link',19)}<span>引用甲校应用定义<code>appId = gallery-01</code></span></div><div class="flow-label">乙校按策略同意</div>${fragment('sp','乙校企业应用','乙校独立控制授权','id = SP-B')}<div class="realm-bottom">${icon('users',16)}乙校评审组 · 查看角色</div>`:`<div class="quiet-state">${icon('lock',34)}<b>不在乙校目录中实例化</b><p>乙校人员如需参与，可按政策作为来宾进入甲校目录。</p></div>`}</div></div>
  <div class="diagram-caption">示意对象 · 1 个应用定义，${multi?'2':'1'} 个本地服务主体。这里的短 ID 均为虚构。点击方框可查看对象说明。</div></section>
  <h2>同一个产品，为什么出现在不同列表？</h2>${basicTable(['查看位置','这个列表在统计什么','典型操作'],[
  ['应用注册','在当前目录注册的应用定义。按“拥有的应用程序”筛选可以只看你维护的对象。','配置受众、回调、凭据、API 权限和公开的角色。'],
  ['企业应用','本目录内的服务主体。列表可能包含本地开发、微软或第三方应用，以及托管身份等。','按类型筛选，再查看本地用户分配、单点登录、权限和预配。'],
  ['我的应用','当前账户看得见的应用入口。可见性由分配、门户和应用设置共同决定。','启动应用，查看个人可见的应用和权限。']])}
  <h2>四个标识符怎么对齐？</h2>${basicTable(['标识符','甲校示例','乙校示例','定位原则'],[
   ['tenant ID','Tenant-A','Tenant-B','确定操作发生在哪个目录。'],
   ['application.id','AppObj-A','没有本地注册','只标识归属租户中的那一条应用注册。'],
   ['appId / client ID','gallery-01',multi?'gallery-01':'不适用','标识应用本身，可关联多个租户的本地实例。'],
   ['servicePrincipal.id','SP-A',multi?'SP-B':'尚无实例','同名应用在不同租户中使用不同的本地对象 ID。']])}
  ${tip('两个例外','从门户注册通常同时创建本地服务主体。通过 Graph 创建 application 时，服务主体需要单独创建。托管身份则有服务主体，通常没有普通应用注册。')}${btn('lesson:ids','badge','对照应用与对象 ID','soft')}`
 }
 if(lesson==='directory')return `<div class="sheet diagram">${diagramHead('同一位学生身上的几种关系')}<div class="org-tree">${fragment('user','学生账户','学校目录中的用户对象')}<div class="tree-row">${fragment('orgchart','组织隶属','年级、部门、主管')+fragment('mgroup','协作成员','课程组、社团团队')+fragment('license','服务许可','教育版服务计划')+fragment('approle','应用角色','评委、编辑或读者')}</div></div></div>
 <p>同一个人在组织结构上属于某个班，在应用中可能是评委，同时还是一个社团的组所有者。每种关系都应回到它负责的系统里核实。</p>
 <h2>从 Graph 看组织对象</h2>${basicTable(['只读接口示例','适合回答','解读限制'],[
  ['GET /organization','当前租户名称、基本标识与已验证域。','普通 User.Read 只能看到有限的组织属性。'],
  ['GET /me','当前登录用户的个人资料。','需要用户上下文，后台应用没有“我”。'],
  ['GET /me/memberOf','直接加入的组、目录角色及管理单元等。','返回对象可能只有类型和 ID。缺失名称不代表没有对象。'],
  ['GET /me/transitiveMemberOf','包括嵌套关系的目录成员信息。','目录成员关系不保证每种资源都会继承此权限。'],
  ['GET /me/joinedTeams','直接加入的团队。','只经共享频道参与的宿主团队可能不出现。'],
  ['GET /groups/{id}/owners','谁维护这个组。','组所有者和组成员分别维护，须有相应读取权限。']])}
  ${sourceChips(['orgapi','membership','transitive','join'])}<h2>哪些成员关系会向下传播？</h2>
  ${basicTable(['情形','嵌套或继承行为'],[['安全组与 Azure RBAC','组成员可通过嵌套组在支持的场景取得授权，还需核对有效角色和作用域。'],['企业应用的组分配','默认只看直接成员。仅进入嵌套组的普通用户不会通过父组获得应用分配。'],['Microsoft 365 组','以用户为成员，不把其他组当作嵌套成员。'],['目录角色组','创建时启用角色分配，仅支持已分配成员，不允许动态和嵌套组。'],['管理单元','把组加入单元只管理该组对象，不会把所有组员的账户纳入范围。'],['组许可证','通过受支持的组向直接用户成员分配许可。不能把许可当成内容读写权。']])}${btn('case:entry','lab','实验 · 嵌套组成员能登录吗','soft')}`;
 if(lesson==='objects'){
 const dev=panelMode==='dev';return `<section class="sheet">${diagramHead('从谁的角度查看',segmented([['dev','开发者'],['org','使用组织']],panelMode,'panelmode'))}
 <div class="list-guide">${(dev?[
 ['tenantapp','支持的帐户类型','signInAudience','决定可接受本目录、其他组织或个人账户。跨组织产品还需处理不同租户的数据隔离。'],
 ['redirect','身份验证','spa / web / publicClient','为具体平台配置回调和登录行为。单页应用用授权码与 PKCE。机密客户端的凭据应留在可信后端。'],
 ['credential','证书和机密','keyCredentials / passwordCredentials','让机密客户端证明身份。凭据到期会影响相应认证流程，配置凭据本身不会增加资源访问权。'],
 ['req','API 权限','requiredResourceAccess','客户端想调用哪些已有 API、需要哪些 Scope 或 Role。清单并不记录全部动态同意。'],
 ['expose','公开 API','api.oauth2PermissionScopes','资源端定义 API 标识 URI 和委托作用域，其他客户端才有可申请的自定义范围。'],
 ['approle','应用角色','appRoles','定义业务角色和允许的成员类型。分配给服务主体的 API 角色可充当应用权限。'],
 ['claims','令牌配置','optionalClaims','配置可选的令牌声明。访问令牌的结构主要由目标 API 控制。'],
 ['owner','所有者','owners','确认谁可以维护该应用，应用注册与本地企业应用各自有所有者关系。']
 ]:[
 ['sp','属性','accountEnabled / appRoleAssignmentRequired','检查企业应用是否允许登录、是否需要分配，以及应用在用户入口的可见性。'],
 ['assignuser','用户和组','appRoleAssignedTo','查看谁被分配给该服务主体以及获得了什么应用角色。分配组时关注直接用户。'],
 ['grant','权限','oauth2PermissionGrants / appRoleAssignments','对照组织同意、个人同意和应用角色。检查当前租户的授权，与应用开发者声明分开看。'],
 ['sso','单一登录','preferredSingleSignOnMode','检查 SAML、OIDC 等身份联合方式和目标应用配置。'],
 ['scim','预配','Provisioning','确认用户和组是否被同步到目标系统。认证成功但应用内找不到账号时尤其重要。'],
 ['ca','条件访问','Conditional Access','核对策略是否应用到正确的用户、目标资源和客户端条件。'],
 ['signin','登录日志','Sign-in logs','按目标资源和时间核对登录与异常。访问日志受角色、许可和保留期限制。']
 ]).map(([id,title,field,desc])=>`<div><button data-act="reading:${id}">${mark(nodes[id].icon,27)}<b>${title}</b></button><div><code>${field}</code><p>${desc}</p></div></div>`).join('')}</div></section>
 ${tip('两个方向经常被看反','“API 权限”表示应用想调用别人提供的 API。“公开 API”表示自己向其他客户端提供什么能力。同一个应用可以同时扮演客户端和资源端。')}
 ${btn('go:'+(dev?'registration':'sp'),'network',dev?'查看应用注册关系':'查看企业应用关系','soft')}`
 }
 if(lesson==='grant'){
 let g=grantViews[grantType];return `<section class="sheet diagram">${diagramHead('同一套应用，三条授权关系')}
 ${segmented([['delegated','用户委托'],['app','应用权限'],['person','用户角色']],grantType,'granttype','modes')}
 <div class="grant-route">${fragment(...g.from)}<div class="grant-edge"><span>${g.edge}</span></div>${fragment(...g.to)}</div>
 <p>${g.text}</p>${basicTable(['授权字段','示意值','含义'],g.fields)}<div class="diagram-caption">上表的标识符用可读的简写表示，真实记录使用对象 ID 和角色 ID。</div></section>
 <h2>审批到底批准了什么？</h2>${basicTable(['行为','影响范围','仍需确认'],[
 ['用户同意','某位用户允许客户端代表自己执行一组委托操作。','租户是否允许用户自行同意，用户是否原本有目标访问权。'],
 ['管理员同意委托范围','可为组织用户完成该范围的授权，不会把委托请求变成无用户任务。','登录者是谁、令牌实际范围与业务侧权限。'],
 ['管理员同意应用权限','服务主体以自身身份获得目标 API 的角色。','有权限同意的管理员、授权范围、目标资源是否另需明确分配。'],
 ['给用户分配应用','允许相应主体进入应用或取得其中的业务角色。','应用是否强制分配、是否实现了业务角色检查、是否另需 API 权限。']])}
 ${tip('授权的三个时间点','先看注册中请求的 Scope 或 Role，再看当前租户实际保存的授权，最后看当前调用的受众和资源校验结果。修改请求清单不等于撤销历史授权。')}${btn('case:graph','lab','模拟委托与应用权限','soft')}`
 }
 if(lesson==='ids')return `<section class="sheet diagram">${diagramHead('一个客户端，两个使用组织')}
 <div class="org-tree">${fragment('registration','发布方目录','应用对象 · 定义登录平台和权限需求','appId = A')}
 <div class="tree-row">${fragment('sp','组织甲','客户端服务主体 · 本地对象甲','appId = A') }${fragment('sp','组织乙','客户端服务主体 · 本地对象乙','appId = A')}</div></div>
 <p class="p-note">A 是示意值。两个使用组织指向同一应用定义，本地服务主体的对象 ID、分配、同意和启用状态却可以各不相同。点击上方对象可读定义。</p></section>
 <h2>组织甲访问一项业务 API 时</h2>
 ${basicTable(['要确认什么','查找的字段','为什么需要'],[
 ['调用方应用','appId','用客户端 ID 认出产品，在本租户匹配对应服务主体。'],
 ['谁在调用','servicePrincipal.id','客户端服务主体的对象 ID 用于定位本地授权记录。'],
 ['请求哪个 API','resourceId','定位目标 API 在本租户中的资源服务主体，区别于客户端实例。'],
 ['代表谁访问','consentType 与 principalId','委托授权可覆盖指定用户或全组织用户，仍受当前用户的实际权限约束。'],
 ['后台能做什么','appRoleId','对照资源服务主体提供的应用角色，核对实际分配和业务侧范围。'],
 ['能否使用本次令牌','aud、iss、tid、scp 或 roles','由资源方验证目标、来源、所在租户以及所需范围或角色。']
 ])}${tip('常见误判','甲组织的管理员同意记录不能直接搬到乙组织。跨租户排查时，从发生访问的资源目录和本地对象开始。')}`;
 if(lesson==='workload')return `<section class="sheet diagram">${diagramHead('身份、连接和资源是三次核对')}
 <div class="org-tree">${fragment('workload','实际调用身份','看清谁在代表谁执行操作')}
 <div class="tree-row">${fragment('scope','用户委托','同时看用户自己的权限') }${fragment('apppermission','工作负载自身','看应用授权与资源角色')}</div></div></section>
 <h2>同一份文档，三种读取方式</h2>
 ${basicTable(['运行场景','先定位什么','决定能否读取的条件'],[
 ['用户交互时调用工具','工具连接所用账号','如果使用当前用户的委托连接，检查该用户的文件访问权和获批的委托范围。'],
 ['后台作业读取指定站点','作业的服务主体或托管标识','如果使用 Sites.Selected，核对权限同意、目标站点分配和实际令牌。'],
 ['智能体触发连接器','智能体标识与工具的连接配置','分别检查用户能否调用智能体、工具使用哪种身份以及下游服务授权。']
 ])}<h2>按责任范围拆分</h2>${conceptsTable(['sysmi','usermi','agentidentity','agentblue','agentsponsor'])}
 ${tip('如何验证','先确认实际调用路径。在连接器使用创建者提供的连接时，不能直接套用最终用户的委托模型。智能体相关能力以当前租户可用功能为准。')}
 ${btn('case:agent','lab','模拟智能体读取文件','primary')}`;
 if(lesson==='journey')return journeyHTML();
 if(lesson==='apis')return apiHTML();
 if(lesson==='resources')return resourceHTML();
 if(lesson==='governance')return `<h2>“管理员”要加上作用域才完整</h2>${basicTable(['控制位置','典型角色或对象','它主要负责什么'],[
 ['Entra 租户或管理单元','用户管理员、组管理员、认证管理员','目录账户、组、认证方法等受支持的对象操作。'],
 ['应用配置','应用所有者、应用程序管理员、云应用程序管理员','维护应用及本地实例。代理组织授予 Graph 应用权限另有角色要求。'],
 ['Azure 作用域','Owner、Contributor、Reader、数据角色','从管理组到资源的管理权以及适用的数据面能力。'],
 ['Microsoft 365 服务','SharePoint、Exchange、Teams 管理员','服务设置与运维，个人文件、邮箱与频道还有独立授权。'],
 ['工作负载内','站点所有者、团队所有者、邮箱代理、工作区查看者','指定站点、团队、邮箱或工作区中的具体操作。']])}
 <h2>一次访问的核对顺序</h2>${railList([['user','确认主体','当前目录、账户类型与是否启用。应用使用服务主体还是代表登录用户？'],['pim','确认当前分配','角色在什么范围内生效？符合资格的角色是否已经激活、到期或失效？'],['ca','检查登录与策略','匹配哪条启用的条件访问策略？是否要求 MFA 或合规设备？'],['claims','确认所需能力','令牌发给哪个 API？本次操作需要哪类委托范围、应用角色或其他访问规则？'],['inheritance','落到具体对象','站点、文件、数据库或邮箱还可能有自己的授权和策略约束。'],['audit','核实证据','分开查登录、目录变更和服务使用记录，标记缺少权限而无法取得的证据。']])}
 ${tip('读图时的边界','以上是人工核对顺序。各服务内部执行流程、策略刷新与授权缓存可能不同。')}${btn('roles','badge','展开角色对照表','primary')}`;
 return `<div class="questions">${diagnose.map(([t,steps,ids],i)=>`<details ${i===0?'open':''}><summary>${esc(t)}${icon('down')}</summary><ol>${steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${chipGroup(ids.split(' '))}</details>`).join('')}</div>${tip('记录问题时','只记下时间、动作、服务、错误编号和相关对象的安全别名。密码、令牌、会话 Cookie 和客户端机密都不应进入排查文档。')}`;
}
const grantViews={
 delegated:{from:['sp','作品库客户端','客户端服务主体 SP-C'],to:['graph','Microsoft Graph','资源服务主体 SP-G'],edge:'委托范围',text:'程序代表用户读取其个人资料。即使管理员同意全组织使用，访问仍然在登录用户的上下文内发生。',fields:[['对象类型','oAuth2PermissionGrant','记录委托同意。'],['clientId','SP-C','客户端服务主体的对象 ID。此处容易与应用的 client ID 混淆。'],['resourceId','SP-G','目标 API 在本租户的服务主体 ID。'],['consentType','Principal','表示给特定用户。AllPrincipals 则覆盖本租户全体用户。'],['principalId','User-A','个人同意对应用户 ID，组织范围时为空。'],['scope','User.Read','空格分隔的委托范围名称。']]},
 app:{from:['sp','归档服务','调用者 SP-C'],to:['graph','Microsoft Graph','目标 API SP-G'],edge:'应用角色',text:'后台服务以应用身份访问被选择的站点。此例还必须在对应站点授予它明确的读写角色。',fields:[['对象类型','appRoleAssignment','服务主体被授予目标 API 的应用角色。'],['principalId','SP-C','接受角色的客户端服务主体。'],['principalType','ServicePrincipal','调用的是应用身份。'],['resourceId','SP-G','定义目标应用角色的 API 服务主体。'],['appRoleId','Role-Site','对应 Graph 定义的 Sites.Selected 应用角色 ID。']]},
 person:{from:['group','学校评审组','接受角色 Group-J'],to:['sp','作品评审系统','目标应用 SP-C'],edge:'分配给组',text:'给评审组成员分配 Reviewer 业务角色。它描述用户在评审系统内可以做什么，不直接授予 Graph 或 Azure 访问。',fields:[['对象类型','appRoleAssignment','同一种对象也能用于应用内的用户角色。'],['principalId','Group-J','接受角色的用户或者组。'],['principalType','Group','应用的组分配通常只覆盖该组直接用户成员。'],['resourceId','SP-C','当前目录中目标应用的服务主体 ID。'],['appRoleId','Role-Judge','对应应用公开的 Reviewer 角色。无自定义角色时全零 GUID 可表示默认访问。']]}
};
const journeys={
 auth:{title:'授权码 + PKCE',steps:[
 ['user','发起登录','学生打开作品库。客户端请求 OIDC 登录及 Graph 的 User.Read，发送与本次请求绑定的 PKCE 挑战。'],
 ['entra','验证和同意','Entra 验证用户，按配置执行条件访问和同意检查。已有同意时可能没有新提示。'],
 ['redirect','返回授权码','身份平台把短期授权码返回已注册的回调。客户端核对会话状态，以原始验证值完成换取。'],
 ['access','取得令牌','客户端用 ID 令牌确认登录。面向 Graph 的访问令牌交给 Graph，不用 ID 令牌调用 /me。'],
 ['graph','资源授权','Graph 使用有效的委托令牌处理 GET /me，返回当前用户的个人资料。User.Read 无法单独读取其邮件正文。']
 ],claims:[['aud','Microsoft Graph','受众为 Graph，真实格式由令牌版本和资源决定。'],['tid','学校甲','当前租户。'],['oid','User-A','用户在这个租户内的对象标识。'],['azp','gallery-01','v2 声明中的客户端应用。'],['scp','User.Read','本次允许的委托范围。']]},
 service:{title:'后台任务',steps:[
 ['client','确认工作负载','归档程序以自己的服务主体运行。示意中没有登录学生，程序不能依赖 /me。'],
 ['credential','证明应用身份','可信后端可用证书等凭据证明身份。托管身份有对应的平台取令牌方式，前端网页不接收机密。'],
 ['defaultscope','请求资源','客户端凭据流为 Graph 请求 /.default。此前要有相应应用权限的同意。'],
 ['access','取得应用令牌','示意令牌包含 Sites.Selected 角色，不含用户委托 scp。客户端凭据流没有刷新令牌。'],
 ['selected','检查具体站点','Graph 和目标服务还要确认这个应用已经在指定站点取得能够执行本次操作的角色。']
 ],claims:[['aud','Microsoft Graph','目标 API。'],['tid','学校甲','授予权限的目录。'],['oid','SP-C','服务主体的本地对象标识。'],['roles','Sites.Selected','精选权限还需要对象授权。']]},
 obo:{title:'代理用户 OBO',steps:[
 ['user','用户进入客户端','前端代表学生请求学校 API A 的一枚访问令牌，权限是示意范围 Events.Read。'],
 ['expose','API A 接收令牌','API A 验证这枚令牌的签名、颁发者、有效期、受众和委托权限。它的目标是 A。'],
 ['obo','下游授权','A 作为机密客户端，凭自身身份和用户断言申请访问下游 API B 所需的委托权限。必须有适用同意。'],
 ['access','拿到第二枚令牌','身份平台签发以 B 为受众的新令牌。A 不把只给自己的原始令牌直接传给 B。'],
 ['graph','由 B 执行操作','示意中的 B 是 Graph。它使用新令牌的委托范围和同一用户的数据权限返回结果。']
 ],claims:[['第一段 aud','API A','前端调用校内 API。'],['第一段 scp','Events.Read','由校内 API 定义的示意范围。'],['第二段 aud','Microsoft Graph','A 代表用户调用 B。'],['第二段 scp','User.Read','第二段由 Graph 接受的委托范围。'],['第二段 azp','API A 的应用 ID','下游所见的 v2 委托客户端。']]}
};
function journeyHTML(){
 let j=journeys[flowType],step=j.steps[flowStep];return `<div class="sheet diagram">${diagramHead('请求路径')}${segmented(Object.entries(journeys).map(([k,v])=>[k,v.title]),flowType,'flow','modes')}
 <div class="journey-rail">${j.steps.map(([i,t],k)=>`<button data-act="step:${k}" class="${k===flowStep?'here':k<flowStep?'passed':''}" aria-pressed="${k===flowStep}"><span>${mark(nodes[i].icon,31)}</span><b>${t}</b></button>`).join('')}</div>
 <div class="stepdesc" aria-live="polite"><h3>${step[1]}</h3><p>${step[2]}</p></div><div class="step-buttons">${btn('step:'+(flowStep-1),'','上一步','',flowStep===0?'disabled':'')}<small>${flowStep+1} / ${j.steps.length}</small>${btn('step:'+((flowStep+1)%j.steps.length),'',flowStep===j.steps.length-1?'重新播放':'下一步','primary')}</div></div>
 <h2>这次调用的声明示意</h2>${basicTable(['字段','简化值','如何解读'],j.claims)}
 ${tip('只用虚构的数据示意','客户端应把访问令牌当作不透明凭据，实际校验由目标 API 完成。roles 也可出现在用户令牌中，单看这个字段不足以判断应用身份。这里无需输入任何真实令牌。')}`
}
function apiHTML(){
 const isUser=apiMode==='user';
 return `<div class="sheet">${diagramHead('同一个权限名，两个访问范围',segmented([['user','用户委托'],['app','应用身份']],apiMode,'apimode','modes'))}
 ${basicTable(['权限名',isUser?'代表当前用户':'以服务主体调用','关键条件'],isUser?[
 ['User.Read','读取当前登录用户的基本个人资料。','不包括读取任意用户邮箱的权利。'],
 ['Files.Read.All','读取用户能够访问的文件。','用户原来无法打开的文件不会因授予此范围就变得可读。'],
 ['Mail.Read','读取当前用户邮箱的邮件。','访问已共享邮箱需要相应的共享邮件范围和实际邮箱委托。'],
 ['Sites.Selected','在明确分配的站点内按用户与应用的共同权限执行。','用户原本的权限仍然有效。']
 ]:[
 ['User.Read','仅提供委托形式。','无人值守场景需根据操作选用支持应用身份的权限，不能依赖 /me。'],
 ['Files.Read.All','可覆盖组织站点集合中的文件，无需用户在场。','组织范围广，需要管理员同意。应优先评估精选权限。'],
 ['Mail.Read','可读取组织邮箱中的邮件。','管理员授权与实际邮箱访问限制仍需核实。应检查所有授权来源。'],
 ['Sites.Selected','程序以自身身份在指定站点执行明确获授的操作。','同意之外，还要给特定资源分配角色。']
 ])}<p class="smallnote">权限名以 Microsoft Graph 为例。各 API 支持的模式和所需权限可能不同。</p></div>
 <h2>把权限缩小到特定资源</h2>${railList([['adminconsent','同意对应的 Selected 权限','Sites.Selected 面向站点集。Lists.SelectedOperations.Selected 面向列表，ListItems.SelectedOperations.Selected 面向列表项，Files.SelectedOperations.Selected 面向文件或库中的文件夹。'],['site','给具体目标授予角色','明确哪个应用能对哪一个资源执行 read、write 等操作。细粒度分配可能打断继承，需注意独立权限范围。'],['access','使用匹配的访问令牌','令牌要面向目标 API，包含相应的精选权限。委托时还需登录者自己拥有目标权限。']])}
 ${btn('case:selected','lab','实验 · 已同意却无法读站点','primary')}`
}
function railList(xs){return `<div class="rail-list">${xs.map(([id,t,d])=>`<div><button data-act="reading:${id}">${mark(nodes[id].icon,33)}</button><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join('')}</div>`}
function resourceHTML(){
 let active=packageStage===1;return `<div class="sheet">${diagramHead('示例 · 校园影展评委访问包')}
 ${segmented([['0','申请中'],['1','分配生效'],['2','到期回收后']],String(packageStage),'pack','modes')}<div class="org-tree">${fragment('package','评委工作区','审批通过后有效 14 天')}<div class="tree-row ${active?'':'inactive'}">${[['mgroup','评审协作组','组成员'],['sp','打分应用','Reviewer 角色'],['site','影展站点','站点访问者']].map(([id,t,d])=>fragment(id,t,d,active?'本包已分配':'本包未提供')).join('')}</div></div>
 ${tip(active?'已有三条授权关系':packageStage?'回收后仍可能有访问权':'申请尚未生效',active?'示意中三项资源已完成交付。访问者仍需通过登录、设备和各自的服务检查。':packageStage?'本例假设由访问包创建的三项分配都已回收。若评委还被单独共享过文件，应再确认那条授权是否有效。':'能浏览访问包、能提交申请、审批通过和资源交付完成，是不同的状态。')}</div>
 <h2>“组织资源”要到哪里找？</h2>${basicTable(['资源','对象和关系','负责核验的位置'],[
 ['组织的人和设备','租户、用户、组、设备、管理单元、目录角色。','Entra 管理中心的对应对象及其角色分配。'],
 ['开发和企业软件','应用注册、服务主体、同意、预配及本地分配。','应用注册查看定义，企业应用查看本租户实例。'],
 ['可申请的权限','目录 catalog、访问包、资源角色、分配策略及审批记录。','标识治理与 My Access。目录中的资源需要先加入权利管理。'],
 ['协作和数据','站点、库、文件、组邮箱、团队、频道与日历。','Teams、SharePoint、OneDrive、Exchange 等工作负载。'],
 ['Azure 资源','订阅、资源组、资源 ID、角色分配和数据权限。','Azure 门户、资源 IAM 及服务的数据设置。'],
 ['其他软件和内部系统','服务主体可负责登录，下游账户与业务数据由应用维护。','企业应用的 SSO、预配和目标应用的授权记录。']])}${tip('授权的有效期限','包的申请策略可以规定谁有资格申请、谁审批、多久过期及是否复核。最终要查看每个资源角色的实际交付结果。')}`
}
const diagnose=[
 ['为什么应用注册、企业应用和我的应用数量不一样？',['先确认同一个租户、同一个时间点和当前账号。','应用注册按本地定义计数，核对“所有”和“拥有的”两个标签。','企业应用按本地实例查看，记录筛选条件及门户显示的总数，区分总数与已加载行数。','我的应用只显示个人入口。同名产品可能贯穿三处，不要相加或据此推算已同意的权限。'],'registration sp myapps'],
 ['可以登录，却收到“需要管理员批准”',['核对应用请求的是哪个 API、哪些范围、是否为委托。','检查组织的用户同意策略、是否要求分配和权限的管理员同意要求。','如果需要组织审批，仅向有权限的管理员说明必要范围和用途。'],'req consent adminconsent'],
 ['为什么组里的同学仍然打不开应用？',['确认用户实际登录的是哪个目录里的对象。','查看企业应用是否要求分配。组分配只覆盖其直接用户成员。','分别检查条件访问、下游预配、应用内角色和项目级权限。'],'assignuser group ca scim'],
 ['Graph 请求出现 401 或 403，该先查什么？',['401 通常先核对令牌是否有效、过期、面向目标 API。403 常与对操作或对象的授权不足有关。实际含义以具体接口错误为准。','核对调用身份、接口是否支持此模式、所需权限与实际获授范围。','使用 Selected 时再查具体资源角色，委托时再看用户原有权限。'],'access claims grant selected'],
 ['同一团队里，为什么有人能读文件但看不到聊天？',['先确定原件在个人盘、父站点还是频道独立站点。','分别查看团队成员、频道成员、站点组和文件直接共享。','频道消息权限与文件权限分开计算。撤销一个来源后还可能存在另一来源。'],'team privatechannel sharedchannel directshare'],
 ['有 Azure Owner，为什么仍无法读取数据？',['确认请求属于控制面还是数据面。','核对角色作用域、适用条件、拒绝分配和具体服务的数据角色。','检查网络路径、专用终结点、服务配置及目标对象自身授权。'],'azowner azrbac vault blob'],
 ['看不到某项资源，能否断定组织没有它？',['确认当前账户、筛选器、成员关系以及数据是否加载完整。','检查接口是否只返回有限属性，门户是否只报告对当前人可见的结果。','把无法核实的全组织数量标记为未知。'],'tenant subscription user']
];
