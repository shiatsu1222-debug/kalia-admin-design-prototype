// Completes the audited source-admin workflows using local, synthetic prototype records.
window.KaliaCoverageCompletion=(()=>{
  'use strict';
  const D=KaliaWorkspaceData,C=KaliaConfiguration,WF=KaliaWorkflow,R=KaliaRestoration,Centers=KaliaCenters,SP=KaliaSourceParity;
  const cp=x=>x==null?x:JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),$=(s,r=document)=>r?.querySelector(s);
  const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const btn=(text,action,attrs='',primary=false)=>`<button type="button" class="button ${primary?'primary ':''}small" data-cc-action="${action}" ${attrs}>${text}</button>`;
  const input=(key,label,value='',type='text',attrs='')=>`<label class="field"><span>${e(label)}</span><input data-cc-input="${key}" type="${type}" value="${e(value)}" ${attrs}></label>`;
  const select=(key,label,options,value)=>`<label class="field"><span>${e(label)}</span><select data-cc-input="${key}">${options.map(o=>{const [v,n]=Array.isArray(o)?o:[o,o];return `<option value="${e(v)}" ${String(v)===String(value)?'selected':''}>${e(n)}</option>`;}).join('')}</select></label>`;
  const table=(title,columns,rows)=>`<section class="surface cc-report"><div class="surface-head"><h2>${e(title)}</h2></div><div class="table-scroll"><table class="data-table"><thead><tr>${columns.map(c=>`<th>${e(c)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${r.map(c=>`<td>${e(c??'—')}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${columns.length}">当前条件没有记录</td></tr>`}</tbody></table></div></section>`;
  let api,app,task=null,taskOriginal=null,rendering=false;
  const init=R.init;R.init=ctx=>{api=ctx;init(ctx);};
  const initApp=Centers.initApp;Centers.initApp=ctx=>{app=ctx;initApp(ctx);};
  const migrate=R.migrate;R.migrate=db=>{const value=migrate(db);if(value.coverageRevision===1)return value;const next=cp(value);next.coverageRevision=1;
    for(const [key,list]of Object.entries(next.rows))if(key.startsWith('store:')&&!key.includes('settings'))for(const row of list){row.currency||='INR';row.currencyDecimals??=2;}
    const old=next.configs['discovery:banners:0'];if(old?.fallbackRole&&!next.rows['discovery:fallback:0'])next.rows['discovery:fallback:0']=[{id:'fallback-imported',name:old.fallbackRole,sort:old.fallbackSort||10,status:'已启用'}];return next;};
  const dirty=R.dirty;R.dirty=()=>dirty()||!!(task&&!eq(task,taskOriginal));
  const discard=R.discard;R.discard=()=>{discard();task=null;taskOriginal=null;$('#completion-dialog')?.close();};
  const decorateCenters=Centers.decorate;Centers.decorate=()=>{decorateCenters();decorate();};
  const decorateDetails=Centers.decorateDetails;Centers.decorateDetails=()=>{decorateDetails();decorate();};
  const detailDecorate=KaliaDetailExperience.decorate;KaliaDetailExperience.decorate=()=>{detailDecorate();decorate();};
  const enhanceMedia=KaliaOperations.enhanceMedia;KaliaOperations.enhanceMedia=root=>{enhanceMedia(root);enhanceAV();};
  const can=(feature,action='edit')=>Centers.canFeature(feature,action);
  const actionsFor=WF.actionsFor;WF.actionsFor=id=>[...new Set([...actionsFor(id),...(['pricing','providers'].includes(id)?['delete']:id==='acquisition'?['edit']:[])])];
  const stamp=()=>new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
  const uid=prefix=>prefix+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,6);
  const rows=(id,tab)=>WF.rows(api.db(),id,tab);
  function commit(next,action,name,before,after){api.audit(next,action,name,JSON.stringify(before),JSON.stringify(after),'原型功能补齐');return api.commit(next);}
  function error(message){const el=$('#cc-error');if(el)el.textContent=message;else api.host.toast(message);}
  function close(force=false){const done=()=>{task=null;taskOriginal=null;$('#completion-dialog')?.close();};if(!force&&task&&!eq(task,taskOriginal))api.host.showConfirm('放弃未保存的修改？','当前表单尚未保存。',done,'放弃修改');else done();}
  function dialog(title,body,foot=''){
    let el=$('#completion-dialog');if(!el){el=document.createElement('dialog');el.id='completion-dialog';el.className='ws-dialog cc-dialog';el.setAttribute('aria-labelledby','cc-title');el.addEventListener('cancel',ev=>{ev.preventDefault();close();});document.body.append(el);}
    el.innerHTML=`<div class="modal-head"><h2 id="cc-title">${e(title)}</h2>${btn('×','close','aria-label="关闭"')}</div><div class="ws-modal-body">${body}<p class="ws-error" id="cc-error" role="alert"></p></div><div class="modal-foot"><span>${task?.kind?.startsWith('account')||task?.kind==='credential'?'本地交互示例':''}</span><div class="actions">${btn('取消','close')}${foot}</div></div>`;
    if(!el.open)el.showModal();KaliaRightDrawers.refresh();
  }
  function setTask(value){task=value;taskOriginal=cp(value);}

  // A01/A02 — account surfaces belong to the top account entry, not a third menu level.
  function openAccount(tab='profile'){
    const value=api.db().accountProfile||{nickname:'演示运营',avatar:'assets/celia.svg'};
    setTask(tab==='profile'?{kind:'account-profile',...cp(value)}:{kind:'account-security',mode:'password',step:1,current:'',password:'',confirm:'',oldCode:'',newCode:''});renderAccount();
  }
  function renderAccount(){
    const profile=task.kind==='account-profile';let body=`<div class="ws-modal-tabs" role="tablist">${btn('个人中心','account-tab','role="tab" aria-selected="'+profile+'" data-tab="profile"')}${btn('我的安全','account-tab','role="tab" aria-selected="'+!profile+'" data-tab="security"')}</div>`;
    if(profile)body+=`<div class="cc-profile"><img src="${e(task.avatar||'assets/celia.svg')}" alt="个人头像"><label class="button small">上传头像<input type="file" class="sr-only" data-cc-avatar accept="image/png,image/jpeg,image/webp"></label></div><div class="form-grid">${input('username','用户名','demo-operator','text','readonly')}${input('nickname','昵称',task.nickname,'text','required maxlength="48"')}</div>`;
    else{
      body+=`<div class="cc-segment">${btn('修改密码','security-mode','data-mode="password" aria-pressed="'+(task.mode==='password')+'"')}${btn('更换验证器','security-mode','data-mode="authenticator" aria-pressed="'+(task.mode==='authenticator')+'"')}</div>`;
      if(task.mode==='password')body+=`<div class="form-grid">${input('current','当前密码',task.current,'password','autocomplete="current-password" required')}${input('password','新密码',task.password,'password','autocomplete="new-password" minlength="8" required')}${input('confirm','确认新密码',task.confirm,'password','autocomplete="new-password" minlength="8" required')}</div>`;
      else if(task.step===1)body+=`<ol class="cc-steps"><li aria-current="step">1 验证身份</li><li>2 绑定验证器</li><li>3 确认绑定</li></ol><div class="form-grid">${input('current','当前密码',task.current,'password','autocomplete="current-password"')}${input('oldCode','旧验证器动态码',task.oldCode,'text','inputmode="numeric" maxlength="6" pattern="[0-9]{6}"')}</div>`;
      else if(task.step===2)body+='<ol class="cc-steps"><li>1 验证身份</li><li aria-current="step">2 绑定验证器</li><li>3 确认绑定</li></ol><div class="cc-qr" role="img" aria-label="绑定二维码占位">绑定二维码占位</div><p>此处展示新验证器绑定二维码；原型不生成真实密钥。</p>';
      else body+=`<ol class="cc-steps"><li>1 验证身份</li><li>2 绑定验证器</li><li aria-current="step">3 确认绑定</li></ol><div class="form-grid">${input('newCode','新验证器动态码',task.newCode,'text','inputmode="numeric" maxlength="6" pattern="[0-9]{6}"')}</div>`;
      body+='<div class="cc-impact">正式功能完成安全变更后须重新登录。</div>';
    }
    const text=profile?'保存个人资料':task.mode==='password'?'确认修改密码':task.step===1?'验证并生成绑定码':task.step===2?'已绑定，下一步':'确认更换验证器';dialog(profile?'个人中心':'我的安全',body,btn(text,'account-save','',true));
  }
  function saveAccount(){
    if(task.kind==='account-profile'){
      if(task.avatarBusy)return error('头像正在处理，请稍后保存。');
      if(!task.nickname.trim())return error('请填写昵称。');const next=cp(api.db()),value={nickname:task.nickname.trim(),avatar:task.avatar};next.accountProfile=value;
      if(commit(next,'修改个人资料','当前账号',api.db().accountProfile||{},value)){close(true);decorate();api.host.toast('个人资料已保存在本浏览器。');}return;
    }
    if(task.mode==='authenticator'){
      if(task.step===1){if(!task.current||!/^\d{6}$/.test(task.oldCode))return error('请填写当前密码和 6 位旧动态码。');task.current='';task.oldCode='';task.step=2;renderAccount();return;}
      if(task.step===2){task.step=3;renderAccount();return;}
      if(!/^\d{6}$/.test(task.newCode))return error('请输入 6 位新动态码。');
    }else if(!task.current||task.password.length<8||task.password!==task.confirm)return error('请填写当前密码，新密码至少 8 位且两次输入一致。');
    api.host.showConfirm('完成安全变更演示？','正式环境需校验身份并使旧会话失效；本原型只展示完成状态。',()=>{close(true);api.host.toast('安全变更流程演示完成，真实账号未修改。');},'完成演示');
  }

  // A03/A04/A16/A17 — use the existing form schema and save boundary.
  D.pages.payments.tabs.push(D.tab('currency','站点币种',{sections:[D.section('新订单计价',[D.sel('siteCurrency','站点币种',['INR','USD','CNY','EUR'],'INR'),D.num('currencyDecimals','金额小数位',2,{min:0,max:4,required:true}),D.area('currencyReason','变更原因','',{required:true})])]}));
  for(const view of D.pages.store.tabs){if(view.columns){const price=view.columns.find(f=>f.key==='price');if(price)price.label='售价';if(price&&!view.columns.some(f=>f.key==='currency'))view.columns.splice(view.columns.indexOf(price)+1,0,D.col('currency','币种'));}for(const row of view.rows||[]){row.currency||='INR';row.currencyDecimals??=2;}}
  const fieldsFor=C.fieldsFor;C.fieldsFor=(view,row,id,db)=>{
    let fields=fieldsFor(view,row,id,db);
    if(id==='admins'){
      fields=fields.map(f=>f.key==='nickname'?{...f,required:true}:f.key==='initialPassword'?{...f,label:row.new?'初始密码':'重置密码（留空保留）',required:!!row.new,minlength:8}:f);
      fields.splice(1,0,D.sel('avatar','头像',['assets/celia.svg','assets/city.svg','assets/coast.svg'],row.avatar||'assets/celia.svg'));
    }
    if(id==='store'){const config=db.configs['payments:currency:0']||{},currency=row.new?config.siteCurrency||'INR':row.currency||'INR',decimals=row.new?config.currencyDecimals??2:row.currencyDecimals??2;fields=fields.map(f=>f.key==='name'?{...f,required:false,label:'自定义名称（留空自动生成）'}:f.key==='price'?{...f,label:'售价（'+currency+'）',step:10**-decimals}:f);}
    if(id==='providers'&&view.id==='providers')fields=fields.filter(f=>!['apiKey','secret'].includes(f.key)).map(f=>f.key==='type'&&!row.new?{...f,readonly:true}:f);
    if(id==='payments'&&view.id==='channels'&&row.name==='Mock'){
      fields=[D.f('name','通道名称','text','Mock',{readonly:true}),D.sel('status','新订单接单状态',['可接单','暂停接单'],'暂停接单'),D.sel('mockAudience','适用账号',['whitelist','all'],row.mockAudience||'whitelist')];
      fields[2].options=[['whitelist','指定白名单'],['all','全部账号']];
      if((row.mockAudience||'whitelist')==='whitelist')fields.push(D.area('mockWhitelist','账号 UUID（每行一个，最多 128 个）',row.mockWhitelist||''));
      fields.push(D.toggle('mockRepeatBonus','重复领取首购奖励',false),D.toggle('mockAdConversion','计入广告转化',false),D.toggle('mockBusinessStats','计入经营统计',false),D.area('reason','变更原因','',{required:true}));
    }
    return fields;
  };
  const refInfo=WF.refInfo;WF.refInfo=(db,row,id)=>{
    const after=refInfo(db,row,id);
    if(id==='store'){
      const original=api.state().modalOriginal,config=db.configs['payments:currency:0']||{};if(after.new||original&&after.price!==original.price){after.currency=config.siteCurrency||'INR';after.currencyDecimals=config.currencyDecimals??2;}
    }
    if(id==='store'&&!String(after.name||'').trim()){
      const s=api.state(),type=s.tab==='all'?after._sourceTab||after.kind:s.tab;
      const n=type==='members'||type==='passes'?after.days||30:after.coins||after.amount||100;
      const names=type==='members'?[`${n}-day membership`,`Membresía de ${n} días`,`Abonnement de ${n} jours`,`Assinatura de ${n} dias`,`${n} दिन की सदस्यता`,`${n} 天会员`]:type==='coins'?[`${n} coins`,`${n} monedas`,`${n} pièces`,`${n} moedas`,`${n} सिक्के`,`${n} 金币`]:type==='passes'?[`${n}-day drama pass`,`Pase de serie de ${n} días`,`Pass série de ${n} jours`,`Passe de série de ${n} dias`,`${n} दिन का ड्रामा पास`,`${n} 天剧集通行证`]:['First purchase bundle','Paquete de primera compra','Offre de premier achat','Pacote de primeira compra','पहली खरीद का पैक','首购礼包'];
      after.name=names[5];after.autoNamed=true;after.generatedNames=Object.fromEntries(['English','Español','Français','Português','हिन्दी','简体中文'].map((l,i)=>[l,names[i]]));
    }
    return after;
  };
  const rowError=C.rowError;C.rowError=(row,id,db)=>{
    const prior=rowError(row,id,db);if(prior)return prior;
    if(id==='admins'&&row.new&&String(row.initialPassword||'').length<8)return '新增管理员须设置至少 8 位初始密码。';
    if(id==='store'){const config=db.configs['payments:currency:0']||{},decimals=row.new||row.price!==api.state().modalOriginal?.price?config.currencyDecimals??2:row.currencyDecimals??2;if(Number.isFinite(row.price)&&Math.abs(row.price*10**decimals-Math.round(row.price*10**decimals))>1e-7)return '售价最多保留 '+decimals+' 位小数。';}
    if(id==='payments'&&row.name==='Mock'){
      const ids=String(row.mockWhitelist||'').split(/\s+/).filter(Boolean);
      if((row.mockAudience||'whitelist')==='whitelist'&&(!ids.length||ids.length>128||ids.some(x=>!/^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i.test(x))))return '请填写 1 至 128 个有效账号 UUID，每行一个。';
      if((row.mockAudience||'whitelist')==='whitelist'&&new Set(ids).size!==ids.length)return '白名单包含重复账号。';
    }
    return '';
  };
  const priceFor=C.priceFor;C.priceFor=(name,model,db)=>{const spec=C.selectedSpec(name,model,db);if(spec&&(db.deletedPriceSpecIds||[]).includes(spec.specId))return undefined;return priceFor(name,model,db);};
  function saveMock(){
    if(!can('payments'))return;const s=api.state(),row=cp(s.modal),err=C.rowError(row,'payments',api.db());if(err)return KaliaOperations.validation(err);if(!row.reason?.trim())return KaliaOperations.validation('请填写变更原因。');
    row.policyVersion=uid('mock-policy');row.freezeOnOrderCreation=true;
    const finish=()=>{const next=cp(api.db()),list=api.rowsFor(),index=list.findIndex(x=>x.id===row.id);if(index<0)return;list[index]=row;next.rows[api.key()]=list;if(commit(next,'保存 Mock 支付策略',row.name,s.modalOriginal,{...row,mockWhitelistCount:String(row.mockWhitelist||'').split(/\s+/).filter(Boolean).length})){s.modal=null;s.modalOriginal=null;$('#ws-dialog').close();api.host.setQuery({detail:null});api.renderPage();api.host.toast('策略已保存，新建订单按当前策略固定统计范围。');}};
    api.host.showConfirm('保存 Mock 支付策略？','仅影响新建订单；已建订单保留创建时的奖励和统计策略。',()=>{
      if(row.status==='可接单'&&row.mockAudience==='all')api.host.showConfirm('确认向全部账号开放模拟支付？','开放范围为全部账号，请再次核对奖励、广告转化和经营统计选项。',finish,'确认全部开放');else finish();
    },'核对并保存');
  }

  // A05/A06 — credentials and upstream discovery are separate from provider metadata.
  function openCredential(id){const row=rows('providers','providers').find(r=>r.id===id);if(!row||!can('providers'))return;setTask({kind:'credential',id,key:''});dialog('访问凭据 · '+row.name,`<div class="cc-impact">保存新密钥后暂停引用此服务商的旧发布路线。</div><div class="form-grid">${input('key','新 API Key（仅输入虚构值）','','password','autocomplete="new-password"')}</div>`,btn('保存密钥并暂停旧发布','credential-save','',true));}
  function saveCredential(){
    if(!task.key.trim())return error('请填写虚构 API Key。');if(!can('providers'))return;const provider=rows('providers','providers').find(r=>r.id===task.id);if(!provider)return error('服务商已移除，请重新打开。');
    const models=rows('providers','models').filter(m=>m.provider===provider.name).map(m=>m.name),bindings=rows('functions','bindings').filter(b=>models.includes(b.liveBinding?.model||b.model));
    api.host.showConfirm('更换密钥并暂停旧路线？',`${provider.name} · 关联 ${bindings.length} 条业务配置；需要核对后重新上线。`,()=>{
      if(!can('providers'))return;const next=cp(api.db()),list=rows('providers','providers'),target=list.find(r=>r.id===provider.id);target.credential='已配置（本地示例）';target.credentialRevision=uid('credential');next.rows['providers:providers:0']=list;
      next.rows['functions:bindings:0']=rows('functions','bindings').map(b=>models.includes(b.liveBinding?.model||b.model)?{...b,status:'草稿',liveBinding:null,credentialPaused:true}:b);
      if(commit(next,'更换服务商密钥并暂停路线',provider.name,{credential:provider.credential},{credential:target.credential,paused:bindings.map(b=>b.name)})){close(true);api.renderPage();api.host.toast('凭据状态已更新；受影响路线已暂停。');}
    },'保存并暂停');
  }
  function openSync(id){const provider=rows('providers','providers').find(r=>r.id===id);if(!provider||!can('providers'))return;setTask({kind:'sync',id});renderSync();}
  function catalogue(){const provider=rows('providers','providers').find(r=>r.id===task.id);return [...rows('providers','models').filter(m=>m.provider===provider.name).map(m=>({upstream:m.upstreamId||m.name,name:m.name,capability:m.capability,registered:true})),{upstream:'demo-vision-v2',name:'Demo Vision v2',capability:'图片编辑',registered:rows('providers','models').some(m=>m.provider===provider.name&&m.upstreamId==='demo-vision-v2')}];}
  function renderSync(){const provider=rows('providers','providers').find(r=>r.id===task.id);dialog('同步模型 · '+provider.name,`<div class="cc-impact">目录为本地示例；登记后保持停用，配置规格后再启用。</div><div class="table-scroll"><table class="data-table"><thead><tr><th>上游模型</th><th>能力</th><th>登记状态</th><th>操作</th></tr></thead><tbody>${catalogue().map((m,i)=>`<tr><td>${e(m.upstream)}</td><td>${e(m.capability)}</td><td>${m.registered?'已登记':'未登记'}</td><td>${btn(m.registered?'已登记':'登记模型','sync-register',`data-index="${i}" ${m.registered?'disabled':''}`)}</td></tr>`).join('')}</tbody></table></div>`,btn('重新同步','sync-refresh'));}
  function registerModel(index){if(!can('providers'))return;const value=catalogue()[index],provider=rows('providers','providers').find(r=>r.id===task.id);if(!value||value.registered||!provider)return;
    const next=cp(api.db()),list=rows('providers','models'),row={...cp(D.pages.providers.tabs.find(t=>t.id==='models').rows[0]),id:uid('model'),name:value.name,provider:provider.name,upstreamId:value.upstream,capability:value.capability,media:'图片',status:'已停用',inputs:[],inputBindings:{}};
    row.modelId=value.upstream;list.push(row);next.rows['providers:models:0']=list;if(commit(next,'登记上游模型',row.name,{},row)){renderSync();api.host.toast('模型已登记并保持停用。');}
  }

  // A07–A10 — the table definitions mirror the source scopes, unknown is never displayed as zero.
  const dailyAll=[['date','统计日期'],['spend','投放消耗'],['installs','首次启动量'],['new','注册账号'],['cpi','CPI 安装成本'],['cpa','CPA（激活成本）'],['payers','付费人数'],['revenue','付费金额'],['payerRate','付费率'],['roas','ROAS'],['arpu','ARPU'],['arppu','ARPPU'],['orders','支付订单'],['paid','支付成功'],['invoked','支付唤起'],['first','首次真实付款'],['firstRefunded','首充中已退款'],['confirmedOrders','支付订单中已成功'],['paymentRate','支付成功率'],['retention','次日留存'],['day3','3 日留存'],['day5','5 日留存'],['day7','7 日留存'],['day14','14 日留存'],['jobs','AI 任务创建'],['success','AI 任务完成量'],['completion','AI 任务完成率'],['averageDuration','AI 平均耗时'],['cumulative','累计用户'],['active','DAU'],['launches','启动次数'],['launchesPerUser','人均启动次数'],['usageDuration','人均使用时长']];
  const dailyColumns=all=>cp(all?dailyAll:dailyAll.filter(([k])=>['date','new','active','orders','paid','first','retention','jobs','success','completion','spend','cpa'].includes(k)));
  function dailyValue(key,row){const unknown=['installs','cpi','roas','launches','launchesPerUser','usageDuration'];if(unknown.includes(key))return '未接入';if(['day3','day5','day7','day14'].includes(key))return '观察中';if(key==='firstRefunded')return 0;if(key==='confirmedOrders')return row.paid;if(key==='paymentRate')return row.orders?(row.paid/row.orders*100).toFixed(1)+'%':'不可计算';if(key==='averageDuration')return row.jobs?'92.8 秒':'不可计算';if(key==='payers')return Math.max(0,row.paid-1);if(key==='payerRate')return row.active?((row.paid-1)/row.active*100).toFixed(1)+'%':'不可计算';if(key==='arpu')return row.active?(row.revenue/row.active).toFixed(2):'不可计算';if(key==='arppu')return row.paid>1?(row.revenue/(row.paid-1)).toFixed(2):'不可计算';return row[key]??'—';}
  const activity=D.pages.activity.tabs[0];
  for(const [key,label] of [['newActive','新增当日活跃'],['newCreators','新增当日创作'],['chatUsers','聊天人数'],['liveComments','直播评论数'],['success','生成成功'],['failed','生成失败'],['templateJobs','模板任务数'],['templateSuccess','模板成功数']])if(!activity.columns.some(c=>c.key===key))activity.columns.push(D.col(key,label));
  for(const r of activity.rows)Object.assign(r,{newActive:Math.round(r.new*.6),newCreators:Math.round(r.new*.2),chatUsers:Math.round(r.active*.8),liveComments:r.live*3,success:Math.floor(r.jobs*.95),failed:Math.ceil(r.jobs*.05),templateJobs:Math.round(r.jobs*.5),templateSuccess:Math.round(r.jobs*.45)});
  function reportSupplement(kind,list){
    if(kind==='activity')return table('角色聊天排行',['角色','聊天人数','消息数'],list.length?app.characters().slice(0,3).map((r,i)=>[r.name,16-i*3,64-i*7]):[])+table('模板使用排行',['模板','使用人数','任务数','成功','失败'],list.length?rows('templates','face').map((r,i)=>[r.name,12-i*2,20-i*3,18-i*3,2]):[]);
    if(kind==='transactions'){
      const count=list.reduce((n,r)=>n+Number(r.paid||0),0),amount=list.reduce((n,r)=>n+Number(r.revenue||0),0);
      return table('按建单日统计',['建单日期','支付订单','支付订单中已成功','支付成功率'],list.map(r=>[r.date,r.orders||r.paid+3,r.paid,((r.paid/(r.orders||r.paid+3))*100).toFixed(1)+'%']))+table('按支付方式与币种统计',['支付方式','币种','付款笔数','付款人数','首购','复购','续费','付款金额','退款笔数','退款金额','净收金额'],list.length?[['DemoPay','INR',count,Math.max(0,count-2),Math.max(0,count-4),4,0,amount,0,0,amount]]:[]);
    }return '';
  }

  // A11/A12 — named lists retain independent storage scopes.
  D.pages.discovery.tabs.push(D.view('fallback','兜底主推',[['name','角色'],['sort','排序'],['status','状态']],[],[D.sel('name','角色',D.characters||KaliaData.characters.map(r=>r.name)),D.num('sort','排序',10),D.sel('status','状态',['已启用','已停用'])],{canAdd:true,addLabel:'新增兜底角色',reorder:true}));
  const banner=D.pages.discovery.tabs.find(t=>t.id==='banners');for(const section of banner.sections||[])section.fields=section.fields.filter(f=>!['fallbackRole','fallbackSort'].includes(f.key));
  function openRoleBatch(){if(!can('discovery'))return;const selected=api.rowsFor().map(r=>r.roleRef||app.characters().find(c=>c.name===r.name)?.id).filter(Boolean);setTask({kind:'role-batch',selected,search:''});renderRoleBatch();}
  function renderRoleBatch(){const matches=app.characters().filter(r=>!task.search||(r.name+' '+r.id).toLowerCase().includes(task.search.toLowerCase()));dialog('批量选择展示角色',`<form id="cc-role-search" class="filters">${input('search','搜索角色',task.search)}<button class="button small" type="submit">查询</button></form><div class="cc-selection"><span>已选 ${task.selected.length} / 50</span>${btn('全选当前结果','roles-all')}${btn('清空选择','roles-clear')}</div><div class="cc-pick-list">${matches.map(r=>`<label><input type="checkbox" data-cc-role="${e(r.id)}" ${task.selected.includes(r.id)?'checked':''}><img src="${e(r.cover)}" alt=""><span>${e(r.name)}</span></label>`).join('')}</div>`,btn('应用名单','roles-apply','',true));}
  function applyRoleBatch(){if(!can('discovery'))return;const s=api.state(),previous=api.rowsFor(),selected=task.selected.map((id,i)=>{const role=app.characters().find(r=>r.id===id),known=previous.find(r=>r.roleRef===id||r.name===role.name);return known?{...known,sort:(i+1)*10}:{id:uid('placement'),name:role.name,roleRef:id,cover:role.cover,sort:(i+1)*10,status:'已启用'};});const next=cp(api.db());next.rows[api.key()]=selected;if(s.tab==='categories')next.configs[api.key()]={...s.config,source:'使用手动名单'};if(commit(next,'保存展示角色名单',s.view.label,previous,selected)){close(true);api.reloadConfig();api.renderPage();}}

  // A13 — source adapters bind real prototype objects, versions and return routes.
  function sourceObject(key,version){
    const [type,parent,id]=String(key||'').split(':');let value,originRoute,values={};
    if(type==='role'||type==='live'){value=app?.characters().find(r=>r.id===parent);if(value){values={name:value.name,description:value.bio||'',shortIntro:value.subtitle||'',opening:value.opening||'',occupation:value.details?.occupation||'',personality:value.details?.publicPersonality||value.personality||'',appearance:value.details?.appearance||''};if(type==='live')Object.assign(values,{giftName:value.details?.gifts?.map(g=>g.name).join('\n')||'',entryText:value.details?.phrases?.filter(p=>p.group==='entry').map(p=>p.text).join('\n')||'',idleText:value.details?.phrases?.filter(p=>p.group==='idle').map(p=>p.text).join('\n')||'',interactionText:value.details?.phrases?.filter(p=>p.group==='interaction').map(p=>p.text).join('\n')||''});originRoute='#/characters?edit='+parent+'&tab='+(type==='live'?'live':'base');}}
    else if(type==='series'||type==='episode'){const series=app?.series.contentSource(parent,version);value=type==='episode'?series?.episodes.find(r=>r.id===id):series;if(value){values={name:value.title||value.name||('第 '+value.number+' 集'),description:value.description||''};originRoute='#/series?edit='+parent+'&tab='+(type==='episode'?'episodes':'base');}}
    else if(type==='album'||type==='media'){const role=app?.characters().find(r=>r.id===parent);value=id?role?.details?.album.find(r=>r.id===id):role;if(value){values={name:value.name,description:value.description||''};originRoute='#/characters?edit='+parent+'&tab=media';}}
    else if(type==='template'||type==='product'||type==='taxonomy'||type==='placement'){const module={template:'templates',product:'store',taxonomy:'content-tags',placement:'discovery'}[type];value=api&&rows(module,parent).find(r=>r.id===id);if(value){values={name:value.name,description:value.description||value.rights||value.subtitle||''};originRoute='#/workspace?module='+module+'&tab='+parent+'&detail='+id;}}
    else if(['photo','video','wizard','animate','camera','settings'].includes(type)){
      if(['animate','camera'].includes(type)){value=api&&rows('functions','bindings').find(r=>r.id===parent);if(value){values={name:value.name,description:value.description||''};originRoute='#/workspace?module=functions&detail='+parent;}}
      else{const module=type==='settings'?parent:'tool-settings',tab=type==='settings'?id:type,view=D.pages[module]?.tabs.find(t=>t.id===tab);if(view){const config={...WF.defaults(view),...api.db().configs[module+':'+tab+':0']};value=config;if(type!=='settings'&&parent&&parent!=='config'){value=config.options?.find(r=>r.id===parent);if(value)values={name:value.name,description:value.description||''};}else{values={name:config.name||config.title||view.label,description:config.description||''};for(const [i,group]of C.optionGroups(view).entries()){const names=(config.options||C.optionDefaults(view)).filter(r=>r.group===group).map(r=>r.name).join('\n');if(type==='wizard')values['option'+i]=names;else values[/动作/.test(group)?'actionName':/场景/.test(group)?'sceneName':'outfitName']=names;}}originRoute=type==='settings'?'#/workspace?module='+module+'&tab='+tab:'#/tools?tool='+type+'&tab=materials';}}
    }
    if(!value)return null;return {value,values,originRoute};
  }
  function translationSource(key,version='draft'){
    if(!api||!app)return null;const type=String(key||'').split(':')[0],domain=SP.domains().find(d=>d.id===type);if(!domain)return null;
    // Only series has distinct persisted live snapshots. Other entities have one saved version.
    if(version==='live'&&!['series','episode','product'].includes(type))return null;
    const result=sourceObject(key,version);if(!result)return null;
    const {value,values,originRoute}=result;if(type==='product'&&(version==='live')!==(value.status==='已上线'))return null;
    return {key,version,name:values.name,description:values.description||'',values:Object.fromEntries(domain.keys.map(k=>[k,values[k]||''])),business:domain.label,source:'简体中文',originRoute,persisted:true};
  }
  function translationEntity(link){
    if(!api||!app)return null;const s=api.state(),role=app.snapshot().roleDraft;
    if(link.closest('#aux-dialog')&&role){const pending=app.role.mediaTarget('record');if(pending&&app.role.mediaKind()==='album')return {...translationSource('media:'+role.id+':'+pending.id,'draft'),persisted:!!app.characters().find(r=>r.id===role.id)?.details?.album.some(r=>r.id===pending.id)};}
    if(link.closest('#ws-dialog')&&s.modal){let type=({templates:'template',store:'product','content-tags':'taxonomy',discovery:'placement'})[s.id],key;
      if(s.modalView==='tool-option'){type=s.tab;key=type+':'+s.modal.id;}else if(type)key=type+':'+(s.modal._sourceTab||s.tab)+':'+s.modal.id;
      if(key){const version=s.id==='store'&&s.modal.status==='已上线'?'live':'draft';const source=translationSource(key,version);return source?{...source,persisted:!s.modal.new}:{key,version,name:s.modal.name,business:SP.domains().find(d=>d.id===type)?.label,source:'简体中文',persisted:false};}
    }return null;
  }
  function translationLink(key,version='draft',label='多语言内容'){const source=translationSource(key,version);if(!source||!can('translation','view'))return '';const route='#/workspace?'+new URLSearchParams({module:'translation',tab:'content',entity:key,entityVersion:version,business:source.business});return `<a class="button small cc-translation" data-route="${e(route)}" href="${e(route)}">${e(label)}</a>`;}

  // A14 — video/audio files use lightweight saved references; playback is a local session preview.
  const mediaFiles=new Map();
  const mediaChoices=type=>[...mediaFiles].filter(([,v])=>v.type===type).map(([id,v])=>[id,v.name]);
  const isMedia=(id,type)=>String(id||'').startsWith(type==='音频'?'LOCAL-AUDIO-':type==='视频'?'LOCAL-VIDEO-':'LOCAL-IMAGE-');
  function enhanceAV(){
    if(!app)return;for(const el of document.querySelectorAll('select[data-rd-field]')){
      const key=el.dataset.rdField,scope=el.dataset.rdScope,record=app.role.mediaTarget(scope);if(!record||el.closest('[hidden]'))continue;
      const kind=app.role.mediaKind(),type=['backgroundLoop','openingMedia','privateStream'].includes(key)?'视频':scope==='record'&&key==='media'?(kind==='liveMedia'&&record.type==='背景音乐'?'音频':kind==='album'?record.type:'视频'):null;
      if(!['视频','音频'].includes(type)||el.parentElement.querySelector('[data-cc-av]'))continue;
      const line=document.createElement('div');line.className='cc-av';line.innerHTML=`<label class="button small">上传${type}<input class="sr-only" type="file" data-cc-av="${e(key)}" data-scope="${e(scope)}" data-type="${type}" accept="${type==='音频'?'audio/*':'video/*'}" ${!can('characters')?'disabled':''}></label>${btn('预览','av-preview',`data-key="${e(key)}" data-scope="${e(scope)}"`)}<span>${e(record._avFiles?.[key]?.name||'')}</span>`;el.after(line);el.parentElement.querySelector('[data-rd-action=preview]')?.remove();
      const current=record[key];if(current&&!Array.from(el.options).some(o=>o.value===current))el.add(new Option(record._avFiles?.[key]?.name||'已选本地素材',current));if(current&&/^LOCAL-(VIDEO|AUDIO)-/.test(current)){const option=Array.from(el.options).find(o=>o.value===current);if(option)option.textContent=record._avFiles?.[key]?.name||'已选本地素材';}el.value=current||'';
    }
  }
  function uploadAV(el){const file=el.files?.[0];if(!file||!can('characters'))return;const type=el.dataset.type,key=el.dataset.ccAv,scope=el.dataset.scope,record=app.role.mediaTarget(scope);if(!record)return;
    if(file.size>50*1024*1024||!file.size||!(type==='音频'?/^audio\//:/^video\//).test(file.type)){api.host.toast('请选择 50 MB 以内的有效'+type+'文件。');el.value='';return;}
    const id=(type==='音频'?'LOCAL-AUDIO-':'LOCAL-VIDEO-')+uid('file'),value={name:file.name,size:file.size,type,url:URL.createObjectURL(file)};mediaFiles.set(id,value);record[key]=id;record._avFiles={...record._avFiles,[key]:{name:file.name,size:file.size,type,localOnly:true}};
    app.role.mediaChanged(scope,key);const control=el.closest('.field')?.querySelector('select[data-rd-field]')||document.querySelector(`select[data-rd-field="${key}"][data-rd-scope="${scope}"]`);if(control){control.add(new Option(file.name,id));control.value=id;}el.parentElement.parentElement.querySelector('span').textContent=file.name;api.host.toast('已选择'+type+'，保存当前配置后保留文件引用。');
  }

  // A20 — a sale price is not a generation definition; deletion respects that ownership.
  function removePrice(specId){if(!can('pricing','delete'))return;const price=rows('pricing','specs').find(p=>p.specId===specId);if(!price)return api.host.toast('当前规格没有独立售价。');
    if(price.status==='在售')return api.host.toast('请先暂停销售并保存，再删除售价。');
    api.host.showConfirm('删除售价和相关发布路线？','保留生成规格。关联业务路线将暂停，需重新定价后核对上线。',()=>{
      if(!can('pricing','delete'))return;const next=cp(api.db()),definition=C.allSpecs(api.db()).find(s=>s.specId===specId);next.rows['pricing:specs:0']=rows('pricing','specs').filter(p=>p.specId!==specId);next.deletedPriceSpecIds=[...new Set([...(next.deletedPriceSpecIds||[]),specId])];
      next.rows['functions:bindings:0']=rows('functions','bindings').map(b=>definition&&(b.specRef===definition.id||b.spec===definition.name&&b.model===definition.model||b.liveBinding?.spec===definition.name&&b.liveBinding?.model===definition.model)?{...b,status:'草稿',liveBinding:null,priceRemoved:true}:b);
      if(commit(next,'删除售价并暂停路线',price.name,price,{removed:true,generationRetained:true})){api.renderPage();api.host.toast('售价已删除，生成规格保留。');}
    },'删除售价');
  }
  function removeDefinition(id){if(!can('providers','delete'))return;const value=api.rowsFor().find(r=>r.id===id);if(!value)return;const price=rows('pricing','specs').find(p=>p.specId===value.specId),refs=C.references(value,'providers',api.db());if(price)return api.host.toast('请先在计费配置暂停并删除售价，再处理生成规格。');if(refs.length)return api.host.toast('生成规格仍被引用：'+refs.join('、'));api.host.showConfirm('删除生成规格？','此规格没有关联售价或业务引用。',()=>{const next=cp(api.db());next.rows['providers:specs:0']=rows('providers','specs').filter(r=>r.id!==id);if(commit(next,'删除生成规格',value.name,value,{}))api.renderPage();},'删除生成规格');}

  // A21 — spend entries have stable IDs and can be edited without introducing another workspace.
  const seedSpend={id:'spend-demo-1',date:'2026-12-01',channel:'Facebook',campaign:'DEMO-CAMPAIGN',currency:'INR',amount:600,note:'',updated:'2026-12-01 09:00'};
  const spends=()=>api.db().spends.length?api.db().spends.map((r,i)=>({id:r.id||'legacy-spend-'+i,...r})): [cp(seedSpend)];
  function spendTable(){const f={start:'2026-11-25',end:'2026-12-01',campaign:'',currency:'全部币种',...api.state().ledgerFilters},list=spends().filter(r=>r.date>=f.start&&r.date<=f.end&&(f.currency==='全部币种'||r.currency===f.currency)&&(!f.campaign||(r.channel+' '+r.campaign).toLowerCase().includes(f.campaign.toLowerCase()))),totals={};list.forEach(r=>totals[r.currency]=(totals[r.currency]||0)+Number(r.amount));
    return `<section class="surface ws-overview-section"><div class="surface-head"><h2>投放花费台账</h2>${btn('录入花费','spend-new')}</div><form id="ws-ledger-filter" class="filters">${api.field(D.f('start','起始日期','date',f.start),f.start,'ledger')}${api.field(D.f('end','结束日期（含）','date',f.end),f.end,'ledger')}${api.field(D.f('campaign','渠道或广告系列','text',f.campaign),f.campaign,'ledger')}${api.field(D.sel('currency','币种',['全部币种','INR','USD','CNY','EUR']),f.currency,'ledger')}<button class="button primary" type="submit">查询台账</button><button class="button small" type="button" data-ws-action="reset-ledger">重置</button></form><p class="ws-error" id="ws-ledger-error" role="alert"></p><div class="table-scroll"><table class="data-table"><thead><tr>${['日期','渠道','广告系列','币种','花费','备注','最后保存','操作'].map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody>${list.map(r=>`<tr><td>${e(r.date)}</td><td>${e(r.channel)}</td><td>${e(r.campaign)}</td><td>${e(r.currency)}</td><td>${Number(r.amount).toFixed(2)}</td><td>${e(r.note||'—')}</td><td>${e(r.updated||'—')}</td><td>${btn('编辑','spend-edit',`data-id="${e(r.id)}"`)}</td></tr>`).join('')||'<tr><td colspan="8">当前条件没有花费记录</td></tr>'}</tbody></table></div><div class="pagination">${Object.entries(totals).map(([k,v])=>'<span>'+e(k)+' 合计 '+v.toFixed(2)+'</span>').join('')}</div></section>`;
  }
  function openSpend(id){if(!can('acquisition'))return;const existing=spends().find(r=>r.id===id);setTask({kind:'spend',...cp(existing||{id:uid('spend'),date:'2026-12-01',channel:'Facebook',campaign:'',currency:'INR',amount:null,note:''})});dialog(existing?'编辑投放花费':'录入投放花费',`<div class="form-grid">${input('date','投放日期',task.date,'date')}${select('channel','渠道',['Facebook','Instagram','其他'],task.channel)}${input('campaign','广告系列',task.campaign)}${select('currency','币种',['INR','USD','CNY','EUR'],task.currency)}${input('amount','花费',task.amount,'number','min="0.01" step="0.01"')}${input('note','备注',task.note,'text','maxlength="500"')}</div>`,btn('保存花费','spend-save','',true));}
  function saveSpend(){if(!can('acquisition'))return;if(!task.date||!task.channel||!Number.isFinite(Number(task.amount))||Number(task.amount)<=0)return error('请填写日期、渠道及大于 0 的花费。');const next=cp(api.db()),list=spends(),value={...cp(task),amount:Number(task.amount),updated:stamp()};delete value.kind;const index=list.findIndex(r=>r.id===value.id);if(index<0)list.unshift(value);else list[index]=value;next.spends=list;if(commit(next,index<0?'录入花费':'编辑花费',value.campaign,index<0?{}:taskOriginal,value)){close(true);api.renderPage();api.host.toast('投放花费已保存。');}}
  const acquisitionSources=()=>table('采集与确认状态',['数据来源','采集状态','最近采集','服务端确认队列','最近确认'],[['H5 落地页','示例已接入','2026-12-01 09:00','待确认 2 / 失败 0','2026-12-01 08:59'],['广告平台成本','未接入','—','—','—']]);

  function decorate(){
    if(!api||!app||rendering)return;rendering=true;try{
      const header=$('.header-user');if(header&&!header.dataset.ccReady){header.dataset.ccReady='true';header.classList.add('cc-account');header.innerHTML='<button type="button" class="cc-account-button" data-cc-action="account-menu" aria-expanded="false" aria-label="账号菜单"><span class="user-mark">演</span><span data-cc-nickname>演示运营</span>⌄</button><div class="cc-account-menu" hidden>'+btn('个人中心','account-profile')+btn('我的安全','account-security')+'</div>';}
      if(header){$('[data-cc-nickname]',header).textContent=api.db().accountProfile?.nickname||'演示运营';const avatar=api.db().accountProfile?.avatar,mark=$('.user-mark',header);if(avatar)mark.innerHTML='<img src="'+e(avatar)+'" alt="">';}
      const s=api.state(),main=$('#main'),modal=$('#ws-dialog');
      if(s.id==='providers'&&s.tab==='providers')for(const el of main.querySelectorAll('[data-ws-action=row]')){if(el.parentElement.querySelector('[data-cc-action=provider-sync]'))continue;el.insertAdjacentHTML('afterend',btn('同步模型','provider-sync',`data-id="${e(el.dataset.id)}" ${!can('providers')?'disabled':''}`)+btn('访问凭据','provider-credential',`data-id="${e(el.dataset.id)}" ${!can('providers')?'disabled':''}`));}
      if(s.id==='providers'&&s.tab==='specs')for(const el of main.querySelectorAll('[data-ws-action=remove]')){el.textContent='删除生成规格';const spec=api.rowsFor().find(r=>r.id===el.dataset.id);if(spec&&!el.parentElement.querySelector('[data-cc-action=price-remove]'))el.insertAdjacentHTML('beforebegin',btn('删除售价','price-remove',`data-spec="${e(spec.specId)}" ${!can('pricing','delete')?'disabled':''}`));}
      if(s.id==='functions')for(const card of main.querySelectorAll('[data-binding-id]')){const row=api.rowsFor().find(r=>r.id===card.dataset.bindingId),type=/动画/.test(row?.name)?'animate':/相机|拍照/.test(row?.name)?'camera':null;if(type&&!$('.cc-translation',card))$('.actions',card)?.insertAdjacentHTML('beforeend',translationLink(type+':'+row.id));}
      if(s.id==='discovery'&&['categories','fallback'].includes(s.tab)&&!$('#cc-role-batch',main)){$('.ws-list>.surface-head',main)?.insertAdjacentHTML('beforeend',btn('批量选择角色','role-batch','id="cc-role-batch" '+(!can('discovery')?'disabled':''))+btn('清空名单','role-clear-list',!can('discovery')?'disabled':''));}
      if(s.id==='discovery'&&s.tab==='banners'&&!$('.cc-fallback-link',main)){$('.ws-config-disclosure',main)?.insertAdjacentHTML('beforeend','<a class="button small cc-fallback-link" data-route="#/workspace?module=discovery&tab=fallback" href="#/workspace?module=discovery&tab=fallback">维护兜底主推名单</a>');}
      for(const button of main.querySelectorAll('[data-ws-action=spend],[data-cc-action=spend-new],[data-cc-action=spend-edit]'))button.disabled=!can('acquisition');
      if(modal?.open&&s.id==='payments'&&s.modal?.name==='Mock'&&!$('.cc-impact',modal)){$('#ws-row-form',modal)?.prepend(Object.assign(document.createElement('div'),{className:'cc-impact',textContent:'每笔订单固定创建时的支付策略，后续配置不追溯修改。'}));}
      if(modal?.open&&s.id==='store'&&!$('.cc-auto-name',modal)){$('#ws-row-form',modal)?.insertAdjacentHTML('beforeend','<div class="cc-auto-name"><details><summary>默认名称与六语言展示</summary><div data-cc-generated-names></div></details></div>');updateGeneratedNames();}
      if(modal?.open&&s.id==='store'&&!$('.cc-currency-impact',modal)){const cfg=api.db().configs['payments:currency:0'];if(cfg&&cfg.siteCurrency!==(s.modal.currency||'INR'))$('#ws-row-form',modal)?.insertAdjacentHTML('afterbegin','<div class="cc-impact cc-currency-impact">当前商品 '+e(s.modal.currency||'INR')+'；重新定价使用 '+e(cfg.siteCurrency)+'，保留 '+e(cfg.currencyDecimals)+' 位小数。</div>');}
      if(modal?.open&&s.modal){let key;if(s.id==='templates')key='template:'+(s.modal._sourceTab||s.tab)+':'+s.modal.id;else if(s.id==='content-tags')key='taxonomy:'+s.tab+':'+s.modal.id;else if(s.id==='discovery')key='placement:'+s.tab+':'+s.modal.id;else if(s.modalView==='tool-option')key=s.tab+':'+s.modal.id;if(key&&!s.modal.new&&!$('.cc-translation',modal))$('.modal-head',modal)?.insertAdjacentHTML('beforeend',translationLink(key));}
      if(['tool-settings','rules'].includes(s.id)&&!modal?.open&&!$('.cc-translation',main))$('.page-head .actions',main)?.insertAdjacentHTML('beforeend',translationLink(s.id==='tool-settings'?s.tab+':config':'settings:rules:'+s.tab));
      const series=app.series.snapshot();if(series.draft){for(const el of main.querySelectorAll('[data-series-action=edit-episode]'))if(!el.parentElement.querySelector('.cc-translation'))el.insertAdjacentHTML('afterend',translationLink('episode:'+series.id+':'+el.dataset.id));}
      const role=app.snapshot().roleDraft;if(role){if(app.snapshot().roleTab==='media'&&!$('#cc-album-translation'))$('#role-section .detail-toolbar')?.insertAdjacentHTML('beforeend',translationLink('album:'+role.id,'draft','相册多语言').replace('class="button','id="cc-album-translation" class="button'));if(app.snapshot().roleTab==='media')for(const el of document.querySelectorAll('#role-section [data-rd-action=edit-record][data-kind=album]'))if(!el.parentElement.querySelector('.cc-translation'))el.insertAdjacentHTML('afterend',translationLink('media:'+role.id+':'+el.dataset.id));if(app.snapshot().roleTab==='live'&&!$('#cc-live-translation'))$('#role-section')?.insertAdjacentHTML('afterbegin',translationLink('live:'+role.id,'draft','直播间多语言').replace('class="button','id="cc-live-translation" class="button'));}
      enhanceAV();KaliaRightDrawers.refresh();
    }finally{rendering=false;}
  }
  function updateGeneratedNames(){const s=api.state(),el=$('[data-cc-generated-names]');if(!el||s.id!=='store'||!s.modal)return;const value=WF.refInfo(api.db(),cp(s.modal),'store');el.innerHTML=Object.entries(value.generatedNames||Object.fromEntries(SP.languages().map(l=>[l,value.name]))).map(([l,n])=>'<div>'+e(l)+' · '+e(n)+'</div>').join('');}
  document.addEventListener('click',event=>{
    const native=event.target.closest('[data-ws-action]'),s=api?.state();
    if(native&&s){if(s.id==='payments'&&s.modal?.name==='Mock'&&native.dataset.wsAction==='save-row'){event.preventDefault();event.stopImmediatePropagation();saveMock();return;}if(s.id==='providers'&&s.tab==='specs'&&native.dataset.wsAction==='remove'){event.preventDefault();event.stopImmediatePropagation();removeDefinition(native.dataset.id);return;}}
    const node=event.target.closest('[data-cc-action]');if(!node){const menu=$('.cc-account-menu');if(menu&&!event.target.closest('.cc-account')){menu.hidden=true;$('[data-cc-action=account-menu]')?.setAttribute('aria-expanded','false');}return;}
    event.preventDefault();event.stopImmediatePropagation();const action=node.dataset.ccAction;
    if(action==='account-menu'){const menu=$('.cc-account-menu');menu.hidden=!menu.hidden;node.setAttribute('aria-expanded',!menu.hidden);return;}
    if(action==='account-profile'||action==='account-security'){$('.cc-account-menu').hidden=true;openAccount(action==='account-profile'?'profile':'security');}
    if(action==='account-tab'){const run=()=>openAccount(node.dataset.tab);if(task&&!eq(task,taskOriginal))api.host.showConfirm('放弃当前修改并切换？','当前表单尚未保存。',run,'切换');else run();}
    if(action==='security-mode'){task.mode=node.dataset.mode;task.step=1;task.current='';task.password='';task.confirm='';task.oldCode='';task.newCode='';renderAccount();}
    if(action==='account-save')saveAccount();if(action==='close')close();
    if(action==='provider-sync')openSync(node.dataset.id);if(action==='sync-refresh')renderSync();if(action==='sync-register')registerModel(Number(node.dataset.index));if(action==='provider-credential')openCredential(node.dataset.id);if(action==='credential-save')saveCredential();
    if(action==='role-batch')openRoleBatch();if(action==='roles-all'){const ids=app.characters().filter(r=>!task.search||(r.name+' '+r.id).toLowerCase().includes(task.search.toLowerCase())).map(r=>r.id);task.selected=[...new Set([...task.selected,...ids])].slice(0,50);renderRoleBatch();}if(action==='roles-clear'){task.selected=[];renderRoleBatch();}if(action==='roles-apply')applyRoleBatch();
    if(action==='role-clear-list'&&can('discovery'))api.host.showConfirm('清空当前展示名单？','只清空本频道名单，角色资料保留。',()=>{const next=cp(api.db());next.rows[api.key()]=[];next.configs[api.key()]={...api.state().config,source:'使用手动名单'};if(commit(next,'清空展示名单',api.state().view.label,api.rowsFor(),[])){api.reloadConfig();api.renderPage();}},'清空名单');
    if(action==='price-remove')removePrice(node.dataset.spec);
    if(action==='spend-new')openSpend();if(action==='spend-edit')openSpend(node.dataset.id);if(action==='spend-save')saveSpend();
    if(action==='av-preview'){const record=app.role.mediaTarget(node.dataset.scope),file=mediaFiles.get(record?.[node.dataset.key]);if(!file)return api.host.toast('请在本次浏览中选择文件后预览；历史引用需重新选择本地文件。');const tag=file.type==='音频'?'audio':'video';dialog('本地素材预览',`<${tag} class="cc-av-player" controls src="${e(file.url)}"></${tag}>`);}
  },true);
  for(const type of ['input','change'])document.addEventListener(type,event=>{
    const el=event.target,key=el.dataset.ccInput;
    if(key&&task){event.stopImmediatePropagation();task[key]=el.type==='checkbox'?el.checked:el.value;return;}
    if(type==='change'&&el.dataset.ccRole&&task?.kind==='role-batch'){event.stopImmediatePropagation();if(el.checked&&task.selected.length>=50){el.checked=false;error('最多选择 50 位角色。');return;}task.selected=el.checked?[...task.selected,el.dataset.ccRole]:task.selected.filter(id=>id!==el.dataset.ccRole);renderRoleBatch();return;}
    if(type==='change'&&el.hasAttribute('data-cc-avatar')&&task?.kind==='account-profile'){const current=task,file=el.files?.[0];if(file){task.avatarBusy=true;KaliaMediaUploads.encode(file).then(result=>{if(task!==current)return;task.avatarBusy=false;task.avatar=result.url;renderAccount();}).catch(err=>{if(task!==current)return;task.avatarBusy=false;error(err.message);});}}
    if(type==='change'&&el.hasAttribute('data-cc-av')){event.stopImmediatePropagation();uploadAV(el);return;}
    if(type==='change'&&el.dataset.wsField==='mockAudience')queueMicrotask(()=>api.renderModal());
    if(type==='change'&&el.dataset.rdField==='iconMode'){queueMicrotask(()=>app.role.refreshPending());}
    if(el.dataset.wsScope==='modal'&&api?.state().id==='store')queueMicrotask(updateGeneratedNames);
    if(type==='change')queueMicrotask(decorate);
  },true);
  document.addEventListener('submit',ev=>{if(ev.target.id==='cc-role-search'){ev.preventDefault();ev.stopImmediatePropagation();renderRoleBatch();}},true);
  window.addEventListener('kalia-tool-render',decorate);
  const giftIcon=row=>row.iconMode==='emoji'?'<span class="cc-gift-icon" aria-label="礼物图标">'+e(row.iconEmoji||'🎁')+'</span>':row.iconMode==='builtin'?'<span class="cc-gift-icon" title="'+e(row.iconArtId?'art:'+row.iconArtId:row.iconBuiltin||'gift')+'" aria-label="内置礼物图标">'+(row.iconArtId?'◈':{flower:'🌸',heart:'❤️',star:'⭐',coffee:'☕',gift:'🎁'}[row.iconBuiltin]||'🎁')+'</span>':'<img src="'+e(KaliaMediaUploads.resolve(row.icon))+'" class="ws-thumb" alt="礼物图标">';
  return {decorate,dailyColumns,dailyValue,reportSupplement,translationSource,translationEntity,mediaChoices,isMedia,spendTable,openSpend,acquisitionSources,giftIcon};
})();
