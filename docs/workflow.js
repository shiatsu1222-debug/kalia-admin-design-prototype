// Configuration ownership, references and previews for the local prototype.
window.KaliaWorkflow = (() => {
  'use strict';
  const D=KaliaWorkspaceData,C=KaliaConfiguration,copy=v=>JSON.parse(JSON.stringify(v));
  const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ratios=['9:16','1:1','16:9'];
  const bindings={photo:'自定义照片',video:'自定义视频',eraser:'AI 擦除',portrait:'肖像',persona:'人设'};
  const rows=(db,id,tab)=>db.rows[id+':'+tab+':0']||D.pages[id]?.tabs.find(t=>t.id===tab)?.rows||[];
  const defaults=view=>Object.fromEntries((view.sections||[]).flatMap(s=>s.fields).map(f=>[f.key,copy(f.value)]));
  function binding(db,tool){const row=rows(db,'functions','bindings').find(r=>r.name.includes(bindings[tool]||tool));if(row&&Object.hasOwn(row,'liveBinding'))return row.liveBinding?{...row,...row.liveBinding}:null;return row}
  function resolvedTool(config,tool,db){
    const result=copy(config);
    for(const prefix of tool==='wizard'?['portrait','persona']:['']){
      if(config[prefix?prefix+'BindingMode':'bindingMode']!=='inherit')continue;
      const ref=binding(db,prefix||tool);if(!ref)continue;
      if(prefix){result[prefix+'Model']=ref.model;result[prefix+'Spec']=ref.spec;}
      else{result.model=ref.model;result.spec=ref.spec;result.method=ref.purpose;}
    }
    return result;
  }
  function configureSchema(){
    D.pages.pricing.tabs[0].filters=[D.sel('capability','模型能力',['全部能力','文本','图片生成','图片编辑','换脸','视频生成']),D.sel('status','销售状态',['全部状态','在售','暂停','未发布'])];
    D.pages.mail.tabs.find(t=>t.id==='test').sections[0].fields.push(D.sel('language','预览语言',D.pages.mail.tabs.find(t=>t.id==='templates').subtabs));
    for(const tab of D.pages.store.tabs)for(const field of tab.fields||[])if(field.key==='rights')field.label='商品展示文案（选填）';
    for(const tab of D.pages['tool-settings'].tabs){
      if(tab.id==='home'||tab.id==='mix')continue;
      const section=tab.sections.find(s=>s.panel==='generation');if(!section)continue;
      for(const prefix of tab.id==='wizard'?['portrait','persona']:[''])section.fields.unshift(D.sel(prefix?prefix+'BindingMode':'bindingMode',prefix?(prefix==='portrait'?'肖像':'人设')+'绑定来源':'模型绑定来源',[['own','工具独立配置'],['inherit','沿用功能模型设置']],'own'));
    }
  }
  configureSchema();
  const originalOptions=C.optionsWithCurrent;C.optionsWithCurrent=(values,current)=>values.some(v=>(Array.isArray(v)?v[0]:v)===current)?values:originalOptions(values,current);
  function serviceError(name,db){const selected=C.models(db).find(m=>m.name===name);const provider=rows(db,'providers','providers').find(p=>p.name===selected?.provider);return provider?.status==='已停用'?'模型所属服务商已停用，请核对服务商与模型配置。':'';}
  const originalBindingError=C.bindingError,originalCompatible=C.compatibleModels;
  C.bindingError=(row,db)=>originalBindingError(row,db)||serviceError(row.model,db);
  C.compatibleModels=(purpose,db)=>originalCompatible(purpose,db).filter(name=>!serviceError(name,db));
  C.references=(row,id,db)=>{
    const provider=id==='providers'&&row.endpoint,model=id==='providers'&&!row.model&&!provider;
    const spec=id==='pricing'?C.allSpecs(db).find(s=>s.specId===row.specId):id==='providers'&&row.model?row:null;
    const names=provider?C.models(db).filter(m=>m.provider===row.name).map(m=>m.name):[model?row.name:spec?.model||row.model];
    const matches=value=>['','portrait','persona'].some(prefix=>{
      const modelKey=prefix?prefix+'Model':'model',specKey=prefix?prefix+'Spec':'spec';
      return names.includes(value[modelKey])&&(!spec||value[specKey]===spec.name||[5,10,15].some(n=>value['spec'+n]===spec.name));
    })||spec&&['singleSpec','coupleSpec'].some(k=>value[k]===spec.name);
    const result=provider?names.map(name=>'模型：'+name):[];
    for(const value of rows(db,'functions','bindings'))if(matches(value))result.push('业务绑定：'+value.name);
    for(const tab of D.pages['tool-settings'].tabs.filter(t=>t.id!=='home')){const raw={...defaults(tab),...db.configs['tool-settings:'+tab.id+':0']};if(matches(raw)||matches(resolvedTool(raw,tab.id,db)))result.push('工具：'+tab.label);}
    for(const tab of D.pages.templates.tabs)for(const value of rows(db,'templates',tab.id))if(matches(value))result.push('模板：'+value.name);
    if(model||provider)for(const value of C.allSpecs(db))if(names.includes(value.model))result.push('规格：'+value.name);
    return [...new Set(result)];
  };
  const originalFields=C.fieldsFor,originalRowError=C.rowError,originalToolError=C.toolError;
  C.fieldsFor=(view,row,id,db)=>{
    let fields=originalFields(view,row,id,db);
    if(id==='providers'&&view.id==='specs'){
      const capability=C.model(row.model,db)?.capability;
      if(capability==='文本')fields=fields.filter(f=>!['duration','resolution','ratio'].includes(f.key));
      else if(['图片生成','图片编辑'].includes(capability))fields=fields.filter(f=>f.key!=='duration');
    }
    if(id==='templates')fields=fields.filter(f=>!['cover','preview','source'].includes(f.key)&&!/^source(5|10|15)$/.test(f.key));
    return fields;
  };
  C.rowError=(row,id,db)=>{const error=originalRowError(row,id,db);if(error)return error;if(id==='templates'&&row.source&&row.mediaKinds?.source&&row.mediaKinds.source!==row.type)return '原素材类型与模板不匹配，请重新选择或移除原素材。';if(['templates','functions'].includes(id)&&serviceError(row.model,db))return serviceError(row.model,db);return id==='roles'&&Object.entries(row.actionPermissions||{}).some(([page,actions])=>(row.permissions||[]).includes(page)&&actions.some(a=>!actionsFor(page).includes(a)))?'权限操作与页面不匹配。':'';};
  C.toolError=(config,tool,db)=>{
    let error='';if(tool==='mix'){if(config.segmentSeconds!==5||config.minSegments!==2||config.maxSegments!==5)error='混剪沿用每段 5 秒、每次 2 至 5 段的原有规则。';else if(['singleSpec','coupleSpec'].some(key=>!C.allSpecs(db).some(s=>s.name===config[key]&&s.status!=='已停用'&&['换脸','视频生成'].includes(C.model(s.model,db)?.capability))))error='请选择可用的逐段换角规格。';}else error=originalToolError(resolvedTool(config,tool,db),tool,db);if(error)return error;
    const resolved=resolvedTool(config,tool,db);for(const key of ['model','portraitModel','personaModel'])if(resolved[key]&&serviceError(resolved[key],db))return serviceError(resolved[key],db);
    if(config.ratios&&String(config.ratios).split(',').some(v=>!ratios.includes(v.trim())))return '请选择支持的输出画幅。';
    if(config.templateSelectionMode==='directory'&&(!(config.templateIds||[]).length||config.templateIds.some(id=>!rows(db,'templates','mix').some(r=>r.id===id&&r.status==='已启用'))))return '请选择有效且启用的混剪片段。';
    return '';
  };
  function configField(def,config,tool,db){
    const value={...def};
    if(tool){
      if(def.key==='ratios'){value.type='multi';value.options=ratios;}
      const prefix=def.key.startsWith('portrait')?'portrait':def.key.startsWith('persona')?'persona':'';
      const inherited=config[prefix?prefix+'BindingMode':'bindingMode']==='inherit';
      if(inherited&&['model','spec','method','portraitModel','portraitSpec','personaModel','personaSpec'].includes(def.key))value.readonly=true;
    }
    if(def.key==='templates'&&tool==='mix')value.readonly=true;
    return value;
  }
  function toolSummary(config,tool,db){
    const current=resolvedTool(config,tool,db);
    if(tool==='mix')return '<div class="wf-summary"><b>混剪独立配置</b><span>逐段换角 → 顺序合成</span><span>阶梯价按片段数维护</span></div>';
    const lines=(tool==='wizard'?['portrait','persona']:['']).map(prefix=>{
      const model=current[prefix?prefix+'Model':'model'],spec=current[prefix?prefix+'Spec':'spec'];
      const source=config[prefix?prefix+'BindingMode':'bindingMode']==='inherit'?'沿用功能模型设置':'工具独立配置';
      return '<span><b>'+e(prefix==='portrait'?'肖像：':prefix==='persona'?'人设：':'')+source+'</b> · '+e(model)+' / '+e(spec)+'</span>';
    });
    if(tool==='eraser')lines.push('<span>规格售价：<b>'+e(C.priceFor(current.spec,current.model,db)?.price??'未配置')+' 金币</b></span>');
    if(['photo','wizard'].includes(tool))lines.push('<span>'+(tool==='wizard'?'肖像发布标价':'工具发布标价')+'：<b>'+e(config.price??'未配置')+' 金币</b></span>');
    if(tool==='video')lines.push('<span>售价来源：各时长档位的发布标价</span>');
    return '<div class="wf-summary">'+lines.join('')+'<a data-route="#/workspace?module=functions" href="#/workspace?module=functions">维护业务默认绑定</a><a data-route="#/workspace?module=pricing" href="#/workspace?module=pricing">规格定价</a></div>';
  }
  function mixPicker(config,db){
    const values=rows(db,'templates','mix'),mode=config.templateSelectionMode||'legacy',chosen=config.templateIds||[];
    return '<section class="ws-settings-section"><h3>混剪素材范围</h3><label for="wf-template-mode">名单来源</label><select id="wf-template-mode" data-wf-config="templateSelectionMode"><option value="legacy" '+(mode==='legacy'?'selected':'')+'>保留原名单（待核对）</option><option value="directory" '+(mode==='directory'?'selected':'')+'>从混剪素材目录选择</option></select>'+(mode==='legacy'?'<div class="wf-summary"><span>原名单：'+e(config.templates||'未填写')+'</span><b>名称尚未映射为目录引用</b></div>':'<div class="wf-checkboxes">'+values.map(r=>'<label><input type="checkbox" data-wf-template="'+e(r.id)+'" '+(chosen.includes(r.id)?'checked':'')+' '+(r.status!=='已启用'?'disabled':'')+'>'+e(r.name)+' <span>'+e(r.status)+'</span></label>').join('')+'</div>')+'<a href="#/workspace?module=templates&tab=mix" data-route="#/workspace?module=templates&tab=mix">管理混剪片段目录</a></section>';
  }
  function refInfo(db,row,id){
    const result=copy(row),model=C.models(db).find(m=>m.name===row.model),spec=C.selectedSpec(row.spec,row.model,db);
    if(model)result.modelRef=model.id;if(spec)result.specRef=spec.id;for(const prefix of ['portrait','persona']){const m=C.models(db).find(m=>m.name===row[prefix+'Model']),s=C.selectedSpec(row[prefix+'Spec'],row[prefix+'Model'],db);if(m)result[prefix+'ModelRef']=m.id;if(s)result[prefix+'SpecRef']=s.id;}for(const n of [5,10,15]){const item=C.selectedSpec(row['spec'+n],row.model,db);if(item)result['specRef'+n]=item.id;}
    if(id==='providers')result.referenceId=row.id;
    return result;
  }
  function propagateReferences(next,before,after,id,tab){
    if(id!=='providers'||!['providers','models','specs'].includes(tab))return;
    const renamed=before.name!==after.name;if(!renamed)return;
    if(tab==='providers'){next.rows['providers:models:0']=copy(rows(next,'providers','models')).map(m=>m.provider===before.name?{...m,provider:after.name}:m);return;}
    for(const [page,view] of [['functions','bindings'],['pricing','specs'],['providers','specs'],...D.pages.templates.tabs.map(t=>['templates',t.id])]){
      const key=page+':'+view+':0';if(!next.rows[key])next.rows[key]=copy(rows(next,page,view));
    }
    for(const view of D.pages['tool-settings'].tabs){const key='tool-settings:'+view.id+':0';next.configs[key]={...defaults(view),...next.configs[key]};}
    for(const record of [...Object.values(next.rows).flat(),...Object.values(next.configs)]){
      if(tab==='models')for(const key of ['model','portraitModel','personaModel'])if(record[key]===before.name)record[key]=after.name;
      if(tab==='specs'){
        for(const key of ['spec','spec5','spec10','spec15','portraitSpec','personaSpec','singleSpec','coupleSpec']){
          const modelKey=key.startsWith('portrait')?'portraitModel':key.startsWith('persona')?'personaModel':'model';
          if(record[key]===before.name&&(!record[modelKey]||record[modelKey]===before.model))record[key]=after.name;
        }
        if(record.specId===(before.specId||before.id)&&record.name===before.name)record.name=after.name;
      }
    }
  }
  function productSummary(row,tab){
    if(tab==='coins')return Number(row.coins||0)+' 金币 · 会员额外 '+Number(row.bonus||0)+' 金币'+(row.firstBonus?' · 首购额外 '+Number(row.firstBonus)+' 金币':'');
    if(tab==='members')return Number(row.days||0)+' 天会员 · '+Number(row.coins||0)+' 金币'+(row.firstBonus?' · 首购额外 '+Number(row.firstBonus)+' 金币':'');
    if(tab==='firstbuy')return '首购 · '+Number(row.coins||0)+' 金币'+(row.firstBonus?' · 首购额外 '+Number(row.firstBonus)+' 金币':'')+(row.days?' · '+Number(row.days)+' 天周期':'');
    return Number(row.days||0)+' 天通行证 · '+(row.series||'未关联剧集');
  }
  function productPanel(row,tab){return '<section class="wf-summary full" id="wf-product-summary"><b>实际到账 / 有效期：'+e(productSummary(row,tab))+'</b>'+((row.giftContent||[]).length?'<span>随单永久内容：'+e(row.giftContent.map(x=>x.name||x.contentId).join('、'))+'</span>':'')+(['members','firstbuy'].includes(tab)?'<span>一次性首购：'+(row.onceFirst?'是':'否')+' · 金币包会员加赠：'+(row.memberCoinBonus?'包含':'不包含')+' · 套餐变更：'+(row.changePolicy==='immediate'?'即时生效':row.changePolicy==='next-cycle'?'下周期生效':'待配置')+'</span>':'')+(row.rights?'<span>商品展示文案：'+e(row.rights)+'</span><span class="wf-pending">保存时请核对展示文案与实际权益</span>':'')+'</section>';}
  function mediaSelect(row,key){
    const image=key==='cover'||row.type==='图片';
    const options=image?[['assets/city.svg','示例图片 01'],['assets/coast.svg','示例图片 02'],['assets/celia.svg','示例头像']]:[['城市原片（示例）','示例视频 01'],['海边素材（示例）','示例视频 02']];
    options.unshift(['','未选择']);if(row[key]&&!options.some(([v])=>v===row[key]))options.push([row[key],row.mediaFiles?.[key]?.name||'保留原引用（待核对类型）']);
    return '<select id="ws-modal-'+key+'" data-ws-field="'+key+'" data-ws-scope="modal" aria-label="'+e(key==='cover'?'封面素材':key==='preview'?'公开预览素材':key==='source'?'换脸原素材':key.slice(6)+' 秒原视频')+'">'+options.map(([v,label])=>'<option value="'+e(v)+'" '+(v===row[key]?'selected':'')+'>'+e(label)+'</option>').join('')+'</select>';
  }
  function actionsFor(id){
    const result=['view'];
    if(['characters','series','discovery','tools','assets','store','payments','functions','pricing','providers','translation','rules','admins','roles','mail'].includes(id))result.push('edit');
    if(['characters','series','discovery','tools','store','pricing'].includes(id))result.push('publish');
    if(['characters','series','tools','assets','store','admins','roles'].includes(id))result.push('delete');
    if(['users','support'].includes(id))result.push('adjust');if(id==='jobs')result.push('edit','review');if(id==='translation')result.push('retry');if(id==='functions')result.push('publish');
    if(!['support','rules','mail'].includes(id))result.push('export');
    return result;
  }
  const actionNames={view:'查看',edit:'编辑',publish:'发布 / 生效',delete:'删除',adjust:'调账 / 权益调整',export:'导出',review:'任务复核',retry:'翻译重试'};
  function permissions(row){
    return '<section class="wf-action-permissions full"><div class="detail-section-head"><h3>操作权限</h3><button type="button" class="button small" data-wf-action="permission-preview">权限效果预览</button></div><div class="table-scroll"><table class="data-table"><thead><tr><th>页面</th>'+Object.values(actionNames).map(label=>'<th>'+label+'</th>').join('')+'</tr></thead><tbody>'+KaliaNavigation.items.filter(item=>(row.permissions||[]).includes(item.id)).map(item=>'<tr><td>'+e(item.label)+'</td>'+Object.keys(actionNames).map(action=>'<td>'+(actionsFor(item.id).includes(action)?'<input type="checkbox" data-wf-permission="'+item.id+'" data-operation="'+action+'" aria-label="'+e(item.label+' '+actionNames[action])+'" '+((row.actionPermissions?.[item.id]||['view']).includes(action)?'checked':'')+'>':'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><span class="wf-pending">旧角色仅确认页面访问，其他操作权限需显式配置</span></section>';
  }
  function permissionPreview(row){
    const selected=new Set(row.permissions||[]);
    return '<div class="wf-permission-preview">'+KaliaNavigation.items.map(item=>'<div><b>'+e(item.label)+'</b><span class="badge '+(selected.has(item.id)?'green':'amber')+'">'+(selected.has(item.id)?'允许访问':'无页面权限')+'</span><span>'+e(selected.has(item.id)?(row.actionPermissions?.[item.id]||['view']).map(a=>actionNames[a]).join('、'):'不可查看或操作')+'</span></div>').join('')+'</div>';
  }
  function permissionChanges(before,after){const keys=[...new Set([...Object.keys(before.actionPermissions||{}),...Object.keys(after.actionPermissions||{})])];return keys.filter(k=>JSON.stringify(before.actionPermissions?.[k]||['view'])!==JSON.stringify(after.actionPermissions?.[k]||['view'])).map(k=>({label:(KaliaNavigation.items.find(i=>i.id===k)?.label||k)+' · 操作权限',old:(before.actionPermissions?.[k]||['view']).map(a=>actionNames[a]).join('、')||'无',new:(after.actionPermissions?.[k]||['view']).map(a=>actionNames[a]).join('、')||'无'}));}
  function auditDiff(row){
    function parse(value){try{return typeof value==='string'?JSON.parse(value):value}catch{return value}}
    function flatten(value,prefix='',out={}){if(value&&typeof value==='object'&&!Array.isArray(value)){for(const [key,v]of Object.entries(value))flatten(v,prefix?prefix+'.'+key:key,out);}else out[prefix||'记录']=typeof value==='object'?JSON.stringify(value):String(value??'未设置');return out;}
    const before=flatten(parse(row.before)),after=flatten(parse(row.after)),keys=[...new Set([...Object.keys(before),...Object.keys(after)])].filter(k=>before[k]!==after[k]);
    return '<h3>字段变更 · '+keys.length+' 项</h3><div class="table-scroll"><table class="data-table wf-diff-table"><thead><tr><th>字段</th><th>修改前</th><th>修改后</th></tr></thead><tbody>'+keys.map(k=>'<tr><td>'+e(k)+'</td><td>'+e(before[k]??'未设置')+'</td><td>'+e(after[k]??'未设置')+'</td></tr>').join('')+'</tbody></table></div><details class="technical"><summary>完整变更 JSON</summary><h4>修改前</h4><pre>'+e(row.before)+'</pre><h4>修改后</h4><pre>'+e(row.after)+'</pre></details>';
  }
  function userRoute(db,row){const user=entityUser(db,row);return '#/workspace?module=users'+(user?'&detail='+encodeURIComponent(user.id):'&query='+encodeURIComponent(row.uid||row.user||row.name||''));}
  function userContext(db,row){const user=entityUser(db,row);const href=userRoute(db,row);return '<div class="wf-context-links"><a class="button small" data-route="'+e(href)+'" href="'+e(href)+'">查看用户详情</a></div>'+(user?userLinks(db,user):'');}
  function entityUser(db,row){const users=rows(db,'users','directory');return users.find(u=>u.uid===row.uid||u.uid===row.userId||u.name===row.user||u.name===row.name)}
  function related(db,row){
    const user=entityUser(db,row),query=row.job||row.object||String(row.name||'').split(' · ')[0];
    const href='#/workspace?module=users'+(user?'&detail='+encodeURIComponent(user.id):'&query='+encodeURIComponent(row.uid||row.user||''));
    const log='#/workspace?module=ai-logs&query='+encodeURIComponent(query);
    return '<div class="actions"><a class="button small" data-route="'+e(href)+'" href="'+e(href)+'">查看用户</a><a class="button small" data-route="'+e(log)+'" href="'+e(log)+'">查看关联生成日志</a></div>';
  }
  function userLinks(db,user){
    const key=encodeURIComponent(user.uid||user.name),routes=[['orders','查看订单'],['jobs','查看任务'],['behaviors','查看作品与行为'],['support','查看客服会话']];
    return '<div class="wf-context-links">'+routes.map(([id,label])=>{const target=rows(db,id,id==='jobs'?'recent':id==='support'?'conversations':'directory').some(r=>r.uid===user.uid)?user.uid:user.name;const href=(id==='orders'?'#/orders?query=':'#/workspace?module='+id+'&query=')+encodeURIComponent(target);return '<a class="button small" data-route="'+e(href)+'" href="'+e(href)+'">'+label+'</a>';}).join('')+'</div>';
  }
  function metricRoute(label,scope){
    const id=/投放|CPA/.test(label)?'acquisition':/支付|付款|订单/.test(label)?'transactions':/AI|任务/.test(label)?'generation-cost':'activity';
    const query=new URLSearchParams({module:id});for(const key of ['start','end','timezone','account'])if(scope?.[key])query.set(key,scope[key]);
    return '#/workspace?'+query;
  }
  function mailPreview(db,config){
    const tabs=D.pages.mail.tabs,language=config.language||tabs.find(t=>t.id==='templates').subtabs[0],index=tabs.find(t=>t.id==='templates').subtabs.indexOf(language),template={...defaults(tabs.find(t=>t.id==='templates')),...db.configs['mail:templates:'+Math.max(0,index)]},smtp={...defaults(tabs[0]),...db.configs['mail:smtp:0']};
    const replace=text=>String(text||'').replace(/{{code}}/g,'123456').replace(/{{minutes}}/g,'10');
    return '<div class="wf-summary"><span>预览语言：'+e(language)+'</span><span>发件人：'+e(smtp.displayName)+' &lt;'+e(smtp.from)+'&gt;</span><span>收件人：'+e(config.recipient)+'</span><b>本地预览 · 未发送</b></div><article class="wf-mail">'+(smtp.logo?'<img class="mu-mail-logo" src="'+e(KaliaMediaUploads.resolve(smtp.logo))+'" alt="品牌 Logo">':'')+'<h3>'+e(replace(template.subject))+'</h3><p>'+e(replace(template.body))+'</p><footer>'+e(replace(template.footer))+'</footer></article>';
  }
  function paymentPreview(config){
    const devices=['iPhone / iPad','安卓','Windows','Mac','其他设备'],apps=['PhonePe','Paytm','Google Pay','BHIM','Other UPI'];
    return '<section class="wf-payment-preview"><h3>设备显示结果</h3><div class="table-scroll"><table class="data-table"><thead><tr><th>设备</th><th>UPI</th><th>可见应用</th></tr></thead><tbody>'+devices.map((name,i)=>{const enabled=config.upi&&config['device'+i];return '<tr><td>'+name+'</td><td>'+(enabled?'显示':'不显示')+'</td><td>'+e(enabled?apps.filter((_,j)=>config['app'+j]&&(i!==0||config['iosapp'+j])).join('、')||'无可见应用':'—')+'</td></tr>';}).join('')+'</tbody></table></div></section>';
  }
  function mailError(config){if(!config.body)return '';const variables=[...String(config.body+' '+config.subject+' '+config.footer).matchAll(/{{([^}]+)}}/g)].map(m=>m[1]);return variables.some(v=>!['code','minutes'].includes(v))?'邮件仅支持 {{code}}、{{minutes}} 变量。':'';}
  return {rows,defaults,binding,resolvedTool,configField,toolSummary,mixPicker,refInfo,propagateReferences,productSummary,productPanel,mediaSelect,actionsFor,permissions,permissionPreview,permissionChanges,auditDiff,related,userLinks,userRoute,userContext,metricRoute,mailPreview,paymentPreview,mailError,serviceError};
})();
