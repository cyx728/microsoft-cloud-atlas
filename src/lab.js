const cases={};
function scenarioDef(id,icon,title,about,ids,flags,defaults,judge,note){
 cases[id]={icon,title,about,ids:ids.split(' '),flags:flags.split('|'),defaults:[...defaults].map(k=>k==='1'),judge,note};
}
scenarioDef('file','file','能编辑共享文件吗？','学生获得了一条查看链接。试着改变原有编辑权限，观察只读链接是否会收窄已有授权。','site inheritance sharing directshare onedrive','通过登录与内容保护检查|站点组有编辑权|文件沿用站点权限|文件直接授予编辑|另有有效编辑链接','11100',([a,b,c,d,e])=>!a?'登录或内容保护检查未通过。':d?'文件直接授权允许编辑。':e?'另一条适用的编辑链接允许编辑。':b&&c?'用户通过站点组继承编辑权，查看链接不会撤回这条路径。':'剩余的查看链接只允许阅读。','示例假设查看链接始终有效，断开继承时已移除复制过来的编辑授权。');
scenarioDef('entry','window','能登录企业应用吗？','模拟普通用户访问强制分配的企业应用。比较直接组成员和嵌套成员。','assignuser group sp ca','身份验证通过且应用启用|要求先分配|用户已直接分配|是已分配组的直接成员|同时存在嵌套组路径|通过条件访问','110011',([a,b,c,d,e,f])=>!a?'登录条件不满足或应用已停用。':!f?'条件访问阻止了登录。':b&&!c&&!d?(e?'嵌套成员关系不能代替直接应用分配。':'要求分配，但没有匹配的用户或组分配。'):'已满足登录条件，进入后的业务角色仍需应用检查。','假设所需同意、预配和许可证都已齐备，不包含全局管理员例外。');
scenarioDef('graph','graph','能用 Graph 读文件吗？','以 Files.Read.All 为例，切换委托与应用身份。','graph scope apppermission access','使用无人值守应用身份|本次模式已有 Files.Read.All 授权|令牌有效且面向 Graph，包含所需权限|登录用户自己能读文件','0110',([a,b,c,d])=>!b?'所选调用模式未获授权。':!c?'需要面向 Graph 且权限匹配的令牌。':a?'应用以自身获授的权限读取，无需登录用户。':d?'委托范围和用户自身访问权都满足。':'委托调用不能超过用户自身的数据权限。','本例仅模拟此权限路径，假设无其他服务限制或授权。');
scenarioDef('selected','shield','能读指定站点吗？','后台程序只申请了 Sites.Selected。','selected assignment site apppermission','管理员已同意 Sites.Selected|在目标站点分配了读取角色|应用令牌有效并含精选权限','101',([a,b,c])=>!a?'缺少对应的应用权限同意。':!b?'需要另外在目标站点明确授予角色。':!c?'缺少正确的资源访问令牌。':'三项条件都满足，访问限于已授权目标。','假定没有其他更宽的授权路径。');
scenarioDef('azure','cloud','能下载 Azure Blob 吗？','仅评估通过 Entra 身份直接读取对象。','azure azrbac blob azowner reader','有订阅 Owner 管理角色|有效范围内有 Blob 数据读取角色|数据角色条件满足|存在适用的显式拒绝|存储网络允许本次访问','10101',([a,b,c,d,e])=>!e?'网络路径不通。':d?'适用的拒绝分配优先。':!b?(a?'Owner 的管理权限不直接提供 Blob 数据读取权。':'缺少相应的数据操作授权。'):!c?'数据角色附加的条件未满足。':'数据角色、网络与条件检查均通过。','不计入共享密钥、SAS、其他数据授权或变更角色后的结果。');
scenarioDef('team','users','能读专用频道文件吗？','专用频道有独立的 SharePoint 站点。','team privatechannel chat','是父团队成员|也是专用频道成员|文件另有独立的直接共享|登录和内容策略允许','1001',([a,b,c,d])=>!d?'策略检查未通过。':c?'独立共享允许读取文件，不代表可以阅读频道消息。':a&&b?'作为专用频道成员，通过站点同步的成员关系读取。':'仅有父团队成员身份不足以访问专用频道内容。','示例假设文件沿用频道站点授权。');
scenarioDef('pim','clock','现在能执行管理操作吗？','检查 PIM 资格和生效时间。','pim directoryrole au','有可激活的角色资格|已完成激活且未到期|目标在角色范围内|角色包含此操作','1011',([a,b,c,d])=>!a||!b?'只有资格或尚未激活，不能使用这条角色分配。':!c?'对象在授权范围之外。':!d?'角色未包含此管理操作。':'角色已生效且覆盖操作和对象。','只考虑这一条符合资格的分配。');
scenarioDef('mail','mail','能以共享邮箱发信吗？','比较 Full Access、Send As 与代发。','mail mailbox mailrole','可打开邮箱 Full Access|有 Send As 权限|有 Send on Behalf 权限','100',([a,b,c])=>b?'Send As 允许以邮箱名义发送。':c?'仅可显示代理人代发，无法以邮箱自身身份发信。':'打开邮箱与发送邮件需要分别授权。','只判断邮箱委派，不涉及传输规则与邮件送达。');
scenarioDef('report','database','能看到报表中的这条记录吗？','比较 Power BI 查看者与具有编辑权限的工作区角色。','powerbi rls fabric','有报表访问权|具有工作区编辑角色|RLS 允许该记录','100',([a,b,c])=>!a?'没有基本报表访问权限。':b?'工作区编辑角色不按 Viewer 的方式受 RLS 筛选。':c?'查看者能看到当前行。':'查看者受行级安全策略约束。','假设已配置 RLS，且只考虑工作区访问。');
scenarioDef('listaccess','list','能读指定列表项吗？','应用只使用 ListItems.SelectedOperations.Selected 权限读取一条记录。','selected itemsselected listitem inheritance','管理员已同意应用权限|目标列表项已给应用读取角色|令牌面向 Graph 且含所需权限|操作对象就是已获授权的列表项','1011',([a,b,c,d])=>!a?'尚未同意应用权限。':!b?'列表项还没有向该应用分配读取权。':!c?'访问令牌不能证明当前请求已获授权。':!d?'对另一条记录的分配没有覆盖当前目标。':'目标记录、应用授权和令牌均匹配，可以读取这一项。','假定应用没有更宽的站点或列表读取权，目标接口支持此范围。');
scenarioDef('sitegate','shield','能进入受限站点吗？','判断既有共享许可与额外站点访问限制怎样叠加。','restrictedsite spmembers securitygroup spvisitors','具备站点或目标内容的读取权|已启用限制访问控制|是指定允许组的合格成员|满足当前登录和设备条件','1101',([a,b,c,d])=>!d?'访问请求未通过登录或设备要求。':!a?'允许组不会自动授予站点内容权限。':b&&!c?'已有授权仍受到额外的站点访问限制。':'现有内容授权和适用的附加条件均已满足。','模拟普通用户访问内部站点，不考虑管理员例外和匿名访问。');
scenarioDef('secrets','key','应用能读取机密值吗？','一项 Azure 服务已关联托管标识，尝试从采用 RBAC 的密钥保管库读取机密。','kvsecret managed sysmi usermi dataactions','能查看保管库资源配置|实际执行的标识具备机密内容读取权|目标在分配范围内|身份验证和网络访问正常','1011',([a,b,c,d])=>!d?'身份验证或网络检查未通过。':!b?'管理面或元数据读取权均不足以读取机密值。':!c?'现有数据角色没有覆盖目标机密。':'实际使用的身份获得了目标机密的内容读取权。','本例使用 Azure RBAC，假设机密有效、没有其他拒绝条件或额外授权。');
scenarioDef('agent','spark','智能体能读这份文件吗？','假设工具使用当前用户的委托连接，仅检查这一条读取路径。','agentidentity agentsponsor studio scope driveitem','已能使用该智能体|委托连接有效且范围允许读取|当前用户本人能读文件|用户是智能体责任人','1101',([a,b,c,d])=>!a?'用户尚不能使用这个智能体。':!b?'连接或委托范围不足。':!c?'委托访问受当前用户权限限制，责任人身份也不能替代文件授权。':'通过当前用户的委托身份和可用范围读取，责任人身份不影响此项判断。','仅模拟支持用户委托连接的工具，假定其他策略检查通过。使用创建者连接或后台应用身份时需要换用相应模型。');
scenarioDef('recording','video','可以下载会议录像吗？','已知非频道会议的录制文件保存在组织者的个人工作盘中。','recording meetingrole blockdownload odrestricted','曾参加会议|当前仍有录像文件读取权|适用策略或链接禁止下载|账号、设备和文件保护检查通过','1111',([a,b,c,d])=>!d?'访问条件或文件保护检查未通过。':!b?'会议参与记录无法代替当前文件授权。':c?'可以按允许方式查看，但当前访问路径禁止下载。':'文件读取与下载条件均已满足，未参加会议的人也可通过有效共享获准访问。','仅模拟已有文件的一条授权路径。假定录制未过期、没有额外下载渠道或例外。');
let scenario='file',labPane='test',flags=[],roleFilter='全部';
const roles=[
 ['Entra','全局读取者','审阅受支持服务的管理配置','修改管理策略、读取所有业务数据','dirreader'],
 ['Entra','身份验证管理员','管理允许范围内的验证方法','管理所有特权管理员的验证方法','authadmin'],
 ['Entra','条件访问管理员','配置条件访问策略','受策略影响的应用业务角色','caadmin'],
 ['Entra','应用开发人员','按角色能力创建自己的应用注册','批准全组织的 API 权限','appdeveloper'],
 ['Entra','企业应用所有者','维护指定企业应用实例','开发方应用对象的所有权','spowner'],
 ['Entra','智能体责任人','承担智能体的治理责任','智能体使用的全部数据权限','agentsponsor'],
 ['Azure','RBAC 管理员','在分配范围内管理角色分配','目录全局管理权','rbacadmin'],
 ['Azure','Storage Blob Data Contributor','管理授权范围内的 Blob 内容','给其他用户授予 Azure 角色','blobwriter'],
 ['协作','Teams 管理员','管理组织的 Teams 配置和策略','随意读取全部聊天消息','teamsadmin'],
 ['协作','会议演示者','按会议设置展示内容','团队文档库编辑权','meetingrole'],
 ['协作','邮箱 Send on Behalf','代表目标邮箱发送','邮件只显示目标邮箱身份','behalf'],
 ['数据','流的仅运行用户','触发已向其共享的即时流','编辑整个自动化流程','runonly'],
 ['数据','Power BI Build','基于获准的语义模型构建内容','修改模型、绕开行级限制','semantic'],
 ['Entra','全局管理员','广泛管理目录与服务','Azure 订阅所有权、所有文件读取','globaladmin'],
 ['Entra','特权角色管理员','管理目录角色分配与 PIM，批准相应 API 权限','具体邮箱、站点的数据读取','pra'],
 ['Entra','用户管理员','在适用范围管理用户和组','重置任意特权管理员的密码','useradmin'],
 ['Entra','应用程序管理员','管理应用注册、企业应用和应用代理','代表组织批准 Graph 应用权限','appadmin'],
 ['Entra','云应用程序管理员','管理注册与企业应用','管理应用代理、批准 Graph 应用权限','cloudappadmin'],
 ['Entra','应用所有者','维护所拥有的应用配置','全租户管理员同意','appowner'],
 ['Entra','普通成员','按策略使用受分配服务和共享资源','管理全目录','member'],
 ['Entra','来宾','按邀请与资源授权协作','访问组织内人员链接','guest'],
 ['Azure','Owner','管理范围内资源，分配访问权','直接通过 Entra 读取 Blob 内容','azowner'],
 ['Azure','Contributor','部署并维护资源','常规 Azure 角色分配','contributor'],
 ['Azure','Reader','查看管理面配置','修改资源、直接读业务数据','reader'],
 ['Azure','User Access Administrator','管理指定范围的访问分配','通用数据读取','accessadmin'],
 ['Azure','Storage Blob Data Reader','列出和读取授权范围内的对象','修改 Blob 或管理账户','blobreader'],
 ['Azure','Key Vault Reader','查看保管库对象元数据','读取机密值','kvsecret'],
 ['Azure','Key Vault Secrets User','按授权读取机密值','维护角色分配','kvsecret'],
 ['协作','Teams 团队所有者','维护团队及其成员','自动读取每个专用频道','teamowner'],
 ['协作','Microsoft 365 组成员','参与组内协作','维护整个租户','mgroup'],
 ['协作','SharePoint 管理员','维护租户站点，可分配站点管理员','默认读取所有个人盘内容','sporgadmin'],
 ['协作','站点所有者','通常有站点完全控制','管理其他独立站点','spowners'],
 ['协作','站点成员','通常可以编辑列表和文档','管理全站权限','spmembers'],
 ['协作','站点访问者','通常读取共享内容','编辑文件','spvisitors'],
 ['协作','邮箱 Full Access','打开、维护邮箱内容','以该邮箱名义发送','fullaccess'],
 ['协作','邮箱 Send As','以邮箱身份发送','打开邮箱阅读内容','sendas'],
 ['数据','Environment Maker','创建应用、流等环境资源','读取所有业务记录','environment'],
 ['数据','工作区 Viewer','查看内容，按适用 RLS 规则筛选','编辑语义模型','rls'],
 ['数据','Intune 角色成员','按角色、范围组和标记管理终端','访问所有设备和全部数据','intunerole']
];
function resetCase(){flags=[...cases[scenario].defaults]}
function renderLab(){
 let x=cases[scenario],isRoles=labPane==='roles';
 $('#main').innerHTML=renderSide('lab','权限实验室','case',{...cases,roles:{title:'角色对照表',icon:'badge'}},isRoles?'roles':scenario)+`<div class="scroller"><article class="article">${artHeading(isRoles?'角色与权限对照':x.title,isRoles?'按角色查看通常能做什么，以及哪些能力还需要额外授权。点击角色名查看依据。':x.about,'权限实验室')}
 ${isRoles?`${segmented(['全部','Entra','Azure','协作','数据'].map(k=>[k,k]),roleFilter,'rf','modes')}<div id="roletable">${roleTable()}</div>`:`<div class="labgrid"><section class="sheet">${diagramHead('模拟条件',btn('resetcase','sync','重置','textbutton'))}<div class="checks">${x.flags.map((t,i)=>`<label><span>${esc(t)}</span><input type="checkbox" role="switch" data-flag="${i}" ${flags[i]?'checked':''}></label>`).join('')}</div></section><div class="sheet" id="verdict" aria-live="polite"></div></div>${tip('模拟范围',x.note+' 结果仅作教学演示，不会测试或修改实际账户。')}<h2>相关资源</h2>${chipGroup(x.ids)}${btn('roles','badge','对照 '+roles.length+' 种角色和身份','soft')}`}</article></div>`;
 if(!isRoles)verdict();
}
function roleTable(){return `<div class="tablewrap"><table><thead><tr><th>角色或身份</th><th>典型权限</th><th>不能据此推断</th></tr></thead><tbody>${roles.filter(r=>roleFilter==='全部'||roleFilter===r[0]).map(r=>`<tr><th><button class="textlink" data-act="reading:${r[4]}">${r[1]}</button></th><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></div>`}
function verdict(){
 const x=cases[scenario],pass=({listaccess:f=>f.every(Boolean),sitegate:([a,b,c,d])=>a&&(!b||c)&&d,secrets:([a,b,c,d])=>b&&c&&d,agent:([a,b,c])=>a&&b&&c,recording:([a,b,c,d])=>b&&!c&&d,file:([a,b,c,d,e])=>a&&(b&&c||d||e),entry:([a,b,c,d,e,f])=>a&&f&&(!b||c||d),graph:([a,b,c,d])=>b&&c&&(a||d),selected:f=>f.every(Boolean),azure:([a,b,c,d,e])=>b&&c&&!d&&e,team:([a,b,c,d])=>d&&(c||a&&b),pim:f=>f.every(Boolean),mail:f=>f[1],report:([a,b,c])=>a&&(b||c)})[scenario];
 const ok=pass(flags),flips=x.flags.filter((t,i)=>pass(flags.map((v,j)=>j===i?!v:v))!==ok);
 $('#verdict').innerHTML=`<small>按当前假设</small><h2 class="${ok?'yes':'no'}">${icon(ok?'check':'lock',25)}${ok?'允许操作':'无法完成'}</h2><p>${x.judge(flags)}</p><hr><small>${flips.length?'单独切换以下任意一项会改变判断':'单独切换一项不足以改变判断'}</small>${flips.map(t=>`<div class="reason">${esc(t)}</div>`).join('')}`
}
