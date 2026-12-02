// Shared workspaces retain the original feature IDs, records and independent save scopes.
window.KaliaCenters=(()=>{
  'use strict';
  const N=KaliaNavigation,D=KaliaWorkspaceData,C=KaliaConfiguration,R=KaliaRestoration,WF=KaliaWorkflow,WD=KaliaWorkspaceDetails;
  const cp=x=>x==null?x:JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),$=(s,r=document)=>r.querySelector(s);
  const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const definitions=[
    ['overview','经营概览',['overview']],['discovery','发现页编排',['discovery']],['characters','角色中心',['characters']],['series','剧集与单集',['series']],['assets','素材库',['assets']],
    ['creation','创作配置',['tools']],['functions','AI业务设置',['functions']],['model-center','模型与计费',['providers','pricing']],['jobs','AI任务记录',['jobs']],['translation','多语言内容',['translation']],
    ['store','商品管理',['store']],['trade','交易与对账',['orders','revenue']],['payments','支付配置',['payments']],['users','用户中心',['users','behaviors']],['support','在线客服',['support']],
    ['analytics','分析中心',['activity','transactions','generation-cost','publication','acquisition']],['flows','流程日志',['order-logs','upload-logs','ai-logs','work-logs','chat-logs']],
    ['rules','全站规则',['rules']],['access','账号与权限',['admins','roles']],['mail','邮件设置',['mail']],['audit','操作审计',['audit']]
  ];
  N.workspaces=definitions.map(([id,label,features])=>{const original=N.items.find(x=>x.id===features[0]);return {...original,id,label,features,route:id==='model-center'?'#/workspace?module=providers&tab=specs':original.route,aliases:[...new Set(features.flatMap(id=>{const item=N.items.find(x=>x.id===id);return [item.label,...(item.aliases||[])];}))]};});
  N.workspaceGroups=N.groups.map(g=>({...g,items:N.workspaces.filter(w=>w.groupId===g.id)}));
  const sourceId=url=>{const u=new URL(String(url||location.hash).replace(/^#/,''),'https://prototype.invalid/'),p=u.pathname.replace(/^\//,'');return p==='workspace'?u.searchParams.get('module')||'overview':p;};
  const workspaceFor=id=>N.workspaces.find(w=>w.features.includes(['templates','tool-settings'].includes(id)?'tools':id==='content-tags'?'characters':id))||N.workspaces[0];
  let api,app,scoping=false,restoring=false,contextBuild=false,previewRole=null;const snapshots=new Map(),frames=[];
  function canFeature(id,action='view'){if(!previewRole)return true;return (previewRole.permissions||[]).includes(id)&&(action==='view'||(previewRole.actionPermissions?.[id]||['view']).includes(action));}
  function visibleWorkspaces(){return N.workspaces.filter(w=>w.features.some(id=>canFeature(id)));}
  function visibleGroups(){return N.workspaceGroups.map(g=>({...g,items:g.items.filter(w=>w.features.some(id=>canFeature(id)))}));}
  function currentFeature(){const source=currentSource(),u=new URL(location.hash.slice(1),'https://prototype.invalid/');return source==='providers'&&u.searchParams.get('pane')==='pricing'?'pricing':source;}
  function allowedCurrent(){const source=currentSource(),params=new URL(location.hash.slice(1),'https://prototype.invalid/').searchParams;if(source==='map')return true;if(source==='providers'&&params.get('tab')==='specs')return params.get('pane')==='pricing'?canFeature('pricing'):canFeature('providers')||canFeature('pricing');return canFeature(['templates','tool-settings'].includes(source)?'tools':source==='content-tags'?'characters':source);}
  const init=R.init;R.init=ctx=>{api=ctx;try{if(!localStorage.getItem('kalia-centers-backup-20261201'))localStorage.setItem('kalia-centers-backup-20261201',JSON.stringify(Object.fromEntries(['kalia-workspaces-v1','kalia-design-prototype-v1','kalia-series-prototype-v1'].map(k=>[k,localStorage.getItem(k)]))));}catch{}init(ctx);};
  function currentSource(){return app?app.source():sourceId(location.hash);}
  function navItem(id){return workspaceFor(id);}
  function normalize(url){if(url.pathname==='/workspace'&&url.searchParams.get('module')==='pricing'){const id=url.searchParams.get('detail'),price=id&&api?WF.rows(api.db(),'pricing','specs').find(row=>row.id===id):null;if(price){const definition=C.allSpecs(api.db()).find(row=>row.specId===price.specId);if(definition)url.searchParams.set('detail',definition.id);else{url.searchParams.set('legacyPriceId',price.id);url.searchParams.delete('detail');}}url.searchParams.set('module','providers');url.searchParams.set('tab','specs');url.searchParams.set('pane','pricing');}return url;}
  function scopeKey(s){return [s.id,s.tab,s.sub,...(s.id==='translation'?[s.translationEntity||'',s.translationVersion||'']:[])].join('|');}
  function capture(){if(!api||!api.state().id)return;const source=currentSource(),s=api.state();if(s.id!==source&&!(source==='tools'&&['templates','tool-settings'].includes(s.id)))return;const snap=api.snapshot();snap.center=workspaceFor(api.state().id).id;snap.pending=api.dirty();snapshots.set(scopeKey(api.state()),snap);}
  function resume(params){const s=api.state(),snap=snapshots.get(scopeKey(s));if(!snap)return false;api.restoreSnapshot(snap,params);window.KaliaDetailExperience?.refreshCachedTranslation(params,snap);return true;}
  function prepareNavigation(route){if(!api)return false;const same=workspaceFor(currentSource()).id===workspaceFor(sourceId(route)).id;
    if(same&&api.canSuspend()&&!app.localDirty()&&!frames.length){capture();return true;}return false;}
  function parkedDirty(){const center=workspaceFor(currentSource()).id,now=api?.state();return [...snapshots.entries()].some(([key,s])=>s.center===center&&s.pending&&(!now||key!==scopeKey(now)));}
  function discard(){const center=workspaceFor(currentSource()).id;for(const [key,s]of snapshots)if(s.center===center)snapshots.delete(key);}
  const destinations={
    'model-center':[['服务商','providers','providers'],['模型','providers','models'],['规格与价格','providers','specs']],
    users:[['用户列表','users'],['全站活动记录','behaviors']],trade:[['订单处理','orders'],['收款汇总','revenue']],access:[['管理员','admins'],['权限角色','roles']],
    analytics:[['用户与活跃','activity'],['支付分析','transactions'],['创作与AI成本','generation-cost'],['内容发布','publication'],['投放与归因','acquisition']],
    flows:[['订单','order-logs'],['上传','upload-logs'],['AI任务','ai-logs'],['作品','work-logs'],['聊天与直播','chat-logs']]
  };
  const specView=D.pages.providers.tabs.find(t=>t.id==='specs'),priceView=D.pages.pricing.tabs[0];
  specView.columns=[{key:'name',label:'规格名称'},{key:'model',label:'所属模型'},{key:'duration',label:'时长 / 秒'},{key:'resolution',label:'分辨率'},{key:'price',label:'金币售价'},{key:'salesStatus',label:'销售状态'},{key:'status',label:'生成状态'}];
  const fullSpecColumns=specView.columns;Object.defineProperty(specView,'columns',{configurable:true,enumerable:true,get:()=>canFeature('pricing')?fullSpecColumns:fullSpecColumns.filter(column=>!['price','salesStatus'].includes(column.key))});
  specView.filters=[D.sel('capability','模型能力',['全部能力','文本','图片生成','图片编辑','换脸','视频生成']),D.sel('salesStatus','销售状态',['全部状态','在售','暂停','未发布'])];
  const fullSpecFilters=specView.filters;Object.defineProperty(specView,'filters',{configurable:true,enumerable:true,get:()=>canFeature('pricing')?fullSpecFilters:fullSpecFilters.filter(field=>field.key!=='salesStatus')});
  const templateViews=D.pages.templates.tabs.slice(),directoryNames={face:'换脸模板',couple:'情侣模板',mix:'混剪素材'};
  D.pages.templates.tabs.unshift({...cp(templateViews[0]),id:'all',label:'全部模板',rows:[],filters:[D.sel('directory','所属目录',['全部目录',...Object.values(directoryNames)]),...cp(templateViews[0].filters)]});
  const productViews=D.pages.store.tabs.filter(view=>view.id!=='settings'),productTypes=Object.fromEntries(productViews.map(view=>[view.id,view.label]));
  D.pages.store.tabs.unshift({...cp(productViews[0]),id:'all',label:'全部商品',rows:[],columns:[{key:'productType',label:'商品类型'},...cp(productViews[0].columns)],filters:[D.sel('productType','商品类型',['全部类型',...Object.values(productTypes)]),D.sel('status','发布状态',['全部状态','已上线','草稿','已下线'])],reorder:false,addLabel:'新增商品'});
  WD.templateMedia=row=>{
    if(api?.state().id!=='templates'||api.state().modalTab!==2)return '';const keys=mediaKeys(row);
    return '<section class="detail-section full"><h3>素材与预览</h3>'+keys.map(key=>'<div class="center-media-summary"><div><b>'+mediaName(key)+'</b><span>'+e(row.mediaFiles?.[key]?.name||row[key]||'未选择素材')+'</span></div><button type="button" class="button small" data-center-action="template-media" data-key="'+key+'">编辑素材</button></div>').join('')+'</section>';
  };
  function urlFor(source,tab){return source==='orders'?'#/orders':'#/workspace?module='+source+(tab?'&tab='+tab:'');}
  function decorate(){const main=$('#main');if(!main||scoping||restoring)return;const source=currentSource(),center=workspaceFor(source),s=api?.state();
    main.dataset.center=center.id;let head=$(':scope>.page-head',main)||$('.ref-tools-directory .page-head',main);
    if(head&&!head.dataset.centered){const h=$('h1',head);if(h)h.textContent=source==='content-tags'?'内容分类与标签':source==='tool-settings'&&s?.tab==='home'?'创作首页':center.label;head.dataset.centered='true';}
    if(destinations[center.id]&&!$(':scope>.center-tabs',main)){
      const nav=document.createElement('nav');nav.className='center-tabs';nav.setAttribute('aria-label',center.label+'任务');nav.innerHTML=destinations[center.id].filter(([,id,tab])=>canFeature(id)||id==='providers'&&tab==='specs'&&canFeature('pricing')).map(([label,id,tab])=>{const route=urlFor(id,tab)+(id==='providers'&&tab==='specs'&&!canFeature('providers')?'&pane=pricing':'');return '<a role="tab" class="'+(source===id&&(!tab||s?.tab===tab)?'active':'')+'" aria-selected="'+(source===id&&(!tab||s?.tab===tab))+'" href="'+route+'" data-route="'+route+'" data-center-source="'+id+'">'+label+'</a>';}).join('');(head||main.firstChild)?.after(nav);
    }
    if(center.id==='model-center')for(const node of main.querySelectorAll(':scope>.ws-tabs'))node.hidden=true;
    if(center.id==='flows')main.querySelector('[aria-label="流程日志业务"]')?.remove();
    if(source==='store'&&s?.tab==='all')main.querySelector('.ref-product-types')?.remove();
    if(api&&s?.id===source&&!scoping&&!restoring){const snap=api.snapshot();snap.center=center.id;snap.pending=api.dirty();snapshots.set(scopeKey(s),snap);}
    decorateDetails();
    enforcePreview();
  }
  function decorateDetails(){const modal=$('#ws-dialog');if(modal?.open){modal.classList.toggle('center-record-drawer',['user','work','chat','unlock','gift','job','timeline','translation'].includes(api?.state().modalView));if(frames.length&&!$('.center-origin',modal)){const badge=document.createElement('span');badge.className='center-origin';badge.textContent='来自 '+frames.at(-1).parentTitle;$('.modal-head',modal)?.append(badge);}}if($('#center-media-dialog')?.open)renderMedia();enforcePreview();}
  function initApp(host){app=host;document.addEventListener('click',click,true);document.addEventListener('input',input,true);document.addEventListener('change',input,true);document.addEventListener('input',()=>{if(api?.state().modalView==='center-spec')updateSpecButton();});document.addEventListener('change',()=>{if(api?.state().modalView==='center-spec')updateSpecButton();});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&frames.length&&!document.querySelector('dialog[open]')){event.preventDefault();closeContext();}},true);}
  function title(){let source=N.items.find(x=>x.id===currentSource());const center=workspaceFor(currentSource());if(currentSource()==='providers'&&new URL(location.hash.slice(1),'https://prototype.invalid').searchParams.get('pane')==='pricing')source=N.items.find(x=>x.id==='pricing');return (source&&source.label!==center.label?source.label+' · ':'')+center.label+' · Kalia 交互原型';}
  // Context and common editors are attached below; this keeps the old rendering paths available.
  function click(event){const tier=event.target.closest('[data-ops-action=tier-media]');if(tier){event.preventDefault();event.stopImmediatePropagation();openMedia(tier.dataset.key);return;}
    const product=event.target.closest('[data-ws-action]');if(api?.state().id==='store'&&api.state().tab==='all'&&product&&['row','new'].includes(product.dataset.wsAction)){event.preventDefault();event.stopImmediatePropagation();if(product.dataset.wsAction==='new')app.showAux('新增商品','<label class="fc-control">商品类型<select id="center-new-product-type">'+Object.entries(productTypes).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')+'</select></label><button type="button" class="button primary" data-center-action="product-create">继续编辑</button>');else{const row=productRows().find(row=>row.id===product.dataset.id);if(row)openContext('#/workspace?module=store&tab='+row._directory+'&detail='+encodeURIComponent(row._recordId));}return;}
    const s=api?.state(),aggregate=event.target.closest('[data-ws-action]');if(s?.id==='templates'&&s.tab==='all'&&aggregate&&['row','template-media','new','remove','move'].includes(aggregate.dataset.wsAction)){
      event.preventDefault();event.stopImmediatePropagation();const action=aggregate.dataset.wsAction;if(action==='new'){app.showAux('新增模板','<label class="fc-control">所属目录<select id="center-new-template-directory">'+Object.entries(directoryNames).map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')+'</select></label><button type="button" class="button primary" data-center-action="template-create">继续编辑</button>');}
      else if(action==='remove')removeTemplate(aggregate.dataset.id);else if(action==='move')moveTemplate(aggregate.dataset.id,Number(aggregate.dataset.direction));else{const row=templateRows().find(r=>r.id===aggregate.dataset.id);if(row)openContext('#/workspace?module=templates&tab='+row._directory+'&detail='+encodeURIComponent(row._recordId)+(action==='template-media'?'&editorTab=media':''));}return;
    }
    const logButton=event.target.closest('[data-action=order-log]');if(logButton){event.preventDefault();event.stopImmediatePropagation();const id=app.snapshot().orderId;if(id)openContext('#/workspace?module=order-logs&detail='+encodeURIComponent('linked-order-'+id));return;}
    const link=event.target.closest('[data-route]');if(link?.matches('.series-back')){event.preventDefault();event.stopImmediatePropagation();if(frames.length)closeContext();else app.navigate(link.dataset.route);return;}if(link&&link.closest('dialog,.ws-support-context,.wf-context-links,.ws-reference-list')&&!link.closest('#confirm-dialog')){event.preventDefault();event.stopImmediatePropagation();openContext(contextRoute(link));return;}
    const orderUser=event.target.closest('[data-action=order-user]');if(orderUser){event.preventDefault();event.stopImmediatePropagation();const order=KaliaData.orders.find(x=>x.id===app.snapshot().orderId);if(order)openContext(WF.userRoute(api.db(),order));return;}
    const target=event.target.closest('[data-center-action]');if(!target)return;const action=target.dataset.centerAction;event.preventDefault();event.stopImmediatePropagation();
    if(action==='context-close')closeContext();
    if(action==='spec-tab'){if(!canFeature(target.dataset.tab==='pricing'?'pricing':'providers')){app.toast('当前预览角色没有此分区的查看权限。');return;}api.state().specTab=target.dataset.tab;renderSpec();}
    if(action==='template-create'){const directory=$('#center-new-template-directory').value;$('#aux-dialog').close();openContext('#/workspace?module=templates&tab='+directory+'&create=1');}
    if(action==='product-create'){const type=$('#center-new-product-type').value;$('#aux-dialog').close();openContext('#/workspace?module=store&tab='+type+'&create=1');}
    if(action==='template-media')openMedia(target.dataset.key);
    if(action==='media-done')$('#center-media-dialog').close();
    if(action==='media-preview')$('#center-media-preview').innerHTML='<img class="detail-preview" src="assets/media-placeholder.svg" alt="媒体预览占位">';
    if(action==='preview-role'){if(frames.length){app.toast('请从账号与权限工作区开启角色预览。');return;}if(api.dirty()){app.toast('请先保存当前权限角色，再进入权限预览。');return;}previewRole=cp(api.state().modal);for(const d of document.querySelectorAll('dialog[open]'))d.close();const first=N.items.find(x=>canFeature(x.id));app.direct(first?.route||'#/workspace?module=overview');}
    if(action==='preview-exit'){previewRole=null;app.direct('#/workspace?module=roles');}
  }
  function contextRoute(link){const route=link.dataset.route,u=new URL(route.slice(1),'https://prototype.invalid/');if(u.searchParams.get('module')!=='translation')return route;
    const resolved=window.KaliaDetailExperience?.translationRoute(link);if(resolved)return resolved;
    let key;if(link.closest('#editor-dialog'))key='role:'+app.snapshot().roleDraft?.id;else if(link.closest('#reference-series-editor'))key='series:'+app.series.snapshot().id;else if(link.closest('#ws-dialog')&&api.state().id==='store')key='product:'+api.state().tab+':'+api.state().modal?.id;
    const explicit={'role:celia':'content-2','series:city':'content-1','product:members:members-1':'content-3'},record=WF.rows(api.db(),'translation','content').find(r=>r.id===explicit[key]);
    if(record){u.searchParams.set('detail',record.id);u.searchParams.delete('query');u.searchParams.set('entity',key);}return '#'+u.pathname+u.search;
  }
  function input(event){const el=event.target,s=api?.state();if(s?.id==='templates'&&$('#center-media-dialog')?.open&&el.dataset.wsScope==='modal'&&event.type==='change')queueMicrotask(()=>api.renderModal());if(!s||s.modalView!=='center-spec'||el.dataset.wsScope!=='csprice')return;
    if(el.type==='checkbox'&&event.type!=='change'||el.tagName==='SELECT'&&event.type!=='change'||el.type!=='checkbox'&&el.tagName!=='SELECT'&&event.type!=='input')return;
    s.specPriceDraft[el.dataset.wsField]=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''?null:Number(el.value)):el.value;
    event.stopImmediatePropagation();const summary=$('#center-price-summary');if(summary)summary.textContent=priceSummary(s.specPriceDraft);updateSpecButton();
  }
  let contextSerial=0;
  function suspendDialogs(){return [...document.querySelectorAll('dialog[open]')].map(dialog=>{const fragment=document.createDocumentFragment();while(dialog.firstChild)fragment.append(dialog.firstChild);const result={dialog,fragment,className:dialog.className};dialog.close();return result;});}
  function setupChild(frame,route){const root=$('#app'),fragment=document.createDocumentFragment();while(root.firstChild)fragment.append(root.firstChild);contextBuild=true;
    try{app.direct(route);const child=$('#main');frame.child=child;frame.owners=[...document.querySelectorAll('dialog[open]')];root.replaceChildren(fragment);root.inert=true;
      frame.panel.querySelector('.center-context-content')?.remove();const holder=document.createElement('div');holder.className='center-context-content';holder.append(child);frame.panel.append(holder);frame.panel.querySelector('h2').textContent=workspaceFor(currentSource()).label;
      for(const dialog of frame.owners){dialog.classList.add('center-context-native');if(!dialog.dataset.centerCloseListener){dialog.dataset.centerCloseListener='true';dialog.addEventListener('close',()=>{const active=frames.at(-1);if(!contextBuild&&!restoring&&!dialog.open&&active?.owners.includes(dialog))closeContext(true);});}}
      decorate();if(!frame.owners.length)frame.panel.querySelector('[data-center-action=context-close]').focus();
    }finally{contextBuild=false;}
  }
  function openContext(route){if(!api||!app)return;const source=sourceId(route),feature=['templates','tool-settings'].includes(source)?'tools':source==='content-tags'?'characters':source;if(!canFeature(feature)&&!(feature==='providers'&&canFeature('pricing'))){app.toast('当前预览角色没有该功能的查看权限。');return;}const confirm=$('#confirm-dialog');if(confirm?.open)return;
    if(!api.canSuspend()||app.role.dirty()){api.host.toast('请先应用或取消当前子编辑，再打开关联详情。');return;}
    const parent=$('#main');if(!parent)return;contextBuild=true;const frame={id:++contextSerial,parent,parentId:parent.id,parentTitle:workspaceFor(currentSource()).label,app:app.snapshot(),workspace:api.snapshot(),series:app.series.snapshot(),role:app.role.snapshot(),dialogs:suspendDialogs(),bodyClass:document.body.className,title:document.title,focus:document.activeElement,scroll:window.scrollY};
    frame.ids=[parent,...parent.querySelectorAll('[id]')].filter(x=>x.id).map(el=>({el,id:el.id}));for(const x of frame.ids)x.el.id='center-background-'+frame.id+'-'+x.id;parent.id='center-parent-'+frame.id;parent.inert=true;const ancestor=parent.closest('.center-context');if(ancestor)ancestor.inert=true;
    const overlay=document.createElement('div');overlay.className='center-context';overlay.style.zIndex=String(900+frames.length);overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','关联业务详情');overlay.innerHTML='<section class="center-context-panel"><header class="center-context-head"><h2>关联详情</h2><button type="button" class="button small" data-center-action="context-close">返回'+e(frame.parentTitle)+'</button></header></section>';
    frame.overlay=overlay;frame.panel=$('.center-context-panel',overlay);frames.push(frame);document.body.append(overlay);setupChild(frame,route);contextBuild=false;
  }
  function closeContext(force=false){if(contextBuild||restoring||!frames.length)return;const frame=frames.at(-1);if(!force&&(api.dirty()||app.localDirty()||window.KaliaDetailExperience?.dirty())){api.host.showConfirm('放弃当前详情未保存的修改？','返回后保留上一层的草稿和查询位置。',()=>closeContext(true),'放弃并返回');return;}
    restoring=true;contextBuild=true;
    try{window.KaliaDetailExperience?.discardTransient();for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();api.discardTransient();frame.overlay.remove();frames.pop();for(const x of frame.ids)x.el.id=x.id;frame.parent.id='main';frame.parent.inert=false;
      api.restoreSnapshot(frame.workspace,null,true);app.series.restore(frame.series);app.role.restore(frame.role);app.restore(frame.app);document.body.className=frame.bodyClass;document.title=frame.title;
      for(const saved of frame.dialogs){saved.dialog.replaceChildren(saved.fragment);saved.dialog.className=saved.className;if(!saved.dialog.open)saved.dialog.showModal();}
      const parentOverlay=frame.parent.closest('.center-context');if(parentOverlay)parentOverlay.inert=false;$('#app').inert=!!frames.length;
      // Refresh changed read-only summaries without recreating a reply form or draft inputs.
      KaliaOperations.afterPage();if(api.state().modalView==='user'&&frame.dialogs.some(saved=>saved.dialog.id==='ws-dialog')){const latest=api.rowsFor().find(row=>row.id===api.state().modal?.id);if(latest&&!eq(latest,api.state().modal)){api.state().modal=cp(latest);api.state().modalOriginal=cp(latest);api.renderModal();}}if(!api.dirty()&&['templates','store'].includes(api.state().id)&&api.state().tab==='all')api.renderPage();
      window.scrollTo(0,frame.scroll);if(frame.focus?.isConnected)frame.focus.focus({preventScroll:true});
    }finally{contextBuild=false;restoring=false;}
    window.KaliaReferenceLayout?.refresh();
  }
  // Explicit synthetic associations demonstrate related views without matching records by display name.
  const baseRows=WF.rows;
  function linkedRows(id,tab,rows,db){const additions=[];
    if(id==='order-logs')for(const order of KaliaData.orders){const status=order.status,closed=status==='closed',labels={completed:'已完成',processing:'权益处理中',pending:'待支付',closed:'已关闭'};
      const steps=closed?['订单创建','支付窗口结束','订单关闭']:D.pages['order-logs'].steps;
      const nodeStates=closed||status==='completed'?steps.map(()=> '完成'):status==='processing'?steps.map((_,i)=>i===steps.length-1?'进行中':'完成'):steps.map((_,i)=>i===0?'完成':i===1?'等待支付':'未执行');
      additions.push({id:'linked-order-'+order.id,name:'订单流程 · '+order.id,time:order.created,user:order.user,uid:order.uid,object:order.id,duration:steps.length+'步',status:status==='completed'||closed?'成功':'进行中',failed:'—',steps,nodeStates,businessState:labels[status]||status,request:JSON.stringify({order:order.id,currency:'INR'}),response:JSON.stringify({received:order.received,entitlement:order.status==='completed'?'fulfilled':order.status==='processing'?'processing':'not_issued'})});}
    if(id==='ai-logs')for(const job of baseRows(db,'jobs','recent').filter(x=>['recent-1','recent-2','recent-3'].includes(x.id))){const known={'recent-1':'DEMO-U01','recent-2':'DEMO-U02','recent-3':'DEMO-U03'},steps=D.pages['ai-logs'].steps,failure=job.status==='失败',queued=job.status==='排队';
      additions.push({id:'linked-job-'+job.id,name:'生成流程 · '+job.name,time:'2026-12-01 10:30',user:job.user,uid:known[job.id],object:job.name.split(' · ')[0],jobRef:job.id,duration:steps.length+'步',status:failure?'失败':queued?'进行中':'成功',failed:failure?'上游生成':'—',steps,nodeStates:steps.map((_,i)=>failure?(i<2?'完成':i===2?'失败':'未执行'):queued?(i===0?'等待派发':'未执行'):'完成'),businessState:job.status,request:JSON.stringify({task:job.id,model:job.model,spec:job.spec}),response:JSON.stringify({status:job.status,failure:job.failure,wallet:job.wallet})});}
    if(id==='behaviors'&&tab==='works'){const job=baseRows(db,'jobs','recent').find(x=>x.id==='recent-1');if(job&&job.status==='成功')additions.push({id:'linked-work-recent-1',name:'自定义视频成果',user:job.user,uid:'DEMO-U01',jobRef:job.id,input:'参考素材（占位）',cover:'assets/media-placeholder.svg',feature:'自定义视频',price:100,status:'生成成功',created:'2026-12-01 10:30'});}
    return [...rows,...additions.filter(x=>!rows.some(r=>r.id===x.id))];
  }
  WF.rows=(db,id,tab)=>linkedRows(id,tab,baseRows(db,id,tab),db);
  WF.related=(db,row)=>{const user=WF.userRoute(db,row),jobId=row.jobRef||(['recent-1','recent-2','recent-3'].includes(row.id)?row.id:null);return '<div class="actions"><a class="button small" data-route="'+e(user)+'" href="'+e(user)+'">查看用户</a>'+(jobId?'<a class="button small" data-route="#/workspace?module=ai-logs&detail=linked-job-'+jobId+'" href="#/workspace?module=ai-logs&detail=linked-job-'+jobId+'">查看生成流程</a>':'')+(jobId==='recent-1'?'<a class="button small" data-route="#/workspace?module=behaviors&tab=works&detail=linked-work-recent-1" href="#/workspace?module=behaviors&tab=works&detail=linked-work-recent-1">查看关联作品</a>':'')+'</div>';};
  function handleNavigation(route){if(!frames.length||contextBuild)return false;const proceed=()=>{api.discardTransient();app.series.discard();const frame=frames.at(-1);frame.child?.remove();setupChild(frame,route);};
    if(api.dirty()||app.localDirty())api.host.showConfirm('放弃当前详情未保存的修改？','上一层页面和草稿继续保留。',proceed,'放弃修改');else proceed();return true;
  }
  function handleHistory(){if(!frames.length||contextBuild)return false;history.replaceState(null,'',app.hash());closeContext();return true;}
  function specRows(){if(!api)return null;if(!canFeature('pricing'))delete api.state().filters.salesStatus;return C.allSpecs(api.db()).map(spec=>{const price=C.priceFor(spec.name,spec.model,api.db());return {...spec,...(canFeature('pricing')?{price:price?.price??null,cost:price?.cost??null,salesStatus:price?.status==='已启用'?'未发布':price?.status||'未发布'}:{}),capability:C.model(spec.model,api.db())?.capability};});}
  function openSpec(id,isNew=false){if(!api)return false;const s=api.state();if(s.id!=='providers'||s.tab!=='specs')return false;let definition=isNew?null:C.allSpecs(api.db()).find(x=>x.id===id||x.specId===id);const prices=WF.rows(api.db(),'pricing','specs');
    if(!definition&&!isNew){const price=prices.find(x=>x.id===id);definition=C.allSpecs(api.db()).find(x=>x.specId===price?.specId);}if(!definition&&!isNew)return false;
    const defaults=Object.fromEntries(specView.fields.map(f=>[f.key,cp(f.value)]));
    definition=isNew?{...defaults,id:'definition-'+Date.now(),new:true}:{...defaults,...definition};
    const price=prices.find(x=>x.specId===definition.specId)||{id:'price-definition-'+definition.id,specId:definition.specId||definition.id,name:definition.name,model:definition.model,price:null,cost:null,daily:0,memberOnly:false,freeOnly:false,status:'未发布',reason:''};
    s.modal=cp(definition);s.modalOriginal=cp(definition);s.modalView='center-spec';s.specPriceDraft=cp(price);s.specPriceOriginal=cp(price);s.specTab=!canFeature('providers')||canFeature('pricing')&&new URL(location.hash.slice(1),'https://prototype.invalid').searchParams.get('pane')==='pricing'?'pricing':'generation';s.specError='';api.host.setQuery({detail:isNew?null:definition.id,legacyPriceId:null});renderSpec();return true;
  }
  const specCore=new Set(['name','model','duration','resolution','ratio','status','generationParameters','parameters']);
  function specFields(){return C.fieldsFor(specView,api.state().modal,'providers',api.db());}
  function renderSpec(){if(!api||api.state().modalView!=='center-spec')return false;const s=api.state(),row=s.modal,price=s.specPriceDraft,fields=specFields(),tab=s.specTab||'generation';
    const draw=f=>api.field(f,row[f.key]??f.value,'modal'),section=(title,html)=>'<section class="center-section"><h3>'+title+'</h3><div class="form-grid">'+html+'</div></section>';
    let body='<div class="center-status-grid"><b>'+e(row.model||'未选择模型')+'</b><span>生成：'+e(row.status||'未配置')+'</span>'+(canFeature('pricing')?'<span>销售：'+e(price.status)+'</span>':'')+'</div>';
    if(tab==='generation'){body+=section('规格与输出',fields.filter(f=>['name','model','duration','resolution','ratio','status'].includes(f.key)).map(draw).join(''));body+=fields.filter(f=>f.key==='generationParameters').map(draw).join('');const raw=fields.find(f=>f.key==='parameters');if(raw)body+='<details class="ops-group"><summary>兼容参数 JSON</summary><div class="form-grid">'+draw(raw)+'</div></details>';body+=KaliaOperations.parameterPanel(row);}
    if(tab==='runtime'){const runtime=fields.filter(f=>!specCore.has(f.key));body+=section('输入与响应限制',runtime.filter(f=>!f.key.startsWith('delivery')).map(draw).join(''))+section('成果交付限制',runtime.filter(f=>f.key.startsWith('delivery')).map(draw).join(''));}
    if(tab==='pricing'){
      body+='<div class="ops-reference">计费对象：'+e(s.modalOriginal.name||'请先保存新规格')+' · '+e(s.modalOriginal.model||'未选择模型')+'</div>';
      const pf=C.fieldsFor(priceView,price,'pricing',api.db()),pd=f=>api.field(f,price[f.key]??f.value,'csprice');
      body+=section('金币售价与使用条件',pf.filter(f=>!['name','model','cost'].includes(f.key)).map(pd).join(''))+'<details class="ops-group"><summary>成本测算</summary><div class="form-grid">'+pf.filter(f=>f.key==='cost').map(pd).join('')+'</div></details><div id="center-price-summary" class="center-price-summary">'+e(priceSummary(price))+'</div>';
    }
    if(tab==='references'){const refs=C.references(row,'providers',api.db());body+=section('当前引用影响','<div class="full">'+(refs.length?'<ul>'+refs.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>':'当前没有可识别的业务引用')+'</div>');body+='<div class="ops-reference">生成设置与计费设置分别保存。工具或模板的独立设置继续保留。</div>';}
    body='<nav class="center-spec-tabs" role="tablist" aria-label="规格详情分组">'+[['generation','生成设置'],['pricing','价格与使用条件'],['runtime','运行与交付'],['references','引用影响']].map(([id,label])=>'<button type="button" role="tab" aria-selected="'+(tab===id)+'" data-center-action="spec-tab" data-tab="'+id+'">'+label+'</button>').join('')+'</nav><div class="center-spec-content">'+body+'<p id="ws-row-error" class="ws-error" role="alert">'+e(s.specError)+'</p></div>';
    const foot='<span class="wf-save-scope">'+(tab==='pricing'?'仅保存本规格计费设置':'仅保存本规格生成、运行与交付设置')+'</span><div class="actions"><button type="button" class="button" data-ws-action="close-modal">关闭</button>'+(tab!=='references'?'<button type="button" class="button primary" id="center-spec-save" data-ws-action="save-row">'+(tab==='pricing'?'保存计费设置':'保存生成设置')+'</button>':'')+'</div>';
    api.modalShell(row.name||'新增规格',body,foot);$('#ws-dialog').classList.add('center-spec-editor');$('#ws-dialog').classList.remove('center-record-drawer');updateSpecButton();enforcePreview();return true;
  }
  function priceSummary(row){const rate=Number(api.db().configs['pricing:specs:0']?.coinRate)||.01,cost=row.cost;return '金币售价：'+(row.price??'未配置')+' · 每日免费：'+(row.daily??0)+' 次'+(row.memberOnly?' · 免费额度仅限会员':'')+'；'+(cost===null||cost===undefined||cost===''?'成本未配置':Number(row.price)>0?'测算收入 $'+(Number(row.price)*rate).toFixed(3)+' · 成本上限 $'+Number(cost).toFixed(3):'当前售价为0，仍保留免费额度与会员条件');}
  function updateSpecButton(){const s=api.state(),button=$('#center-spec-save');if(button)button.disabled=s.specTab==='pricing'?!!s.modal.new||eq(s.specPriceDraft,s.specPriceOriginal):eq(s.modal,s.modalOriginal);}
  function specError(message,fields){const s=api.state();s.specError=message;const field=fields.find(f=>message.includes(f.label))||fields.find(f=>f.required&&!String((s.specTab==='pricing'?s.specPriceDraft:s.modal)[f.key]??'').trim());if(field&&s.specTab!=='pricing')s.specTab=specCore.has(field.key)?'generation':'runtime';renderSpec();const control=field?$('#ws-'+(s.specTab==='pricing'?'csprice':'modal')+'-'+field.key):null;if(control){for(let x=control.parentElement;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;control.setAttribute('aria-invalid','true');control.focus();control.scrollIntoView({block:'center'});}}
  function saveSpec(){const s=api.state(),pricing=s.specTab==='pricing',before=cp(pricing?s.specPriceOriginal:s.modalOriginal),after=cp(pricing?s.specPriceDraft:s.modal),id=pricing?'pricing':'providers',fields=pricing?C.fieldsFor(priceView,after,'pricing',api.db()):specFields();
    if(!canFeature(pricing?'pricing':'providers','edit')){app.toast('当前预览角色没有此项编辑权限。');return true;}
    if(pricing&&(s.modal.new||s.modal.name!==s.modalOriginal.name||s.modal.model!==s.modalOriginal.model)){specError('请先保存规格名称和所属模型，再保存计费设置。',fields);return true;}
    const error=api.validate(fields,after)||C.rowError(after,id,api.db());if(error){specError(error,fields);return true;}
    const changes=fields.filter(f=>!eq(before[f.key],after[f.key])).map(f=>({label:f.label,old:R.valueText(before[f.key]),new:R.valueText(after[f.key])}));if(!changes.length)return true;
    api.host.showConfirm(pricing?'保存本规格计费设置？':'保存本规格生成设置？',pricing?'只更新本规格的售价、免费条件与成本；保留未保存的生成设置。':'只更新本规格的定义与参数；独立售价和工具例外设置继续保留。',()=>{
      const next=cp(api.db()),key=pricing?'pricing:specs:0':'providers:specs:0',list=cp(WF.rows(next,pricing?'pricing':'providers','specs'));delete after.new;
      if(pricing){after.name=s.modalOriginal.name;after.model=s.modalOriginal.model;after.specId=s.modalOriginal.specId||s.modalOriginal.id;}else after.specId=after.specId||after.id;
      const index=list.findIndex(r=>r.id===after.id);if(index<0)list.push(after);else list[index]=after;next.rows[key]=list;
      if(!pricing){WF.propagateReferences(next,before,after,'providers','specs');if(before.new){const prices=cp(WF.rows(next,'pricing','specs'));if(!prices.some(row=>row.specId===after.specId))prices.push({...cp(s.specPriceOriginal),name:after.name,model:after.model,specId:after.specId,status:'未发布'});next.rows['pricing:specs:0']=prices;}}api.audit(next,pricing?'更新规格计费':'更新规格定义',after.name,JSON.stringify(before),JSON.stringify(after),after.reason||'原型规格维护');
      if(api.commit(next)){if(pricing){s.specPriceDraft=cp(after);s.specPriceOriginal=cp(after);}else{const priceWasDirty=!eq(s.specPriceDraft,s.specPriceOriginal);s.modal=cp(after);s.modalOriginal=cp(after);if(!eq(before.name,after.name)||!eq(before.model,after.model)){s.specPriceDraft.name=after.name;s.specPriceDraft.model=after.model;s.specPriceDraft.specId=after.specId;if(!priceWasDirty)s.specPriceOriginal=cp(s.specPriceDraft);}}
        s.specError='';api.renderPage();renderSpec();api.host.toast(pricing?'本规格计费设置已保存。':'本规格生成设置已保存。');}
    },pricing?'保存计费设置':'保存生成设置',changes);return true;
  }
  function modalDirty(){const s=api?.state();return s?.specPriceDraft&&!eq(s.specPriceDraft,s.specPriceOriginal);}
  function clearModal(){if(api){api.state().specPriceDraft=null;api.state().specPriceOriginal=null;}$('#ws-dialog')?.classList.remove('center-spec-editor');}
  function templateRows(){return templateViews.flatMap(view=>WF.rows(api.db(),'templates',view.id).map(row=>({...cp(row),id:view.id+'/'+row.id,_directory:view.id,_recordId:row.id,directory:directoryNames[view.id]})));}
  function productRows(){return productViews.flatMap(view=>WF.rows(api.db(),'store',view.id).map(row=>({...cp(row),id:view.id+'/'+row.id,_directory:view.id,_recordId:row.id,productType:view.label})));}
  function sourceRecord(uiId){const row=templateRows().find(r=>r.id===uiId);return row?{row,tab:row._directory,id:row._recordId}:null;}
  function applyTemplateChanges(items,action,reason){const next=cp(api.db()),changes=[];for(const item of items){const ref=sourceRecord(item.id);if(!ref)continue;const key='templates:'+ref.tab+':0',rows=cp(next.rows[key]||WF.rows(next,'templates',ref.tab)),index=rows.findIndex(r=>r.id===ref.id);if(index<0)continue;const before=cp(rows[index]);
      if(action==='delete')rows.splice(index,1);else if(action==='status')rows[index].status=item.value;else if(action==='visibility')rows[index].hidden=item.value==='从目录隐藏';else if(action==='category')rows[index].category=item.value;else if(action==='usage')rows[index].usage=item.value;else{if(item.cover!==undefined)rows[index].cover=item.cover;if(item.sort!==undefined)rows[index].sort=item.sort;}
      next.rows[key]=rows;changes.push({before,after:rows.find(row=>row.id===ref.id)||null,directory:ref.tab});}
    api.audit(next,action==='import'?'导入模板封面与排序':'批量更新模板',items.length+' 项',JSON.stringify(changes.map(x=>x.before)),JSON.stringify(changes.map(x=>x.after)),reason);return api.commit(next);
  }
  function applyTemplateBulk(task){const state=api.state(),selected=api.rowsFor().filter(row=>task.ids.includes(row.id)),error=KaliaSourceParity.templateBulkError(task,selected);if(error){api.host.toast(error);return false;}const ok=applyTemplateChanges(task.ids.map(id=>({id:state.tab==='all'?id:state.tab+'/'+id,value:task.value})),task.action,task.reason);if(ok){api.discardTransient();$('#wd-dialog').close();api.renderPage();api.host.toast('所选模板已按原目录保存。');}return ok;}
  function applyTemplateImport(items){const ok=applyTemplateChanges(items,'import','导入模板封面与排序');if(ok){api.discardTransient();$('#wd-dialog').close();api.renderPage();api.host.toast('封面与排序已保存到各自目录。');}return ok;}
  function removeTemplate(id){const ref=sourceRecord(id);if(!ref)return;api.host.showConfirm('移除当前模板？',directoryNames[ref.tab]+' / '+ref.row.name,()=>{if(applyTemplateChanges([{id}],'delete','移除模板'))api.renderPage();},'确认移除');}
  function moveTemplate(id,direction){const ref=sourceRecord(id);if(!ref)return;const next=cp(api.db()),rows=cp(WF.rows(next,'templates',ref.tab)),i=rows.findIndex(x=>x.id===ref.id),j=i+direction;if(j<0||j>=rows.length)return;[rows[i],rows[j]]=[rows[j],rows[i]];rows.forEach((r,k)=>r.sort=(k+1)*10);next.rows['templates:'+ref.tab+':0']=rows;api.audit(next,'调整模板目录顺序',ref.row.name,'原顺序','已调整','当前目录内排序');if(api.commit(next))api.renderPage();}
  const mediaName=key=>({cover:'封面',preview:'公开预览',source:'原素材'})[key]||key.slice(6)+'秒原视频';
  function mediaKeys(row){return ['cover','preview','source',...(row.type==='视频'&&row.faceMode==='双人'&&!KaliaFieldCompletion.mixOnly(row)&&!KaliaFieldCompletion.previewOnly(row)?[5,10,15].filter(n=>row['duration'+n]!==false).map(n=>'source'+n):[])];}
  let mediaKey='';
  function openMedia(key){if(!api.state().modal)return;mediaKey=key;let dialog=$('#center-media-dialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='center-media-dialog';dialog.className='center-media-dialog';dialog.setAttribute('aria-label','模板素材编辑');document.body.append(dialog);}renderMedia();if(!dialog.open)dialog.showModal();}
  function renderMedia(){const dialog=$('#center-media-dialog'),row=api.state().modal;if(!dialog||!row||api.state().id!=='templates')return;const key=mediaKey,picker=WF.mediaSelect(row,key).replace('id="ws-modal-'+key+'"','id="center-media-'+key+'"');
    dialog.innerHTML='<div class="modal-head"><h2>'+mediaName(key)+'</h2><button type="button" class="icon-button" data-center-action="media-done" aria-label="完成素材编辑">×</button></div><div class="aux-body"><div class="wf-save-scope">当前模板草稿 · 保存模板后生效</div><section class="center-section"><h3>素材引用</h3><div class="wf-media-choice">'+picker+'</div><p>'+e(row.mediaFiles?.[key]?.name||row[key]||'未选择素材')+'</p><div class="actions"><button type="button" class="button small" data-center-action="media-preview" '+(!row[key]?'disabled':'')+'>预览</button><label class="button small">替换<input class="sr-only" type="file" data-wd-template-file="'+key+'" accept="'+(key==='cover'||row.type==='图片'?'image/*':'video/*')+'"></label><button type="button" class="button small" data-wd-action="template-rename" data-key="'+key+'" '+(!row[key]?'disabled':'')+'>改名</button><button type="button" class="button small" data-wd-action="template-clear" data-key="'+key+'" '+(!row[key]?'disabled':'')+'>移除引用</button></div></section>'+(key==='cover'&&row.type==='视频'?'<button class="button small" type="button" data-wd-action="template-frame" '+(!row.source&&!row.source5?'disabled':'')+'>截取0.2秒帧作为封面</button>':'')+'<div id="center-media-preview"></div></div><div class="modal-foot"><span class="wf-save-scope">应用于当前模板</span><button type="button" class="button primary" data-center-action="media-done">完成</button></div>';KaliaOperations.enhanceMedia(dialog);
  }
  const permissionPreview=WF.permissionPreview;
  WF.permissionPreview=row=>'<div class="center-permission-summary">'+N.workspaces.map(w=>{const allowed=w.features.filter(id=>(row.permissions||[]).includes(id));return '<div class="center-media-summary"><div><b>'+e(w.label)+'</b><span>'+(allowed.length?allowed.map(id=>e(N.items.find(x=>x.id===id).label)).join(' / '):'没有可访问功能')+'</span></div><span class="badge '+(allowed.length?'green':'')+'">'+(allowed.length?'按已授权功能显示':'不可访问')+'</span></div>';}).join('')+'</div><details class="ops-group"><summary>原33项功能与操作权限明细</summary>'+permissionPreview(row)+'</details><button type="button" class="button primary" data-center-action="preview-role">以此角色查看原型</button>';
  function enforcePreview(){if(!app||!previewRole)return;const header=$('.header-right');if(header&&!$('.center-preview-chip',header)){const chip=document.createElement('span');chip.className='center-preview-chip';chip.innerHTML=e(previewRole.name)+' · 权限预览 <button type="button" data-center-action="preview-exit">退出</button>';header.prepend(chip);}
    if(!$('.center-preview-chip',document.querySelector('.center-context-head')||document.createElement('div'))&&frames.length){const head=frames.at(-1).panel.querySelector('.center-context-head'),chip=document.createElement('span');chip.className='center-preview-chip';chip.textContent=previewRole.name+' · 权限预览';head.append(chip);}
    const feature=api?.state().modalView==='center-spec'?(api.state().specTab==='pricing'?'pricing':'providers'):['templates','tool-settings'].includes(currentSource())?'tools':currentFeature();
    for(const root of [$('#main'),...document.querySelectorAll('dialog[open]')].filter(Boolean)){
      for(const control of root.querySelectorAll('[data-ws-scope=config],[data-ws-scope=modal],[data-ws-scope=csprice],[data-role],[data-rd-field],[data-series-field],[data-series-slot],[data-episode-field],[data-ws-permission],[data-wf-permission]'))if(!control.closest('.filters,.fc-user-filter')&&!canFeature(feature,'edit'))control.disabled=true;
      for(const button of root.querySelectorAll('button')){const action=button.dataset.wsAction||button.dataset.wdAction||button.dataset.action||button.dataset.seriesAction;if(!action)continue;let operation;if(['save-row','new','tool-option-new','tool-option-edit','inline-save','save-role','save','new-role','new-episode','user-status','template-clear','template-frame'].includes(action))operation='edit';if(['remove','delete-role','remove-episode','bulk-admin'].includes(action))operation='delete';if(['publish'].includes(action))operation='publish';if(['asset-adjust','membership'].includes(action))operation='adjust';if(['export','export-report','export-orders'].includes(action))operation='export';if(operation&&!canFeature(feature,operation))button.disabled=true;}
      const configSave=$('#ws-config-save',root);if(configSave&&!canFeature(feature,'edit'))configSave.disabled=true;
    }
    if(api?.state().modalView==='center-spec'){for(const tab of document.querySelectorAll('[data-center-action=spec-tab]')){const required=tab.dataset.tab==='pricing'?'pricing':'providers';tab.hidden=!canFeature(required);}if(!canFeature(feature,'edit'))$('#center-spec-save')?.setAttribute('disabled','');}
  }
  return {initApp,navItem,workspaceFor,normalize,prepareNavigation,parkedDirty,discard,resume,capture,decorate,decorateDetails,title,openContext,closeContext,handleNavigation,handleHistory,specRows,openSpec,renderSpec,saveSpec,modalDirty,clearModal,templateRows,productRows,applyTemplateBulk,applyTemplateImport,linkedRows,canFeature,visibleWorkspaces,visibleGroups,allowedCurrent};
})();
