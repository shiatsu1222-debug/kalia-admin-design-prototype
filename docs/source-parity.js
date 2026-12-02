// Source-admin parity flows. All records, retries and reviews are local prototype data.
window.KaliaSourceParity=(()=>{
  'use strict';
  const D=KaliaWorkspaceData,C=KaliaConfiguration,WF=KaliaWorkflow,R=KaliaRestoration,Centers=KaliaCenters;
  const cp=x=>x==null?x:JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),$=(s,r=document)=>r?.querySelector(s);
  const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(text,action,extra='',primary=false)=>`<button type="button" class="button ${primary?'primary ':''}small" data-sp-action="${action}" ${extra}>${text}</button>`;
  const langs=['English','Español','Français','Português','हिन्दी','简体中文'],legacyLangs=['日本語','한국어'];
  const statuses=['待翻译','已排队','翻译中','已完成','失败','人工锁定'];
  const now=()=>new Date().toISOString(),stamp=()=>new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'});
  const hash=x=>{let h=2166136261;for(const c of String(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(16);};
  const allowed=(feature,action='view')=>Centers.canFeature(feature,action);
  let api,app,task=null,taskOriginal=null,decorating=false;
  const initialize=R.init;R.init=ctx=>{api=ctx;initialize(ctx);};
  const initializeApp=Centers.initApp;Centers.initApp=ctx=>{app=ctx;initializeApp(ctx);};
  const previousDirty=R.dirty;R.dirty=()=>previousDirty()||!!(task&&!eq(task,taskOriginal));
  const previousDiscard=R.discard;R.discard=()=>{previousDiscard();task=null;taskOriginal=null;$('#sp-dialog')?.close();};
  const actionsFor=WF.actionsFor;WF.actionsFor=id=>[...new Set([...actionsFor(id),...(id==='jobs'?['edit','review']:id==='functions'?['publish']:id==='translation'?['retry']:[])])];

  // Jobs: the controls remain a secondary page of the same workspace.
  const jobs=D.pages.jobs.tabs[0];jobs.filters.find(f=>f.key==='status').options=['全部状态','排队','提交中','接单待确认','上游已接单','处理中','成功','失败','取消','待复核'];
  jobs.rows.push({id:'parity-job-review',name:'DEMO-JOB-REVIEW · 接单核对',user:'Maya',model:'Demo Video',spec:'视频 5 秒',status:'接单待确认',reserved:.4,actual:'未知',wallet:'预留 100 金币',failure:'上游接单状态待核对',reviewable:true},
    {id:'parity-job-terminal',name:'DEMO-JOB-TERMINAL · 终态核对',user:'Evan',model:'Demo Video',spec:'视频 10 秒',status:'待复核',reserved:.75,actual:'未知',wallet:'待原任务结算',failure:'任务终态待核对',reviewable:true});
  const users=D.pages.users.tabs[0].rows;
  D.pages.jobs.tabs.push(D.view('controls','联调账号',[['userId','账号 ID'],['name','测试账号'],['expiresText','到期时间（北京时间）'],['status','状态']],[],[
    D.sel('userId','测试账号',users.map(u=>[u.uid,u.name+' · '+u.uid]),users[0]?.uid||''),D.num('ttlMinutes','有效期（分钟）',60,{min:1,max:10080,required:true}),D.toggle('enabled','允许联调',true)
  ],{canAdd:true,noRemove:true,addLabel:'新增联调账号',rowAction:'编辑',detail:'test-account'}));
  const oldError=C.rowError;C.rowError=(row,id,db)=>{
    const error=oldError(row,id,db);if(error)return error;
    if(id==='jobs'&&api?.state().tab==='controls'){
      if(!users.some(u=>u.uid===row.userId))return '请选择有效的测试账号。';
      if(!Number.isInteger(row.ttlMinutes)||row.ttlMinutes<1||row.ttlMinutes>10080)return '有效期须为 1 至 10080 的整数分钟。';
      if(WF.rows(db,'jobs','controls').some(r=>r.id!==row.id&&r.userId===row.userId))return '该用户已在联调名单，请编辑已有记录。';
    }return '';
  };
  const refInfo=WF.refInfo;WF.refInfo=(db,row,id)=>{
    const after=refInfo(db,row,id);if(id==='jobs'&&api?.state().tab==='controls'){
      after.name=users.find(u=>u.uid===after.userId)?.name||'测试账号';after.expires=new Date(Date.now()+after.ttlMinutes*60000).toISOString();after.status=after.enabled?'已启用':'已停用';
    }return after;
  };
  function jobRows(rows){const merged=cp(rows);for(const row of jobs.rows.filter(r=>r.reviewable))if(!merged.some(r=>r.id===row.id))merged.push(cp(row));const active=WF.rows(api.db(),'jobs','controls').filter(r=>r.enabled&&Date.parse(r.expires)>Date.now());return merged.map(row=>({...row,testAccount:active.some(r=>r.userId===row.uid||users.find(u=>u.uid===r.userId)?.name===row.user)}));}
  function reviewable(row){return !!row?.reviewable&&!row.reviewRecorded&&['接单待确认','待复核'].includes(row.status);}
  function openReview(id){if(!allowed('jobs','review'))return;const row=api.rowsFor().find(r=>r.id===id);if(!reviewable(row))return;
    task={kind:'review',id,decision:'accepted',upstreamId:'',note:'',evidence:''};taskOriginal=cp(task);reviewForm();
  }
  function reviewForm(){const decisions=[['accepted','确认原上游已接单'],['not_accepted','确认上游未接单'],['failed','确认终态失败'],['cancelled','确认终态取消']];
    dialog('复核 AI 任务',`<form id="sp-review-form"><div class="form-grid">${control('任务 ID',`<input readonly value="${e(task.id)}">`)}${control('复核结论',select('decision',decisions,task.decision))}${task.decision==='accepted'?control('原上游任务 ID *',`<input data-sp-input="upstreamId" required maxlength="120" value="${e(task.upstreamId)}">`):''}${control('复核说明（选填）',`<textarea data-sp-input="note" rows="3" maxlength="1000">${e(task.note)}</textarea>`)}${control('证据 SHA-256（选填）',`<input data-sp-input="evidence" maxlength="64" value="${e(task.evidence)}">`)}</div><p id="sp-error" class="ws-error" role="alert"></p><div class="sp-actions">${button('取消','close')}<button class="button primary" type="submit">核对复核结论</button></div></form>`);
  }
  async function evidenceDigest(value){const bytes=new TextEncoder().encode(value);const digest=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');}
  async function submitReview(){const current=cp(task);if(!current||!allowed('jobs','review'))return;
    if(current.decision==='accepted'&&!current.upstreamId.trim())return error('请填写原上游任务 ID。');
    if(current.evidence&&!/^[a-fA-F0-9]{64}$/.test(current.evidence))return error('证据 SHA-256 须为 64 位十六进制；也可留空。');
    if(!current.evidence)current.evidence=await evidenceDigest([current.id,current.decision,current.upstreamId,current.note].join('|'));
    if(!task||task.id!==current.id)return;
    const decision={accepted:'确认原上游已接单',not_accepted:'确认上游未接单',failed:'确认终态失败',cancelled:'确认终态取消'}[current.decision];
    api.host.showConfirm('记录本次复核？',decision+'。仅记录本地复核示例；钱包结果由原任务流程核对。',()=>{
      if(!allowed('jobs','review'))return;const next=cp(api.db()),rows=api.rowsFor(),row=rows.find(r=>r.id===current.id);if(!reviewable(row))return error('任务状态已变化，请重新读取。');
      const before=cp(row);row.review={...current,decisionLabel:decision,time:now()};row.reviewRecorded=true;row.reviewConclusion=decision;
      next.rows['jobs:recent:0']=rows;api.audit(next,'复核 AI 任务',row.name,JSON.stringify(before),JSON.stringify(row),current.note||decision);
      if(api.commit(next)){close(true);api.state().modal=null;api.state().modalOriginal=null;$('#ws-dialog')?.close();api.renderPage();api.host.toast('复核已记录；预留与实记金额未被人工改写。');}
    },'记录复核');
  }

  // A binding draft and its active route are separate snapshots.
  const bindingKeys=['purpose','model','spec','prompt','negative','modelRef','specRef'];
  const bindingValue=row=>Object.fromEntries(bindingKeys.map(k=>[k,row[k]??'']));
  function bindingLive(row){return row.liveBinding||((row.status==='已上线'||row.status==='已生效')?bindingValue(row):null);}
  function saveBinding(id,fromModal=false){if(!allowed('functions','edit'))return;const s=api.state(),before=api.rowsFor().find(r=>r.id===id);if(!before)return;
    const row=WF.refInfo(api.db(),fromModal?cp(s.modal):{...cp(before),...cp(s.inlineRows[id]||{})},'functions'),publish=s.parityPublish!==false&&allowed('functions','publish'),err=C.bindingError(row,api.db())||C.rowError(row,'functions',api.db());
    if(err){if(fromModal)$('#ws-row-error').textContent=err;else api.host.toast(err);return;}
    const live=bindingLive(before);row.liveBinding=cp(live);row.status=publish?'已上线':'草稿';if(publish)row.liveBinding={...bindingValue(row),publishedAt:now()};
    api.host.showConfirm(publish?'保存并上线此业务？':'保存业务配置草稿？',row.name+' · '+row.model+' / '+row.spec+(publish?'；更新当前线上路线。':'；当前线上路线保持原配置。'),()=>{
      if(!allowed('functions','edit')||(publish&&!allowed('functions','publish')))return;
      const next=cp(api.db()),rows=api.rowsFor(),index=rows.findIndex(r=>r.id===id);if(index<0)return;rows[index]=cp(row);delete rows[index].new;next.rows['functions:bindings:0']=rows;
      api.audit(next,publish?'保存并上线 AI 业务':'保存 AI 业务草稿',row.name,JSON.stringify(before),JSON.stringify(rows[index]),row.reason||'业务模型与提示词维护');
      if(api.commit(next)){delete s.inlineRows[id];if(fromModal){s.modal=cp(rows[index]);s.modalOriginal=cp(rows[index]);api.closeModal();}api.renderPage();api.host.toast(publish?'业务配置已保存并上线。':'草稿已保存，线上路线未改变。');}
    },publish?'保存并上线':'保存草稿');
  }
  const propagate=WF.propagateReferences;WF.propagateReferences=(next,before,after,id,tab)=>{
    propagate(next,before,after,id,tab);if(id!=='providers'||before.name===after.name)return;
    for(const row of WF.rows(next,'functions','bindings')){const live=row.liveBinding;if(!live)continue;
      if(tab==='models'&&(live.model===before.name||live.modelRef===before.id))live.model=after.name;
      if(tab==='specs'&&(live.specRef===before.id||live.spec===before.name&&live.model===before.model))live.spec=after.name;
    }
  };
  const references=C.references;C.references=(row,id,db)=>{
    const existing=references(row,id,db),spec=id==='pricing'?C.allSpecs(db).find(s=>s.specId===row.specId):id==='providers'&&row.model?row:null;
    for(const binding of WF.rows(db,'functions','bindings')){const live=binding.liveBinding;if(live&&(spec?live.spec===spec.name&&live.model===spec.model:live.model===row.name))existing.push('线上业务路线：'+binding.name);}
    return [...new Set(existing)];
  };

  // Template scope and directory are independent, including in the aggregate list.
  const frontScopes=['全部口径','换脸与情侣模板','场景混剪素材','前台目录可见','前台 Scene Mix 可见','仅场景混剪','聊天专用','已隐藏','仅预览'];
  for(const [directoryIndex,tab] of D.pages.templates.tabs.entries()){for(const [index,row] of tab.rows.entries()){row.updated??='2026-12-0'+(index+1)+' 10:'+String(directoryIndex).padStart(2,'0');row.usageCount??=(directoryIndex+1)*10+(index===0?1:8);}tab.filters.push(D.sel('category','模板分类',['全部分类','旅行与生活','户外与运动','艺术与创作']),D.sel('frontScope','前台口径',frontScopes),D.sel('listOrder','列表排序',['展示顺序','最近修改','展示次数']));tab.filters.find(f=>f.key==='status').options=['全部状态','已启用','已停用','处理中'];}
  function templateUsage(row){return row.usage==='混剪'?'仅场景混剪':row.usage==='情侣'?'换脸':row.usage;}
  function frontMatch(row,value){const usage=templateUsage(row),mix=['换脸和场景混剪','仅场景混剪'].includes(usage),face=usage==='换脸'||usage==='换脸和场景混剪';
    return value==='换脸与情侣模板'?face:value==='场景混剪素材'?mix:value==='前台目录可见'?(face||usage==='仅预览')&&!row.hidden&&row.status==='已启用':value==='前台 Scene Mix 可见'?mix&&!row.hidden&&row.status==='已启用':value==='仅场景混剪'?usage==='仅场景混剪':value==='聊天专用'?!!(row.chatOnly||row.chatApproved||row.type==='图片'&&row.faceMode==='单人'&&row.chatFaceTarget&&row.character&&row.character!=='不限制'):value==='已隐藏'?!!row.hidden:value==='仅预览'?usage==='仅预览':true;
  }
  const matches=KaliaFieldCompletion.matchesFilter;KaliaFieldCompletion.matchesFilter=(row,key,value,state)=>key==='listOrder'||state.id==='jobs'&&key==='account'?true:state.id==='templates'&&key==='frontScope'?frontMatch(row,value):matches(row,key,value,state);
  function sortRows(rows,state){if(state.id==='jobs'&&state.tab==='recent'){const mode=state.filters.account;return rows.filter(row=>mode==='仅联调账号'?row.testAccount:mode==='排除联调账号'?!row.testAccount:true);}if(state.id!=='templates')return rows;const mode=state.filters.listOrder||'展示顺序';return [...rows].sort((a,b)=>mode==='最近修改'?String(b.updated||'').localeCompare(String(a.updated||'')):mode==='展示次数'?Number(b.usageCount||0)-Number(a.usageCount||0):Number(a.sort||0)-Number(b.sort||0));}
  function templateBulkError(task,rows){if(!allowed('tools',task.action==='delete'?'delete':'edit'))return '当前角色没有此操作权限。';if(rows.length!==task.ids.length)return '选择的模板已变化，请重新选择。';
    if(task.action==='usage'&&task.value.includes('混剪')){const invalid=rows.filter(r=>r.type!=='视频'||templateUsage(r)==='仅预览');if(invalid.length)return '混剪用途仅适用于可生成的视频模板，请取消选择：'+invalid.map(r=>r.name).join('、');}return '';
  }

  // The six original locales are restored; previously saved extra locales remain readable.
  const translation=D.pages.translation.tabs[0];translation.fields.find(f=>f.key==='language').options=[...langs,...legacyLangs];
  translation.filters.find(f=>f.key==='translationStatus').options=['全部状态',...statuses];translation.filters.find(f=>f.key==='language').options=['全部语言',...langs,...legacyLangs];
  const domains=[
    ['role','角色中心',['name','description','shortIntro','opening','occupation','personality','appearance'],['名称','简介','短介绍','开场白','职业','个性','外貌'],'#/characters?edit=celia&tab=base'],
    ['series','剧集与单集',['name','description'],['名称','说明'],'#/series?edit=city&tab=base'],
    ['episode','剧集单集',['name'],['单集标题'],'#/series?edit=city&tab=episodes'],
    ['album','角色相册',['name','description'],['名称','说明'],'#/characters?edit=celia&tab=media'],
    ['media','相册媒体',['name'],['名称'],'#/characters?edit=celia&tab=media'],
    ['taxonomy','分类与标签',['name','description'],['名称','说明'],'#/workspace?module=content-tags&tab=role-tags'],
    ['placement','发现与推荐位',['name','description'],['展示文案','说明'],'#/workspace?module=discovery&tab=banners'],
    ['settings','全站规则与商店设置',['name','description'],['展示文案','说明'],'#/workspace?module=rules&tab=binding'],
    ['template','创作模板',['name','description'],['名称','说明'],'#/workspace?module=templates&tab=face'],
    ['animate','动画创作',['name','description'],['名称','说明'],'#/workspace?module=functions&query=动画'],
    ['photo','专业摄影',['name','description','actionName','sceneName','outfitName'],['名称','说明','动作','场景','服饰'],'#/tools?tool=photo&tab=materials'],
    ['video','专业视频',['name','description','actionName','sceneName','outfitName'],['名称','说明','动作','场景','服饰'],'#/tools?tool=video&tab=materials'],
    ['wizard','角色创建向导',['name','description',...['风格','职业','外貌','发型','发色','眼睛','身形','胸围','性格'].map((_,i)=>'option'+i)],['名称','说明',...['风格','职业','外貌','发型','发色','眼睛','身形','胸围','性格'].map(n=>n+'选项')],'#/tools?tool=wizard&tab=materials'],
    ['camera','聊天拍照 / 视频',['name','description'],['名称','说明'],'#/workspace?module=functions&query=相机'],
    ['live','直播间',['name','description','giftName','entryText','idleText','interactionText'],['名称','说明','礼物','入场话术','待机话术','互动话术'],'#/characters?edit=celia&tab=live'],
    ['product','商店商品与会员',['name','description'],['商品名称','说明'],'#/workspace?module=store&tab=members']
  ].map(([id,label,keys,labels,route])=>({id,label,keys,labels,route}));
  translation.filters.find(f=>f.key==='business').options=['全部业务',...domains.map(d=>d.label)];
  const domainAliases={'角色':'角色中心','剧集':'剧集与单集','商品':'商店商品与会员'};
  function domainOf(row){return domains.find(d=>d.label===(domainAliases[row.business]||row.business))||domains.find(d=>d.id===(row.entityKey||'').split(':')[0])||domains[0];}
  const makeFields=(domain,sources={})=>Object.fromEntries(domain.keys.map((key,i)=>[key,{label:domain.labels[i],source:sources[key]??'',targets:{}}]));
  function seedTranslations(){
    for(const row of translation.rows){row.business=domainAliases[row.business]||row.business;row.entityKey=row.name.includes('Celia')?'role:celia':row.business==='剧集与单集'?'series:city':'product:members:members-1';row.entityVersion=row.version==='已生效版本'?'live':'draft';}
    for(const domain of domains.filter(d=>!['role','series','product'].includes(d.id))){const sources=Object.fromEntries(domain.keys.map((k,i)=>[k,i===0?domain.label+'示例':domain.labels[i]+'示例']));
      translation.rows.push({id:'parity-translation-'+domain.id,name:domain.label+'示例',business:domain.label,entityKey:domain.id+':demo',entityVersion:'draft',version:'草稿版本',source:'English',fields:makeFields(domain,sources),original:sources.name,originRoute:domain.route});
    }
    const failed=translation.rows.find(r=>r.id==='parity-translation-template');failed.fields.name.targets.Español={text:'',locked:false,state:'失败',error:'翻译服务限制了请求频率',attempts:2,retryable:true,sourceHash:hash(failed.fields.name.source)};
    failed.fields.description.targets.Español={text:'保留的人工译文',locked:true,state:'人工锁定',attempts:1};
  }
  seedTranslations();
  function normalizeTranslation(record){const row=cp(record),domain=domainOf(row);row.business=domain.label;row.entityKey||=domain.id+':'+row.id;row.entityVersion||=row.version==='已生效版本'?'live':'draft';row.version=row.entityVersion==='live'?'已生效版本':'草稿版本';row.originRoute||=domain.route;
    row.fields={...makeFields(domain,{name:row.original||row.name,description:row.originalDescription||''}),...row.fields};
    if(!record.fields)for(const [language,value] of Object.entries(row.translations||{English:{translated:row.translated,description:row.description,locked:row.locked}})){
      for(const [key,text] of [['name',value.translated],['description',value.description]])if(row.fields[key]&&text)row.fields[key].targets[language]={text,locked:!!value.locked,state:value.locked?'人工锁定':'已完成',attempts:1};
    }
    return row;
  }
  function nativeSources(row){const actual=window.KaliaCoverageCompletion?.translationSource(row.entityKey,row.entityVersion);if(actual?.values)return actual.values;const key=row.entityKey||'',type=key.split(':')[0],id=key.split(':')[1];
    if(type==='role'){const role=app?.characters().find(r=>r.id===id);if(role)return {name:role.name,description:role.bio||'',shortIntro:role.shortIntro||'',opening:role.opening||'',occupation:role.details?.occupation||'',personality:role.details?.publicPersonality||role.personality||'',appearance:role.details?.appearance||''};}
    if(type==='series'){const value=app?.series.contentSource(id,row.entityVersion||'draft');if(value)return {name:value.title,description:value.description||''};}
    if(type==='product'){const [,tab,rid]=key.split(':'),value=WF.rows(api.db(),'store',tab).find(r=>r.id===rid);if(value)return {name:value.name,description:value.rights||''};}
    return null;
  }
  function translationRows(rows){const all=rows.map(normalizeTranslation);for(const row of translation.rows)if(!all.some(r=>r.id===row.id))all.push(normalizeTranslation(row));
    for(const role of app?.characters()||[])if(!all.some(r=>r.entityKey==='role:'+role.id&&r.entityVersion==='draft'))all.push(normalizeTranslation({id:'translation-role-'+role.id,name:role.name,original:role.name,business:'角色中心',entityKey:'role:'+role.id,entityVersion:'draft',source:'简体中文',originRoute:'#/characters?edit='+encodeURIComponent(role.id)+'&tab=base'}));
    return all.map(row=>{const sources=nativeSources(row);if(sources&&row.entityVersion==='draft')for(const [key,source] of Object.entries(sources))if(row.fields[key])row.fields[key].source=source;return row;});
  }
  function allTranslationRows(){return translationRows(WF.rows(api.db(),'translation','content'));}
  function targetState(cell){return cell?.locked?'人工锁定':cell?.state|| (cell?.text?'已完成':'待翻译');}
  function summary(row,filters){const normalized=normalizeTranslation(row),language=filters.language&&filters.language!=='全部语言'?filters.language:null,fields=Object.values(normalized.fields),cells=fields.flatMap(f=>(language?[language]:langs).map(l=>f.targets?.[l])),state=cells.some(c=>targetState(c)==='失败')?'失败':cells.some(c=>targetState(c)==='翻译中')?'翻译中':cells.some(c=>targetState(c)==='已排队')?'已排队':cells.every(c=>targetState(c)==='人工锁定')?'人工锁定':cells.every(c=>c?.text)?'已完成':cells.some(c=>c?.locked)?'人工锁定':'待翻译';
    return {...normalized,fieldCount:fields.length,locked:cells.some(c=>c?.locked),translationStatus:state,progress:fields.filter(f=>langs.every(l=>f.targets?.[l]?.text)).length+' / '+fields.length+' 字段'};
  }
  translation.columns.splice(2,0,{key:'fieldCount',label:'文案字段'});translation.columns.push({key:'translationStatus',label:'任务状态'});
  function translationTarget(){const s=api.state(),row=s.modal,key=s.parityField&&row.fields[s.parityField]?s.parityField:Object.keys(row.fields)[0],language=s.parityLanguage||row.language||'English';s.parityField=key;s.parityLanguage=language;return {row,key,language,field:row.fields[key],cell:row.fields[key].targets[language]||{text:'',locked:false,state:'待翻译',attempts:0}};}
  function renderTranslation(){const s=api.state();s.modal=normalizeTranslation(s.modal);s.modalOriginal=normalizeTranslation(s.modalOriginal);const {row,key,language,field,cell}=translationTarget(),disabled=!allowed('translation','edit'),canRetry=retryable(field,cell),sourceChanged=cell.sourceHash&&cell.sourceHash!==hash(field.source);
    const fieldButtons=Object.entries(row.fields).map(([id,f])=>`<button type="button" data-sp-action="translation-field" data-key="${e(id)}" aria-pressed="${id===key}">${e(f.label)}</button>`).join('');
    const body=`<div class="sp-object"><b>${e(row.name)}</b><span>${e(row.business)} · ${e(row.version)}</span></div><div class="sp-translation-toolbar"><label>目标语言${select('language',[...langs,...legacyLangs.filter(l=>Object.values(row.fields).some(f=>f.targets[l]))],language)}</label><label>版本${select('version',[['draft','当前编辑版本'],['live','已上线版本（即时生效）']],row.entityVersion)}</label></div><div class="sp-translation-layout"><nav aria-label="文案字段" class="sp-fields">${fieldButtons}</nav><section class="sp-translation-cell"><h3>${e(field.label)}</h3><div class="sp-source"><b>原文 · ${e(row.source||'English')}</b><p>${e(field.source||'未填写原文')}</p></div>${control('校对译文',`<textarea data-sp-input="translationText" rows="5" maxlength="4000" ${disabled?'disabled':''}>${e(cell.text)}</textarea>`)}<label class="sp-check"><input type="checkbox" data-sp-input="translationLock" ${cell.locked?'checked':''} ${disabled?'disabled':''}>人工锁定当前字段与语言</label><div class="sp-task-state"><span class="badge ${targetState(cell)==='失败'?'amber':''}">${e(targetState(cell))}</span><span>已尝试 ${Number(cell.attempts)||0} 次</span>${cell.error?'<p role="status">'+e(cell.error)+'</p>':''}${sourceChanged?'<p class="ws-error">原文已变化，请先核对后重新翻译。</p>':''}${button('重试当前失败项','translation-retry',!canRetry||!allowed('translation','retry')||sourceChanged?'disabled':'')}${cell.state==='失败'&&cell.locked?'<span>人工锁定，不能自动重试</span>':''}</div></section></div><p id="sp-translation-error" class="ws-error" role="alert"></p>`;
    api.modalShell('多语言校对',body,`<a class="button small" href="${e(row.originRoute)}" data-route="${e(row.originRoute)}">打开原业务编辑页</a><div class="actions">${button('关闭','translation-close')}${button('保存当前字段译文','translation-save',disabled?'disabled':'',true)}</div>`);Centers.decorateDetails();
  }
  function setCell(patch){const {row,key,language,field,cell}=translationTarget();field.targets[language]={...cp(cell),...patch};}
  function saveTranslation(){if(!allowed('translation','edit'))return;const s=api.state(),{row,key,language,cell}=translationTarget();if(!cell.text.trim()){$('#sp-translation-error').textContent='请输入当前字段的校对译文。';return;}
    const next=cp(api.db()),rows=allTranslationRows(),index=rows.findIndex(r=>r.id===row.id),saved=index>=0?cp(rows[index]):normalizeTranslation(row),before=cp(saved.fields[key]?.targets[language]);
    saved.fields[key]||=cp(row.fields[key]);saved.fields[key].targets[language]={...cp(cell),state:cell.locked?'人工锁定':'已完成',error:'',sourceHash:hash(row.fields[key].source),updated:now()};
    if(key==='name'||key==='description'){saved.translations||={};saved.translations[language]={...(saved.translations[language]||{}),[key==='name'?'translated':'description']:cell.text,locked:!!cell.locked};}
    if(index>=0)rows[index]=saved;else rows.push(saved);next.rows['translation:content:0']=rows;
    api.audit(next,'校对字段译文',row.name+' / '+row.fields[key].label+' / '+language,JSON.stringify(before),JSON.stringify(saved.fields[key].targets[language]),row.entityVersion==='live'?'仅更新当前字段的线上译文':'仅更新编辑版本译文');
    if(api.commit(next)){row.fields[key].targets[language]=cp(saved.fields[key].targets[language]);s.modalOriginal.fields[key]=cp(s.modalOriginal.fields[key]||row.fields[key]);s.modalOriginal.fields[key].targets[language]=cp(saved.fields[key].targets[language]);s.modal.new=false;s.modalOriginal.new=false;api.renderPage();renderTranslation();api.host.toast('当前版本、字段与语言的译文已保存。');}
  }
  function retryable(field,cell){return !cell?.locked&&cell?.state==='失败'&&cell.retryable!==false&&(!cell.sourceHash||cell.sourceHash===hash(field.source));}
  function failedTargets(rows){const language=api.state().filters.language;return rows.flatMap(row=>Object.entries(row.fields).flatMap(([key,field])=>(language&&language!=='全部语言'?[language]:langs).filter(l=>retryable(field,field.targets[l])).map(l=>({id:row.id,key,language:l,sourceHash:hash(field.source)})))).slice(0,50);}
  function retryTargets(targets){if(!allowed('translation','retry'))return;const valid=targets.filter(t=>{const row=allTranslationRows().find(r=>r.id===t.id),field=row?.fields[t.key];return field&&hash(field.source)===t.sourceHash&&retryable(field,field.targets[t.language]);});if(!valid.length){api.host.toast('没有可重试的失败项。');return;}
    api.host.showConfirm('重新排队这些失败译文？',valid.length+' 个字段语言目标；已完成和人工锁定内容不会重试。',()=>{
      if(!allowed('translation','retry'))return;const next=cp(api.db()),rows=allTranslationRows();let count=0;
      for(const t of valid){const field=rows.find(r=>r.id===t.id)?.fields[t.key],cell=field?.targets[t.language];if(!field||hash(field.source)!==t.sourceHash||!retryable(field,cell))continue;Object.assign(cell,{state:'已排队',error:'',queuedAt:now()});count++;}
      if(!count)return;next.rows['translation:content:0']=rows;api.audit(next,'重试失败翻译',count+' 个字段语言目标','失败','已排队','本地队列演示');if(api.commit(next)){api.renderPage();api.host.toast(count+' 项已进入本地演示队列。');}
    },'重新排队');
  }
  function openTranslation(id){const row=allTranslationRows().find(r=>r.id===id);if(!row)return;const s=api.state();s.modal=cp(row);s.modalOriginal=cp(row);s.modalView='translation';s.parityField=Object.keys(row.fields)[0];s.parityLanguage=s.filters.language&&s.filters.language!=='全部语言'?s.filters.language:row.language||'English';api.host.setQuery({detail:id});renderTranslation();}
  function switchTranslationVersion(version){const {row}=translationTarget();if(version===row.entityVersion)return;const proceed=()=>{
      const rows=allTranslationRows();let other=rows.find(r=>r.entityKey===row.entityKey&&r.entityVersion===version);
      if(!other){const source=resolveSource(row.entityKey,version);if(!source){api.host.toast('该内容尚无此版本，请先在原业务页保存或发布。');renderTranslation();return;}other=normalizeTranslation({...cp(row),id:row.id+'-'+version,fields:makeFields(domainOf(row),source.values||{name:source.name,description:source.description}),translations:{},entityVersion:version,version:version==='live'?'已生效版本':'草稿版本'});}
      const s=api.state();s.modal=cp(other);s.modalOriginal=cp(other);api.host.setQuery({detail:other.id,entity:other.entityKey,entityVersion:version});renderTranslation();
    };if(!eq(api.state().modal,api.state().modalOriginal))api.host.showConfirm('放弃当前未保存译文并切换版本？','已保存的其他字段保持不变。',proceed,'切换版本');else proceed();
  }
  function resolveSource(key,version){const actual=window.KaliaCoverageCompletion?.translationSource(key,version);if(actual)return actual;const [type,id]=key.split(':'),domain=domains.find(d=>d.id===type);if(!domain)return null;
    if(type==='series'){const row=app?.series.contentSource(id,version);if(!row)return null;return {key,version,name:row.title,description:row.description||'',business:domain.label,source:'简体中文',values:{name:row.title,description:row.description||''}};}
    if(type==='role'){const row=app?.characters().find(r=>r.id===id);if(!row)return null;const known=allTranslationRows().find(r=>r.entityKey===key&&r.entityVersion===version);if(version==='live'&&!known)return null;return {key,version,name:row.name,description:row.bio||'',business:domain.label,source:'简体中文'};}
    const known=allTranslationRows().find(r=>r.entityKey===key&&r.entityVersion===version);if(known)return {key,version,name:known.name,description:known.originalDescription||'',business:domain.label,source:known.source};return null;
  }

  function rows(id,tab,list){if(id==='jobs'&&tab==='recent')return jobRows(list);if(id==='jobs'&&tab==='controls')return list.map(row=>({...row,expiresText:Number.isFinite(Date.parse(row.expires))?new Date(row.expires).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}):'未设置',status:!row.enabled?'已停用':Date.parse(row.expires)<=Date.now()?'已过期':'已启用'}));if(id==='translation')return translationRows(list);return list;}
  function prepare(state){if(state.id==='translation'&&domainAliases[state.filters.business])state.filters.business=domainAliases[state.filters.business];}
  D.pages.revenue.tabs[0].rows.forEach(row=>{if(row.included===undefined)row.included=!row.method.includes('Mock');});
  // Reconciliation queries share the same filtered rows for table, drilldown and export.
  function revenueMatches(row,filters){return (!filters.channel||filters.channel==='全部渠道'||row.method===filters.channel)&&(!filters.businessOnly||row.included!==false);}
  function revenueControls(saved){return api.field(D.sel('channel','支付渠道',['全部渠道',...D.pages.revenue.tabs[0].rows.map(r=>r.method)]),saved.channel||'全部渠道','report-report')+api.field(D.toggle('businessOnly','仅看计入经营统计的订单',false),!!saved.businessOnly,'report-report')+button('最近 30 天','revenue-month');}
  // Site-wide readiness is a diagnosis, not an extra role setting.
  function chatReadiness(role){const db=api.db(),config={...Object.fromEntries(D.pages.rules.tabs[0].sections.flatMap(s=>s.fields).map(f=>[f.key,f.value])),...db.configs['rules:interaction:0']};
    if(role.enabled===false||role.status&&/草稿|停用|下线/.test(role.status))return ['角色尚未发布','请先发布角色。','#/characters?edit='+encodeURIComponent(role.id)+'&tab=base'];
    if(!role.chat)return ['角色聊天已关闭','打开“允许聊天”并保存。',null];
    if(db.siteReadiness?.chatService==='disabled')return ['站点回复服务已关闭','请联系有站点部署权限的管理员开启聊天回复服务。',null];
    const binding=WF.rows(db,'functions','bindings').find(r=>r.name.includes('角色回复')),live=binding&&bindingLive(binding);
    if(!live)return ['站点未选择已上线的回复路线','前往 AI 业务设置核对并上线。','#/workspace?module=functions&query=角色回复'];
    const spec=C.allSpecs(db).find(r=>r.model===live.model&&r.name===live.spec),price=spec&&C.priceFor(spec.name,spec.model,db);
    if(!spec||spec.status==='已停用'||price&&['暂停','未发布'].includes(price.status))return ['回复规格未发布或已暂停','核对所选规格的生成及销售状态。','#/workspace?module=providers&tab=specs'];
    const model=C.model(live.model,db),provider=model&&WF.rows(db,'providers','providers').find(p=>p.name===model.provider);
    if(!model||!provider||WF.serviceError(live.model,db)||model.status==='已停用'||/未配置|未设置|缺失/.test(provider.credential||''))return ['回复规格或凭据不可用','核对服务商凭据与模型配置。','#/workspace?module=providers&tab=models'];
    return ['站点回复配置已就绪','角色已开放聊天；回复路线可用。',null];
  }
  function decorate(){if(!api||decorating)return;decorating=true;try{
    const s=api.state(),main=$('#main');if(!main)return;
    if(s.id==='functions'&&main.querySelector('.ws-bindings')){
      if(!$('#sp-publish',main)){const node=document.createElement('label');node.className='sp-publish';node.innerHTML=`<input id="sp-publish" type="checkbox" data-sp-input="publish" ${s.parityPublish!==false&&allowed('functions','publish')?'checked':''} ${!allowed('functions','publish')?'disabled':''}>保存时立即上线生效`;main.querySelector('.ref-function-group')?.before(node);}
      const modalSave=$('#ws-dialog[open] [data-ws-action=save-row]');if(modalSave){modalSave.textContent=s.parityPublish!==false&&allowed('functions','publish')?'保存并上线':'保存草稿';modalSave.disabled=!allowed('functions','edit');}for(const card of main.querySelectorAll('[data-binding-id]')){const row=api.rowsFor().find(r=>r.id===card.dataset.bindingId),live=row&&bindingLive(row),save=$('[data-ws-action=inline-save]',card);if(save){save.textContent=s.parityPublish!==false&&allowed('functions','publish')?'保存并上线':'保存草稿';save.disabled=!allowed('functions','edit');}if(!$('.sp-live-route',card)){const node=document.createElement('div');node.className='sp-live-route';node.textContent=live?'线上：'+live.model+' / '+live.spec:'当前无已上线的路线';$('.actions',card)?.before(node);}}
    }
    if(s.id==='jobs'&&s.tab==='recent')for(const node of main.querySelectorAll('[data-ws-action=row]')){const row=api.rowsFor().find(r=>r.id===node.dataset.id);if(reviewable(row)&&!node.parentElement.querySelector('[data-sp-action=review]'))node.insertAdjacentHTML('afterend',button('复核','review','data-id="'+e(row.id)+'" '+(!allowed('jobs','review')?'disabled':'')));if(row?.reviewRecorded&&!$('.sp-reviewed',node.parentElement))node.insertAdjacentHTML('afterend','<span class="sp-reviewed badge green">复核已记录</span>');}
    if(s.id==='translation'&&!$('#sp-retry-page',main)){const rows=api.filtered(),visible=rows.slice((s.page-1)*s.pageSize,s.page*s.pageSize),count=failedTargets(visible).length;const node=document.createElement('div');node.className='sp-queue-actions';node.innerHTML=button('批量重试本页失败项（'+count+'）','translation-batch','id="sp-retry-page" '+(!count||!allowed('translation','retry')?'disabled':''));$('.ws-list #ws-filter',main)?.append(node);}
    if(s.id==='templates'){for(const node of main.querySelectorAll('[data-wd-action=bulk-template]'))node.disabled=!allowed('tools',node.dataset.kind==='delete'?'delete':'edit');const form=$('#ws-filter',main);if(form&&!$('.sp-more-filters',form)){const fields=[...form.querySelectorAll('[data-ws-field]')].filter(el=>['category','frontScope','listOrder'].includes(el.dataset.wsField)).map(el=>el.closest('.field'));if(fields.length){const more=document.createElement('details');more.className='sp-more-filters';more.open=fields.some(f=>{const el=f.querySelector('select');return s.filters[el.dataset.wsField]&&s.filters[el.dataset.wsField]!==el.options[0].value;});more.innerHTML='<summary>更多筛选与排序</summary><div class="sp-filter-fields"></div>';form.append(more);for(const field of fields)more.lastChild.append(field);}}}
    const role=app?.snapshot().roleDraft,root=$('#role-section');if(role&&app.snapshot().roleTab==='chat'&&root&&!$('#sp-chat-readiness',root)){
      const [label,reason,route]=chatReadiness(role),panel=document.createElement('div');panel.id='sp-chat-readiness';panel.className='sp-readiness';panel.innerHTML=`<b>${e(label)}</b>${route||label.includes('关闭')||label.includes('未发布')?`<details><summary>查看原因</summary><p>${e(reason)}</p>${route?`<a class="button small" data-route="${e(route)}" href="${e(route)}">前往相关配置</a>`:''}</details>`:''}`;root.prepend(panel);
    }
  }finally{decorating=false;}}
  const control=(label,html)=>`<label class="field sp-control"><span>${e(label)}</span>${html}</label>`;
  const select=(key,options,value)=>`<select data-sp-input="${key}">${options.map(option=>{const [v,n]=Array.isArray(option)?option:[option,option];return `<option value="${e(v)}" ${v===value?'selected':''}>${e(n)}</option>`;}).join('')}</select>`;
  function dialog(title,body){let node=$('#sp-dialog');if(!node){node=document.createElement('dialog');node.id='sp-dialog';node.className='ws-dialog sp-dialog';node.addEventListener('cancel',event=>{event.preventDefault();close();});document.body.append(node);}node.innerHTML=`<div class="modal-head"><h2 id="sp-title">${e(title)}</h2>${button('×','close','aria-label="关闭复核"')}</div><div class="ws-modal-body">${body}</div>`;node.setAttribute('aria-labelledby','sp-title');if(!node.open)node.showModal();}
  function close(force=false){const done=()=>{task=null;taskOriginal=null;$('#sp-dialog')?.close();};if(!force&&task&&!eq(task,taskOriginal))api.host.showConfirm('放弃未保存的复核？','原任务不会改变。',done,'放弃修改');else done();}
  function error(message){const node=$('#sp-error');if(node)node.textContent=message;}
  document.addEventListener('click',event=>{
    const native=event.target.closest('[data-ws-action]'),s=api?.state();
    if(native&&s?.id==='functions'&&['inline-save','save-row'].includes(native.dataset.wsAction)){event.preventDefault();event.stopImmediatePropagation();saveBinding(native.dataset.id||s.modal?.id,native.dataset.wsAction==='save-row');return;}
    if(native&&s?.id==='translation'&&native.dataset.wsAction==='row'){event.preventDefault();event.stopImmediatePropagation();openTranslation(native.dataset.id);return;}
    const node=event.target.closest('[data-sp-action]');if(!node)return;event.preventDefault();event.stopImmediatePropagation();const a=node.dataset.spAction;
    if(a==='review')openReview(node.dataset.id);if(a==='close')close();
    if(a==='translation-field'){s.parityField=node.dataset.key;renderTranslation();}
    if(a==='translation-close')api.closeModal();if(a==='translation-save')saveTranslation();
    if(a==='translation-retry'){if(!eq(s.modal,s.modalOriginal)){api.host.toast('请先保存或放弃当前校对修改，再重试。');return;}const {row,key,language,field}=translationTarget();retryTargets([{id:row.id,key,language,sourceHash:hash(field.source)}]);}
    if(a==='translation-batch'){const rows=api.filtered().slice((s.page-1)*s.pageSize,s.page*s.pageSize);retryTargets(failedTargets(rows));}
    if(a==='revenue-month'){const today=new Date(),end=new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()+1)),start=new Date(+end-30*86400000),form=$('#ws-report-filter-report');form.querySelector('[data-ws-field=start]').value=start.toISOString().slice(0,10);form.querySelector('[data-ws-field=end]').value=end.toISOString().slice(0,10);form.requestSubmit();}
  },true);
  for(const type of ['input','change'])document.addEventListener(type,event=>{const el=event.target,key=el.dataset.spInput;if(!key)return;event.stopImmediatePropagation();
    if(key==='publish'){api.state().parityPublish=el.checked;api.renderPage();return;}
    if(['translationText','translationLock'].includes(key)){setCell(key==='translationText'?{text:el.value}:{locked:el.checked});return;}
    if(type==='change'&&key==='language'){api.state().parityLanguage=el.value;renderTranslation();return;}
    if(type==='change'&&key==='version'){switchTranslationVersion(el.value);return;}
    if(task){task[key]=el.value;if(key==='decision'&&type==='change')reviewForm();}
  },true);
  document.addEventListener('submit',event=>{if(event.target.id==='sp-review-form'){event.preventDefault();event.stopImmediatePropagation();submitReview().catch(()=>error('证据摘要生成失败，请填写 SHA-256 后重试。'));}},true);
  return {decorate,rows,prepare,sortRows,summary,renderTranslation,saveBinding,translationRows,normalizeTranslation,templateBulkError,revenueMatches,revenueControls,resolveSource,chatReadiness,domains:()=>cp(domains),languages:()=>[...langs]};
})();
