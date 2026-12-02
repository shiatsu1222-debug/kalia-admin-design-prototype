// Detail layouts share existing drafts and save scopes. No production service is called.
window.KaliaDetailExperience=(()=>{
  'use strict';
  const D=KaliaWorkspaceData,R=KaliaRestoration,C=KaliaCenters,WF=KaliaWorkflow;
  const cp=value=>value==null?value:JSON.parse(JSON.stringify(value));
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const $=(selector,root=document)=>root?.querySelector(selector);
  const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let api,app,serial=0,decorating=false,measure=null;
  const contexts=new Map(),expanded=new Map();
  const initialize=R.init;R.init=host=>{api=host;initialize(host);};
  const initializeApp=C.initApp;C.initApp=host=>{app=host;initializeApp(host);};
  const parkedDirty=C.parkedDirty;C.parkedDirty=()=>parkedDirty()||!!(measure&&!eq(measure.value,measure.original));
  const discard=C.discard;C.discard=()=>{discard();measure=null;$('#dx-measure-dialog')?.close();};
  const route=()=>new URL(location.hash.slice(1),'https://prototype.invalid/');
  const button=(text,action,extra='')=>'<button type="button" class="button small" data-dx-action="'+action+'" '+extra+'>'+text+'</button>';
  function contextKey(){const state=api?.state(),current=app?.snapshot();return [app?.source(),state?.tab,state?.modal?.id,current?.roleDraft?.id,current?.roleTab,app?.series.snapshot()?.id].join(':');}
  function fold(title,key,children,open=false){
    const node=document.createElement('details');node.className='ops-group dx-fold';node.dataset.dxFold=contextKey()+':'+key;node.open=expanded.has(node.dataset.dxFold)?expanded.get(node.dataset.dxFold):open;
    const heading=document.createElement('summary');heading.textContent=title;node.append(heading);
    const body=document.createElement('div');body.className='form-grid';node.append(body);for(const child of children)body.append(child);return node;
  }
  function optionalFields(root,selector,title,key){
    if(!root||root.querySelector('[data-dx-optional="'+key+'"]'))return;
    const fields=[...root.querySelectorAll(selector)].map(control=>control.closest('.field')).filter(Boolean);
    if(!fields.length)return;const first=fields[0],parent=first.parentElement,node=fold(title,key,[]);node.dataset.dxOptional=key;first.before(node);for(const field of fields)node.lastChild.append(field);if(parent.classList.contains('form-grid'))node.classList.add('full');
  }
  function measurementEntry(){
    const main=$('#main'),state=api.state();if(!main||app.source()!=='providers'||state.id!=='providers'||state.tab!=='specs'||!C.canFeature('pricing'))return;
    if(!main.querySelector('[data-dx-action=measurement]')){const actions=$(':scope>.page-head .actions',main)||$(':scope>.surface>.surface-head .actions',main)||$(':scope>.page-head',main);if(actions)actions.insertAdjacentHTML('beforeend',button('测算口径','measurement'));}
    const legacy=route().searchParams.get('legacyPriceId');if(legacy&&!main.querySelector('.dx-legacy-price')){const record=WF.rows(api.db(),'pricing','specs').find(row=>row.id===legacy);if(record){const panel=document.createElement('div');panel.className='dx-scope dx-legacy-price';panel.innerHTML='<span>'+e(record.name)+' · 旧计费记录尚未关联有效规格</span>'+button('查看保留记录','legacy-price');main.querySelector('.center-tabs')?.after(panel);}}
  }
  function openMeasurement(){
    if(!C.canFeature('pricing'))return;const def=D.pages.pricing.tabs[0].sections.flatMap(section=>section.fields).find(field=>field.key==='coinRate');
    const value=api.db().configs['pricing:specs:0']?.coinRate??def.value;measure={value,original:value};let dialog=$('#dx-measure-dialog');
    if(!dialog){dialog=document.createElement('dialog');dialog.id='dx-measure-dialog';dialog.className='aux-dialog dx-measure-dialog';dialog.setAttribute('aria-labelledby','dx-measure-title');dialog.addEventListener('cancel',event=>{event.preventDefault();closeMeasurement();});document.body.append(dialog);}
    dialog.innerHTML='<form id="dx-measure-form"><div class="modal-head"><h2 id="dx-measure-title">测算口径</h2>'+button('×','measurement-close','aria-label="关闭测算口径"')+'</div><div class="aux-body">'+api.field(def,value,'measurement')+'<div class="dx-scope">仅用于成本测算，不改变规格金币售价。</div><p id="dx-measure-error" class="ws-error" role="alert"></p></div><div class="modal-foot"><span class="wf-save-scope">适用于全部规格测算</span><div class="actions">'+button('取消','measurement-close')+'<button id="dx-measure-save" class="button primary" type="submit" disabled>保存测算口径</button></div></div></form>';
    const input=$('[data-ws-field=coinRate]',dialog);input.disabled=!C.canFeature('pricing','edit');dialog.showModal();input.focus();
  }
  function closeMeasurement(force=false){if(!measure){$('#dx-measure-dialog')?.close();return;}if(!force&&!eq(measure.value,measure.original)){api.host.showConfirm('放弃测算口径修改？','已保存的规格和原测算口径保持不变。',()=>closeMeasurement(true),'放弃修改');return;}measure=null;$('#dx-measure-dialog').close();}
  function saveMeasurement(){
    if(!measure||!C.canFeature('pricing','edit'))return;
    const input=$('#dx-measure-dialog [data-ws-field=coinRate]'),value=Number(input.value);
    if(!input.value||!Number.isFinite(value)||value<.001){$('#dx-measure-error').textContent='请填写不小于 0.001 的有效测算币值。';input.setAttribute('aria-invalid','true');input.focus();return;}
    if(eq(value,measure.original))return;
    api.host.showConfirm('保存测算口径？','仅更新全部规格共用的测算币值，不修改规格定义、成本或实际金币售价。',()=>{
      const next=cp(api.db()),before=cp(next.configs['pricing:specs:0']||{}),after={...before,coinRate:value};next.configs['pricing:specs:0']=after;
      api.audit(next,'更新测算口径','USD / 金币',JSON.stringify(before),JSON.stringify(after),'原型测算设置');if(api.commit(next)){closeMeasurement(true);if(api.state().modalView==='center-spec')api.renderModal();api.host.toast('测算口径已保存。');}
    },'保存测算口径');
  }
  function entityFromLink(link){const actual=window.KaliaCoverageCompletion?.translationEntity(link);if(actual)return actual;
    if(link.closest('#editor-dialog')){const row=app.snapshot().roleDraft;return row?{key:'role:'+row.id,version:'draft',name:row.name,description:row.bio||'',business:'角色',source:'简体中文',persisted:app.characters().some(saved=>saved.id===row.id)}:null;}
    if(link.closest('#reference-series-editor,.series-detail')){const state=app.series.snapshot();if(!state.draft)return null;return {key:'series:'+state.id,version:state.id==='city'?'live':'draft',name:state.draft.title,description:state.draft.description||'',business:'剧集',source:'简体中文',persisted:!!app.series.contentSource(state.id,'draft')};}
    if(link.closest('#ws-dialog')&&api.state().id==='store'){const state=api.state(),row=state.modal;return row?{key:'product:'+state.tab+':'+row.id,version:row.status==='已上线'?'live':'draft',name:row.name,description:row.rights||'',business:'商品',source:'简体中文',persisted:!row.new}:null;}return null;
  }
  function resolveSource(key,version){
    const expanded=window.KaliaSourceParity?.resolveSource(key,version);if(expanded)return expanded;
    const cached=contexts.get(key+'|'+version);if(cached)return cp(cached);const [type,id,record]=key.split(':');let row;
    if(type==='role'&&version==='draft'){row=app.characters().find(row=>row.id===id);if(row)return {key,version,name:row.name,description:row.bio||'',business:'角色',source:'简体中文'};}
    if(type==='series'){row=app.series.contentSource(id,version);if(row)return {key,version,name:row.title,description:row.description||'',business:'剧集',source:'简体中文'};}
    if(type==='product'){row=WF.rows(api.db(),'store',id).find(row=>row.id===record);if(row&&(version==='live')===(row.status==='已上线'))return {key,version,name:row.name,description:row.rights||'',business:'商品',source:'简体中文'};}
    return null;
  }
  function translatedRecord(key,version){
    const rows=WF.rows(api.db(),'translation','content'),known={'role:celia|draft':'content-2','series:city|live':'content-1','product:members:members-1|live':'content-3'};
    return rows.find(row=>row.entityKey===key&&row.entityVersion===version)||rows.find(row=>row.id===known[key+'|'+version]);
  }
  function language(){const value=route().searchParams.get('language'),choices=D.pages.translation.tabs[0].fields.find(field=>field.key==='language').options;return choices.includes(value)?value:'English';}
  function translationAddress(key,version){const source=resolveSource(key,version),record=translatedRecord(key,version),query=new URLSearchParams({module:'translation',tab:'content',entity:key,entityVersion:version,language:language()});if(source)query.set('business',source.business);if(record)query.set('detail',record.id);return '#/workspace?'+query;}
  function translationRoute(link){const source=entityFromLink(link);if(!source)return null;
    // Existing published series use the actual published snapshot, not the draft being edited.
    if(source.key.startsWith('series:')&&source.version==='live'){const saved=app.series.contentSource(source.key.slice(7),'live');if(saved)Object.assign(source,{name:saved.title,description:saved.description||''});}
    contexts.set(source.key+'|'+source.version,cp(source));return translationAddress(source.key,source.version);
  }
  function openTranslationContext(params){
    if(!C.canFeature('translation'))return;const key=params.get('entity'),version=params.get('entityVersion')||'draft',existing=translatedRecord(key,version);
    if(existing){api.openRow(existing.id);return;}
    const source=resolveSource(key,version),state=api.state();state.modal={id:'translation-empty',entityKey:key,entityVersion:version};state.modalOriginal=cp(state.modal);state.modalView='translation-empty';
    api.modalShell('内容校对',source?'<div class="dx-object"><b>'+e(source.name)+'</b><span>'+e(source.business)+' · '+(version==='live'?'已生效版本':'草稿版本')+'</span></div><div class="dx-empty"><h3>'+(source.persisted===false?'请先保存新建内容':'当前版本尚未建立译文')+'</h3>'+button('新建当前版本译文','translation-create',source.persisted===false||!C.canFeature('translation','edit')?'disabled':'')+'</div>':'<div class="dx-empty"><h3>当前版本尚无可校对的源内容</h3><p>先保存原内容，再从内容详情进入校对。</p></div>',button('返回','translation-close'));
  }
  function createTranslation(){
    if(!C.canFeature('translation','edit'))return;const params=route().searchParams,key=params.get('entity'),version=params.get('entityVersion')||'draft',source=resolveSource(key,version);if(!source||source.persisted===false)return;
    const existing=translatedRecord(key,version);if(existing){api.openRow(existing.id);return;}
    api.openRow(null,true,true);const row=api.state().modal;
    Object.assign(row,{id:'translation-'+encodeURIComponent(key).replace(/%/g,'_')+'-'+version,name:source.name,original:source.name,originalDescription:source.description,business:source.business,source:source.source,version:version==='live'?'已生效版本':'草稿版本',entityKey:key,entityVersion:version,originRoute:source.originRoute,fields:source.values?Object.fromEntries(Object.entries(source.values).map(([key,value])=>[key,{label:KaliaSourceParity.domains().find(d=>d.label===source.business)?.labels[KaliaSourceParity.domains().find(d=>d.label===source.business)?.keys.indexOf(key)]||key,source:value,targets:{}}])):undefined,language:language(),translated:'',description:'',locked:true,progress:'0 / 6 语言',translations:{},reason:'',new:true});api.state().modalOriginal=cp(row);api.renderModal();
  }
  function refreshCachedTranslation(params,snapshot){
    const state=api.state(),clean=snapshot?eq(snapshot.state.modal,snapshot.state.modalOriginal):eq(state.modal,state.modalOriginal);if(state.id!=='translation'||!['translation','translation-empty'].includes(state.modalView)||!state.modal||state.modal.new||!clean)return;
    const latest=state.modalView==='translation-empty'?translatedRecord(params?.get('entity'),params?.get('entityVersion')||'draft'):WF.rows(api.db(),'translation','content').find(row=>row.id===state.modal.id);if(!latest)return;
    const defaults=Object.fromEntries(state.view.fields.map(field=>[field.key,cp(field.value)])),requested=params?.get('language'),selected=state.view.fields.find(field=>field.key==='language').options.includes(requested)?requested:state.modal.language||latest.language||'English';state.modal={...defaults,...cp(latest),language:selected,new:false};const row=state.modal;row.translations||={English:{translated:row.translated,description:row.description,locked:row.locked}};Object.assign(row,row.translations[selected]||{translated:'',description:'',locked:false});state.modalOriginal=cp(row);state.modalView='translation';
  }
  function translationChrome(){
    const dialog=$('#ws-dialog'),state=api.state();if(!dialog?.open||state.id!=='translation'||state.modalView!=='translation')return;
    const params=route().searchParams,key=params.get('entity')||state.modal.entityKey,version=params.get('entityVersion')||state.modal.entityVersion;if(!key)return;
    if(!dialog.querySelector('.dx-translation-context')){const node=document.createElement('div');node.className='dx-translation-context';node.innerHTML='<strong>'+e(state.modal.name)+'</strong><span>'+e(state.modal.version)+'</span>';
      if(key.startsWith('series:')){const choices=['draft','live'].filter(v=>resolveSource(key,v));if(choices.length>1)node.insertAdjacentHTML('beforeend','<div class="actions">'+choices.map(v=>button(v==='draft'?'草稿版本':'已生效版本','translation-version','data-version="'+v+'" aria-pressed="'+(version===v)+'"')).join('')+'</div>');}
      $('.ws-modal-body',dialog)?.prepend(node);
    }
    if(state.modal.originalDescription&&!$('.dx-source-description',dialog)){const node=document.createElement('div');node.className='dx-source-description';node.textContent=state.modal.originalDescription;$('.ws-translation-source',dialog)?.append(node);}
  }
  function roleLayout(){
    const root=$('#role-section'),state=app.snapshot(),role=state.roleDraft;if(!root||!role)return;
    if(state.roleTab==='base')optionalFields(root,'#rd-details-occupation,#rd-details-appearance','职业与外貌补充','role-extra');
    if(state.roleTab==='chat'){
      optionalFields(root,'#rd-details-story','角色背景故事','role-story');
      const opener=$('#role-opening',root)?.closest('.field');if(opener&&!root.querySelector('.dx-opening')){const section=document.createElement('section');section.className='detail-section dx-opening';section.innerHTML='<h3>聊天开场白</h3><div class="form-grid"></div>';const first=opener.closest('.detail-section');first?.after(section);section.lastChild.append(opener);opener.querySelector('label')?.classList.add('sr-only');const heading=first?.querySelector('h3');if(heading)heading.textContent='聊天人设';}
    }
    if(state.roleTab==='live'&&!role.live){const tabs=$('.detail-subtabs[aria-label="直播配置"]',root);if(tabs&&!$('.dx-live-disabled',root)){const children=[];for(let n=tabs.nextElementSibling;n&&!n.classList.contains('ops-more');n=n.nextElementSibling)children.push(n);if(children.length){const panel=fold('直播停用配置','live-disabled',children);panel.classList.add('dx-live-disabled');tabs.after(panel);}}}
    if(state.roleTab==='live'&&role.live){const panel=$('.dx-live-disabled',root);if(panel){panel.replaceWith(...panel.lastElementChild.children);}}
  }
  function episodeLayout(){
    const root=$('#series-episode-inline');if(!root)return;const body=$('.aux-body',root);if(!body)return;
    for(const section of body.querySelectorAll('.rest-episode-fields,.rest-field-block')){const headings=[...section.querySelectorAll('h3')];for(const heading of headings){if(heading.textContent.trim()==='视频与播放'&&heading.closest('.detail-section')?.querySelector('h3')!==heading)heading.remove();}}
    const subtitles=[...body.querySelectorAll('details')].find(node=>node.querySelector('summary')?.textContent.includes('多语言字幕'));
    if(subtitles&&!subtitles.dataset.dxSubtitle){subtitles.dataset.dxSubtitle='true';const episode=app.series.snapshot().episode,files=episode?.subtitleFiles||episode?.subtitles||{};const done=Object.values(files).filter(Boolean).length;const summary=subtitles.querySelector('summary');if(summary)summary.textContent='多语言字幕'+(done?' · 已配置 '+done+' 种':'');}
    const error=$('#episode-error',root),message=error?.textContent.trim();if(message&&error.dataset.dxShown!==message){error.dataset.dxShown=message;const target=/集号/.test(message)?$('#episode-number',root):/标题/.test(message)?$('#episode-title',root):/价格|金币/.test(message)?$('#episode-price',root):error;for(let node=target;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;if(target===error)target.tabIndex=-1;target?.focus();target?.scrollIntoView({block:'center'});}
  }
  function productLayout(dialog){
    if(api.state().id!=='store'||!api.state().modal||api.state().tab==='all')return;
    const policy=$('[data-ws-field=changePolicy]',dialog);if(policy&&!['members'].includes(api.state().tab))optionalFields(dialog,'[data-ws-field=changePolicy]','套餐变更与保留配置','product-policy');
    const groups=dialog.querySelectorAll('.ops-section');for(const section of groups){const heading=$(':scope>h3',section);if(heading?.textContent==='展示与发布'&&!section.dataset.dxDisplay){section.dataset.dxDisplay='true';const controls=[...section.querySelectorAll('[data-ws-field]')].filter(el=>['rights','popular','sort'].includes(el.dataset.wsField));if(controls.length){const fields=controls.map(el=>el.closest('.field')||el.closest('label'));const panel=fold('展示文案与排序','product-display',[]);section.append(panel);for(const field of fields.filter(Boolean))panel.lastChild.append(field);}}}
  }
  function compactFields(root){
    if(!root)return;for(const area of root.querySelectorAll('textarea'))if(!area.dataset.dxSized){area.dataset.dxSized='true';const text=area.value||'';if(!area.classList.contains('code')&&!area.hasAttribute('spellcheck')&&text.length<260&&area.rows>3)area.rows=3;}
    for(const control of root.querySelectorAll('input[readonly],textarea[readonly]')){const field=control.closest('.field');if(field)field.classList.add('dx-readonly');}
  }
  function sectionNavigation(root){
    if(!root||window.KaliaDetailPages||root.querySelector(':scope>.dx-section-nav'))return;
    const headingSelector=':scope>h3,:scope>summary,:scope>.detail-section-head h3,:scope>.series-section-head h3';
    const candidates=[...root.querySelectorAll('.ops-section,.detail-section,details.ops-group')].filter(node=>{let parent=node.parentElement;while(parent&&parent!==root){if(parent.matches('.ops-section,.detail-section,details.ops-group'))return false;parent=parent.parentElement;}return !!node.querySelector(headingSelector);});
    if(candidates.length<3)return;const nav=document.createElement('nav');nav.className='dx-section-nav';nav.setAttribute('aria-label','详情分区定位');
    for(const node of candidates){if(!node.id)node.id='dx-section-'+ ++serial;const name=node.querySelector(headingSelector)?.textContent.trim();if(name)nav.insertAdjacentHTML('beforeend',button(e(name),'jump','data-target="'+e(node.id)+'"'));}
    if(nav.childElementCount>=3)root.prepend(nav);
  }
  function decorate(){
    if(decorating||!api||!app)return;decorating=true;
    try{
      measurementEntry();roleLayout();episodeLayout();if(!api.state().modal?.fields)translationChrome();saveLabels();KaliaSourceParity?.decorate();
      const dialog=$('#ws-dialog');if(dialog?.open){productLayout(dialog);compactFields(dialog);if(api.state().modalView!=='center-spec')sectionNavigation($('.ws-modal-body',dialog));}
      sectionNavigation($('#role-section'));sectionNavigation($('#series-episode-inline .aux-body'));compactFields($('#role-section'));compactFields($('#reference-series-editor'));compactFields($('#main'));
      const main=$('#main');if(main&&api.state().id==='mail'&&api.state().tab==='templates')main.querySelector('.ws-settings')?.classList.add('dx-mail-split');
      for(const root of document.querySelectorAll('#main,dialog[open]')){const source=app.source();root.dataset.dxSource=source;}
    }finally{decorating=false;}
  }
  function saveLabels(){
    const state=api.state(),save=$('#ws-config-save');
    if(save){let label='保存当前设置';if(state.id==='tool-settings')label=state.tab==='home'?'保存创作首页':'保存本工具配置';if(state.id==='rules')label='保存当前规则组';if(state.id==='mail')label=state.tab==='templates'?'保存当前语言模板':state.tab==='smtp'?'保存发信连接':'保存测试设置';if(state.id==='payments')label='保存收银台配置';if(state.id==='discovery')label='保存当前展示区块';if(state.id==='translation')label='保存翻译服务配置';if(save.textContent!==label)save.textContent=label;}
    const dialog=$('#ws-dialog');if(!dialog?.open)return;const scope=$('.modal-foot>.wf-save-scope',dialog),saveRow=$('[data-ws-action=save-row]',dialog);
    const text=(node,value)=>{if(node&&node.textContent!==value)node.textContent=value;};
    if(state.modalView==='translation')text(saveRow,'保存当前语言译文');if(state.id==='jobs'&&state.tab==='controls')text(saveRow,'保存联调账号');
    if(state.modalView==='tool-option')text(scope,'应用后仍需保存本工具');
    if(state.id==='store')text(scope,'仅保存当前商品');
    if(state.id==='templates')text(scope,'仅保存当前模板');
  }
  function savedRecord(row,isNew){
    const state=api.state();if(state.id!=='assets'||!isNew)return;
    state.filters={...state.filters,source:row.source};if(state.filters.usage&&state.filters.usage!=='全部用途'&&state.filters.usage!==row.usage)state.filters.usage=row.usage;state.search='';state.page=1;
    return '素材已保存，已切换到对应来源。';
  }
  document.addEventListener('toggle',event=>{if(event.target.dataset?.dxFold)expanded.set(event.target.dataset.dxFold,event.target.open);},true);
  document.addEventListener('click',event=>{
    const target=event.target.closest('[data-dx-action]');if(!target)return;event.preventDefault();event.stopImmediatePropagation();const action=target.dataset.dxAction;
    if(action==='measurement')openMeasurement();if(action==='measurement-close')closeMeasurement();
    if(action==='legacy-price'&&C.canFeature('pricing')){const record=WF.rows(api.db(),'pricing','specs').find(row=>row.id===route().searchParams.get('legacyPriceId'));if(record)app.showAux('保留的旧计费记录','<div class="dx-scope">先核对规格关联，再调整价格。</div><dl class="ws-pairs">'+[['name','名称'],['model','模型'],['specId','原规格关联'],['price','金币售价'],['cost','成本上限 / USD'],['daily','每日免费'],['status','销售状态']].map(([key,label])=>'<div><dt>'+label+'</dt><dd>'+e(record[key]??'未配置')+'</dd></div>').join('')+'</dl>');}
    if(action==='translation-create')createTranslation();if(action==='translation-close')api.closeModal();
    if(action==='translation-version'){const key=route().searchParams.get('entity')||api.state().modal?.entityKey;if(key)app.navigate(translationAddress(key,target.dataset.version));}
    if(action==='jump'){const section=document.getElementById(target.dataset.target);if(!section)return;for(let node=section;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;section.scrollIntoView({block:'start',behavior:'auto'});section.tabIndex=-1;section.focus({preventScroll:true});}
  },true);
  for(const type of ['input','change'])document.addEventListener(type,event=>{
    const el=event.target;if(el.dataset.wsScope==='measurement'&&measure){event.stopImmediatePropagation();measure.value=el.value===''?null:Number(el.value);$('#dx-measure-save').disabled=!C.canFeature('pricing','edit')||eq(measure.value,measure.original);el.removeAttribute('aria-invalid');return;}
    if(type==='change'){if(el.dataset.wsField==='language'&&api?.state().id==='translation'&&route().searchParams.has('entity'))queueMicrotask(()=>api.host.setQuery({language:el.value}));queueMicrotask(()=>{if(app)decorate();});}
  },true);
  document.addEventListener('submit',event=>{if(event.target.id==='series-episode-form')$('#episode-error')?.removeAttribute('data-dx-shown');if(event.target.id==='dx-measure-form'){event.preventDefault();event.stopImmediatePropagation();saveMeasurement();}},true);
  return {decorate,translationRoute,openTranslationContext,resolveSource,translationAddress,savedRecord,refreshCachedTranslation,dirty:()=>!!(measure&&!eq(measure.value,measure.original)),discardTransient:()=>{measure=null;$('#dx-measure-dialog')?.close();}};
})();
