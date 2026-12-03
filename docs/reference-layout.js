// Dimensions are inferred from the audited 1.5× desktop captures, not copied from production CSS.
window.KaliaReferenceLayout={controlHeight:32,tableRowHeight:62,mediaWidth:152,mediaHeight:203,mediaCardHeight:294,templateWidth:190,templateMediaHeight:253,metricMinWidth:176,metricHeight:128,formGap:16,panelPadding:20,dialogWidth:1040};
(()=>{
  const $=(s,r=document)=>r.querySelector(s);
  const placeholder='assets/media-placeholder.svg';
  const removable=['.page-head .subtitle','.page-head .eyebrow','.page-foot','.ws-note','.ws-applied','.ws-settings .surface-head .help','.ws-filter-title','.ws-save-row>div:first-child','.series-demo-note','.series-section-intro','.series-inline-note','.series-context-note','.scope-note','.info-box','.review-note','.module-preview-note','.ws-modal-context','.scope-note','.save-scope','.modal-head>div>p','.editor-section>p','.tools-config>p.muted','.preview-caption','.ws-report-notes>.ws-note','.ws-overview-actions'].join(',');
  let observer,scheduled=false;
  function pageId(){const url=new URL(location.hash.slice(1)||'/workspace?module=overview','https://prototype.example');return url.pathname==='/workspace'?url.searchParams.get('module')||'overview':url.pathname.slice(1)}
  function button(text,action,attributes={}){const el=document.createElement('button');el.type='button';el.className='button small';el.textContent=text;el.dataset.refAction=action;Object.entries(attributes).forEach(([k,v])=>el.dataset[k]=v);return el}
  function title(text){const el=document.createElement('h2');el.textContent=text;return el}
  function clean(root){
    root.querySelectorAll(removable).forEach(el=>el.remove());
    root.querySelectorAll('.field>p.help,.ws-settings-section>p.help,.series-switch small,.switch-line small').forEach(el=>{
      const label=el.closest('.field,.series-switch,.switch-line')?.querySelector('label,strong');
      if(label&&!/本地|原型|演示|此页|当前浏览器|保存范围/.test(el.textContent)){const info=button('?','info');info.className='ref-field-info';info.dataset.refInfo=el.textContent;info.title=el.textContent;info.setAttribute('aria-label',label.textContent+'说明');label.append(info)}if(el.id)root.querySelectorAll('[aria-describedby="'+el.id+'"]').forEach(control=>control.removeAttribute('aria-describedby'));el.remove();
    });
    root.querySelectorAll('.ws-settings-section>p,.series-section-body>p.help,.series-section-body>p.muted,.modal-foot>span:not(.wf-save-scope),.ws-modal-body>p.help,.aux-body>p.help,.confirm-dialog .muted,.ws-health-strip>span:not(.badge)').forEach(el=>el.remove());
    root.querySelectorAll('.ws-settings>.surface-head>.badge').forEach(el=>el.remove());
    root.querySelectorAll('.ws-error,.series-error-text').forEach(el=>{if(!el.textContent.trim())el.hidden=true;else el.hidden=false});
    root.querySelectorAll('.ws-media-grid img,.avatar,.series-cover-small,.preview-art img,.series-cover-choices img,.ws-media-comparison img,.asset-grid img,.ws-asset-preview,.preview-art img').forEach(img=>{const source=img.getAttribute('src');if(window.KaliaMediaUploads?.isImage(source))return;if(source!==placeholder){img.dataset.originalMedia=source;img.src=placeholder;img.alt='媒体占位'}});
  }
  function lists(main,id){
    main.querySelectorAll('.ws-list').forEach(list=>{
      if(list.dataset.refNormalized)return;list.dataset.refNormalized='true';
      const head=$(':scope>.surface-head',list),form=$('form.ws-filters',list);if(!head||!form)return;
      if(id==='discovery')return;
      const actions=$('.actions',head);if(actions){actions.classList.add('ref-filter-actions');actions.querySelectorAll('[data-ws-action="export"]').forEach(el=>el.remove());form.append(actions)}
      head.remove();
      if(id!=='audit'&&!id.endsWith('logs'))form.querySelectorAll('.field>label').forEach(label=>label.classList.remove('sr-only'));
    });
    if(id==='assets'){
      main.querySelectorAll('[data-ws-action="toggle-grid"]').forEach(el=>el.remove());
      const select=$('#ws-filter-source',main);if(select&&!select.dataset.refSegments){select.dataset.refSegments='true';const wrap=select.closest('.field');wrap.classList.add('ref-hidden-source');const segments=document.createElement('div');segments.className='ref-source-segments';['站点素材','我上传的'].forEach(value=>{const el=button(value,'source',{value});el.setAttribute('aria-pressed',String(select.value===value||select.value==='全部来源'&&value==='站点素材'));segments.append(el)});wrap.after(segments)}
    }
  }
  function fillCards(grid,total,type){
    if(!grid||grid.dataset.refSlots)return;grid.dataset.refSlots='true';
    const existing=[...grid.children];existing.forEach((card,i)=>{card.classList.add('ref-real-card');const rank=document.createElement('span');rank.className='ref-rank';rank.textContent='#'+(i+1);card.prepend(rank)});
    for(let i=existing.length;i<total;i++){const card=document.createElement('article');card.className='ref-empty-card';card.setAttribute('aria-label',type+'卡片占位 '+(i+1));card.innerHTML='<span class="ref-rank">#'+(i+1)+'</span><div class="ref-empty-media"></div><div class="ref-empty-card-footer"><span></span><span></span></div>';grid.append(card)}
  }
  function discovery(main){
    const sub=$('.ws-subtabs',main),tabs=$('.ws-tabs',main),list=$('.ws-list',main),rules=$('.ws-config-disclosure',main);if(!list)return;
    const category=!!main.querySelector('[data-ws-action=tab][data-tab=categories][aria-selected=true]');
    if(category&&!$('.ref-channel-heading',main)){const bar=document.createElement('div');bar.className='ref-channel-heading';const manage=button('管理频道','channels');manage.dataset.restAction='channels-open';bar.append(title('频道分类与展示角色'),button('当前频道规则','rules'),manage);sub.before(bar)}
    if(rules){rules.classList.add('ref-rule-disclosure');rules.hidden=category&&!rules.open}
    const head=$(':scope>.surface-head',list);if(category&&head&&!head.dataset.refChannel){head.dataset.refChannel='true';const action=$('.actions',head);if(action){const add=$('[data-ws-action="new"]',action);if(add)add.classList.add('ref-channel-add');action.querySelectorAll('[data-ws-action="export"]').forEach(el=>el.remove());action.prepend(Object.assign(button('刷新名单','refresh-channel'),{onclick:()=>{const active=$('[data-ws-action="sub"][aria-pressed="true"]',main);if(active)active.click()}}),button('自定义编辑本分类角色','edit-channel'))}head.querySelectorAll('.help').forEach(el=>el.remove())}
    const grid=$('.ws-media-grid',list);if(grid){grid.classList.add(category?'ref-channel-grid':'ref-portrait-grid');if(category)fillCards(grid,grid.children.length,'角色')}
    const form=$('form.ws-filters',list);if(category&&form)form.classList.add('ref-channel-filter');
    if(head)head.querySelectorAll('.help').forEach(el=>el.remove());if(tabs)tabs.classList.add('ref-original-tabs');
  }
  function overview(main){
    const core=$('#ws-report-filter-core',main)?.closest('.ws-report-filter');if(!core)return;
    if(!core.dataset.refGrouped){core.dataset.refGrouped='true';const bar=document.createElement('div');bar.className='surface-head ref-core-heading';bar.append(title('核心指标'));const spend=$('[data-ws-action="spend"]',main);if(spend)bar.append(spend);core.prepend(bar);const metrics=$(':scope>.ws-metrics',main);if(metrics)core.append(metrics)}
    const metrics=$('.ws-metrics',core);if(metrics)metrics.classList.add('ref-core-metrics');
    main.querySelectorAll('form[data-report-scope]').forEach(form=>{
      if(form.dataset.refRange)return;form.dataset.refRange='true';const scope=form.dataset.reportScope;
      const bar=document.createElement('div');bar.className='ref-date-shortcuts';[['今日',1],['昨日',-1],['近 7 天',7],['近 30 天',30]].forEach(([label,days])=>bar.append(button(label,'range',{days,scope})));form.prepend(bar);
    });
  }
  function reports(main,id){
    if(!['activity','transactions','generation-cost','publication','acquisition','revenue'].includes(id))return;
    main.querySelectorAll('.ws-report-grid').forEach(el=>el.remove());
    if(['generation-cost','publication','revenue'].includes(id))main.querySelectorAll(':scope>.ws-metrics').forEach(el=>el.remove());
    if(id==='activity')main.querySelectorAll('.ws-metrics').forEach(el=>el.classList.add('ref-activity-metrics'));
    if(id==='transactions')main.querySelectorAll('.ws-metrics').forEach(el=>el.classList.add('ref-payment-metrics'));
    const list=$('.ws-list',main);if(list){list.classList.add('ref-report-table');list.querySelector('form.ws-filters')?.remove()}if(['activity','transactions'].includes(id)){const form=$('#ws-report-filter-report',main);if(form&&!form.dataset.refRange){form.dataset.refRange='true';const bar=document.createElement('div');bar.className='ref-date-shortcuts';[['今日',1],['昨日',-1],['近 7 天',7],['近 30 天',30]].forEach(([label,days])=>bar.append(button(label,'range',{days,scope:'report'})));form.prepend(bar)}}
  }
  function dialogs(){
    const editor=$('#editor-dialog');if(editor){editor.classList.add('ref-role-editor');const nav=$('.editor-nav',editor),layout=$('.editor-layout',editor);if(nav&&layout&&!nav.classList.contains('ref-top-editor-tabs')){nav.classList.add('ref-top-editor-tabs');layout.before(nav);nav.querySelector('.editor-nav-label')?.remove()}}
    document.querySelectorAll('.ws-dialog,.series-dialog,.aux-dialog').forEach(dialog=>dialog.classList.add('ref-dialog'));
    const detail=$('#main .series-detail');if(window.KaliaDetailPages&&detail)return;const previous=$('#reference-series-editor');if(!detail&&previous&&!previous.open)previous.replaceChildren();if(detail){
      let dialog=$('#reference-series-editor');if(!dialog){dialog=document.createElement('dialog');dialog.id='reference-series-editor';dialog.className='ref-series-editor';dialog.setAttribute('aria-label','剧集资料与分集管理');dialog.addEventListener('cancel',event=>{event.preventDefault();(dialog.querySelector('#series-episode-inline [data-series-action="close-dialog"]')||dialog.querySelector('.series-back'))?.click()});document.body.append(dialog)}
      dialog.replaceChildren(detail);const back=$('.series-back',detail);if(back){back.textContent='关闭';back.setAttribute('aria-label','关闭剧集编辑')}
      const main=$('#main');const backdrop=document.createElement('section');backdrop.className='surface ref-series-backdrop';backdrop.innerHTML='<h1>剧集与单集</h1><div class="ref-backdrop-filters"></div><div class="ref-backdrop-table">'+Array.from({length:8},()=>'<div></div>').join('')+'</div>';main.append(backdrop);if(!dialog.open)dialog.showModal();
    }
  }
  function apply(){
    scheduled=false;observer.disconnect();
    try{
      const main=$('#main'),id=pageId();document.body.dataset.referencePage=id;
      if(main){main.dataset.referencePage=id;clean(main);lists(main,id);if(id==='discovery')discovery(main);if(id==='overview')overview(main);reports(main,id);}
      document.querySelectorAll('dialog').forEach(clean);dialogs();window.KaliaCenters?.decorate();window.KaliaDetailExperience?.decorate();window.KaliaDetailPages?.refresh();window.KaliaRightDrawers?.refresh();window.KaliaLayout?.refresh();window.KaliaSimplification?.refresh();window.KaliaContentLayout?.refresh();window.KaliaUtilities?.refresh();
    }finally{observer.observe(document.body,{subtree:true,childList:true})}
  }
  observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(apply)}});window.KaliaReferenceLayout.refresh=apply;apply();
  document.addEventListener('click',event=>{
    const el=event.target.closest('[data-ref-action],[data-ref-info]');if(!el)return;
    if(el.dataset.refInfo){let popup=$('#ref-field-tooltip');if(!popup){popup=document.createElement('div');popup.id='ref-field-tooltip';popup.className='ref-tooltip';popup.setAttribute('role','tooltip');document.body.append(popup)}popup.textContent=el.dataset.refInfo;const rect=el.getBoundingClientRect();popup.style.left=Math.max(12,Math.min(innerWidth-292,rect.left))+'px';popup.style.top=Math.min(innerHeight-110,rect.bottom+8)+'px';popup.hidden=false;setTimeout(()=>{popup.hidden=true},6000);return}
    const action=el.dataset.refAction,main=$('#main');
    if(action==='source'){const select=$('#ws-filter-source');select.value=el.dataset.value;select.closest('form').requestSubmit()}
    if(action==='rules'){const rules=$('.ws-config-disclosure',main);if(rules){rules.hidden=!rules.hidden;rules.open=!rules.hidden;if(!rules.hidden)rules.scrollIntoView({block:'nearest'})}}
    if(action==='edit-channel'){main.classList.toggle('ref-channel-editing');el.textContent=main.classList.contains('ref-channel-editing')?'完成编辑':'自定义编辑本分类角色'}
    if(action==='refresh-channel')$('[data-ws-action="refresh"]',main)?.click();
    if(action==='range'){const scope=el.dataset.scope,form=$('#ws-report-filter-'+scope),days=Number(el.dataset.days),end=new Date('2026-12-01T12:00:00Z'),start=new Date(end);if(days===-1){start.setUTCDate(start.getUTCDate()-1);end.setUTCDate(end.getUTCDate()-1)}else start.setUTCDate(start.getUTCDate()-days+1);$('#ws-report-'+scope+'-start').value=start.toISOString().slice(0,10);$('#ws-report-'+scope+'-end').value=end.toISOString().slice(0,10);form.requestSubmit()}
  });
})();
