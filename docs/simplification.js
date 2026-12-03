// Task grouping and derived displays. Existing record IDs, editors and save owners remain authoritative.
window.KaliaSimplification=(()=>{
  'use strict';
  const R=KaliaRestoration,C=KaliaConfiguration,D=KaliaWorkspaceData,WF=KaliaWorkflow,Centers=KaliaCenters;
  const $=(s,r=document)=>r?.querySelector(s),e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),copy=v=>JSON.parse(JSON.stringify(v));
  let api,app,busy=false,mailTask=null;
  const init=R.init;R.init=ctx=>{api=ctx;init(ctx);};
  const initApp=Centers.initApp;Centers.initApp=ctx=>{app=ctx;initApp(ctx);};
  const field=R.field;R.field=(def,value,prefix)=>def.type==='template-tiers'?tierEditor(api.state().modal,true):def.type==='video-tiers'?tierEditor(api.state().config,false):field(def,value,prefix);
  D.pages.discovery.tabs.find(t=>t.id==='banners').label='轮播与兜底';
  const views={common:['date','new','active','retention','coins'],growth:['date','new','active','bound','retention','day7','newActive','newCreators'],interaction:['date','chatUsers','chats','live','liveComments','jobs','success','failed','templateJobs','templateSuccess','coins']};
  function reportColumns(columns){const keys=views[api.state().simpActivityView||'common'];return keys?columns.filter(c=>keys.includes(c.key)):columns;}
  function tierSpec(row,n){return row['spec'+n]?C.selectedSpec(row['spec'+n],null,api.db()):C.selectedSpec(row.spec,row.model,api.db());}
  function tierPrice(row,n){const spec=tierSpec(row,n);return spec?C.priceFor(spec.name,spec.model,api.db()):null;}
  function select(attrs,options,value){return '<select '+attrs+'>'+C.optionsWithCurrent(options,value).map(o=>{const [v,label]=Array.isArray(o)?o:[o,o];return '<option value="'+e(v)+'" '+(String(value??'')===String(v)?'selected':'')+'>'+e(label)+'</option>';}).join('')+'</select>';}
  function tierEditor(row,template){
    const scope=template?'modal':'config',kind=template?'template':'video',specs=C.allSpecs(api.db()).filter(s=>s.status!=='已停用'),active=[5,10,15].filter(n=>row['duration'+n]!==false),inactive=[5,10,15].filter(n=>row['duration'+n]===false);
    return '<fieldset class="rest-block full simp-tiers"><legend>时长档位与'+(template?'执行配置':'发布标价')+'</legend><div class="table-scroll"><table class="data-table simp-tier-table"><thead><tr><th>时长</th><th>专用规格</th>'+(template?'<th>生成方式</th>':'')+'<th>'+(template?'跟随规格售价':'发布标价')+'</th>'+(template?'<th>原视频</th>':'')+'<th>操作</th></tr></thead><tbody>'+active.map(n=>{
      const spec=tierSpec(row,n),price=tierPrice(row,n),options=specs.filter(x=>(Number(x.duration)===n||template&&C.model(x.model,api.db())?.capability==='换脸')&&(template?['视频生成','换脸'].includes(C.model(x.model,api.db())?.capability):x.model===row.model)).map(x=>[x.name,x.name+' · '+x.model]);
      const priceId='ws-'+scope+'-price'+n;
      return '<tr><th>'+n+' 秒</th><td>'+select('id="ws-'+scope+'-spec'+n+'" data-ws-field="spec'+n+'" data-ws-scope="'+scope+'" aria-label="'+n+'秒专用规格"',[['','使用默认规格'],...options],row['spec'+n])+'</td>'+(template?'<td>'+select('id="ws-modal-method'+n+'" data-ws-field="method'+n+'" data-ws-scope="modal" aria-label="'+n+'秒生成方式"',['模板换脸','视频参考生成'],row['method'+n]||'视频参考生成')+'</td>':'')+'<td><label class="sr-only" for="'+priceId+'">'+n+'秒'+(template?'跟随规格售价':'发布标价')+'</label><input type="number" min="0" step="1" id="'+priceId+'" data-ws-field="price'+n+'" data-ws-scope="'+scope+'" value="'+e(template?price?.price??'':row['price'+n]??'')+'" '+(template?'readonly data-simp-derived-price="'+n+'"':'')+'>'+ (template?'<small>'+e(spec?.name||'未找到有效规格')+(spec&&Centers.canFeature('pricing')?' · <a href="#/workspace?module=providers&tab=specs&pane=pricing&detail='+e(spec.id)+'&specTab=pricing" data-route="#/workspace?module=providers&tab=specs&pane=pricing&detail='+e(spec.id)+'&specTab=pricing">'+(Centers.canFeature('pricing','edit')?'维护定价':'查看定价')+'</a>':'')+'</small>':'')+'</td>'+(template?'<td><span class="simp-tier-file">'+e(row.mediaFiles?.['source'+n]?.name||row['source'+n]||'未选择')+'</span><button type="button" class="button small" data-ops-action="tier-media" data-key="source'+n+'">维护原视频</button></td>':'')+'<td><button type="button" class="button ghost small" data-fc-action="tier-remove" data-kind="'+kind+'" data-duration="'+n+'" aria-label="移除'+n+'秒档位">移除</button></td></tr>';
    }).join('')+'</tbody></table></div><div class="rest-inline" '+(inactive.length?'':'hidden')+'>'+select('id="fc-add-'+kind+'-duration" aria-label="添加'+(template?'模板':'视频')+'时长"',inactive.map(n=>[n,n+' 秒']),inactive[0])+'<button type="button" class="button small" data-fc-action="tier-add" data-kind="'+kind+'" '+(inactive.length?'':'disabled')+'>添加时长</button></div></fieldset>';
  }
  function syncTierPrices(){const s=api.state(),row=s.modal;if(s.id!=='templates'||!row||row.type!=='视频'||row.faceMode!=='双人'||KaliaFieldCompletion.previewOnly(row)||KaliaFieldCompletion.mixOnly(row))return;for(const n of [5,10,15])if(row['duration'+n]!==false){const price=tierPrice(row,n);if(price?.price!==null&&price?.price!==undefined)row['price'+n]=price.price;}}
  function refreshTierPrices(){const s=api.state();if(s.id!=='templates'||!s.modal)return;for(const input of document.querySelectorAll('[data-simp-derived-price]')){const price=tierPrice(s.modal,Number(input.dataset.simpDerivedPrice)),value=String(price?.price??'');if(input.value!==value)input.value=value;input.placeholder='未配置';}}
  function media(root){
    for(const control of root.querySelectorAll('select')){
      const holder=control.closest('.detail-media-control,.wf-media-choice,.rest-media-control,.field'),picker=holder?.querySelector('[data-ops-media-picker]');if(!picker)continue;
      // Only the selection mechanism is hidden; upload inputs and the owning field remain in place.
      control.classList.add('simp-media-source');control.tabIndex=-1;control.setAttribute('aria-hidden','true');picker.textContent='素材库';
      if(!holder.querySelector('.mu-name')){let name=$(':scope>.simp-file-name',holder);if(!name){name=document.createElement('span');name.className='simp-file-name';holder.append(name);}const value=control.selectedOptions[0]?.textContent||'未选择素材';if(name.textContent!==value)name.textContent=value;}
    }
  }
  function directories(main){
    const s=api.state();if(s.id!=='templates')return;main.querySelectorAll(':scope>.ws-tabs,.ref-tools-directory>.ws-tabs').forEach(n=>n.hidden=true);
    const form=$('#ws-filter',main);if(s.tab==='all'||!form||$('[data-simp-directory]',form))return;
    const label=document.createElement('label');label.className='field';label.innerHTML='<span>所属目录</span>'+select('data-simp-directory aria-label="所属目录"',[['all','全部目录'],['face','换脸模板'],['couple','情侣模板'],['mix','混剪素材']],s.tab);form.prepend(label);
  }
  function roleActions(){
    const root=$('#editor-dialog[open]');if(!root)return;const head=$(':scope>.modal-head',root);if(!head)return;
    if(!$('.simp-role-actions',head)){const actions=document.createElement('div');actions.className='actions simp-role-actions';actions.innerHTML='<button type="button" class="button small" data-simp-action="role-records">备注与记录</button><details class="simp-object-more"><summary class="button small">更多</summary><div><button type="button" class="button ghost small ui-danger" data-rd-action="delete-role">永久删除角色</button></div></details>';head.append(actions);}
    const live=$('.detail-live-heading',root);if(live&&!$('[data-rd-action=close-live]',live))live.insertAdjacentHTML('beforeend','<button type="button" class="button small" data-rd-action="close-live">关闭直播间</button>');
    const remove=$('[data-rd-action=delete-role]',head),close=live&&$('[data-rd-action=close-live]',live);if(remove)remove.disabled=!Centers.canFeature('characters','delete');if(close)close.disabled=!Centers.canFeature('characters','edit');
  }
  function compactTitles(root){
    for(const section of root.querySelectorAll('.ops-section,.detail-section,.center-section,details.ops-group')){
      const head=$(':scope>h3,:scope>summary,:scope>.detail-section-head h3',section);if(!head)continue;const outer=head.textContent.trim();
      for(const inner of section.querySelectorAll('h3,legend')){if(inner===head||inner.closest('.simp-tier-table'))continue;const text=inner.textContent.trim(),same=text===outer||outer==='随单内容'&&text.includes('随单赠送')||outer==='适用条件与附加权益'&&text==='随单赠送的永久内容'||outer==='成果交付限制'&&text==='成果交付'||outer.startsWith('多语言字幕')&&text.startsWith('多语言字幕');if(same)inner.classList.add('sr-only');}
    }
  }
  function fallback(main){
    const s=api.state();if(s.id!=='discovery')return;const tab=$('[data-ws-action=tab][data-tab=fallback]',main);if(tab)tab.hidden=true;
    main.querySelectorAll('.cc-fallback-link').forEach(n=>n.hidden=true);if(s.tab!=='banners')return;
    const disclosure=$('.ws-config-disclosure',main),list=$('.ws-list',main);if(disclosure){disclosure.classList.add('ui-fallback-settings');if(list&&list.nextElementSibling!==disclosure)list.after(disclosure);if(!disclosure.dataset.simpOpened){disclosure.dataset.simpOpened='true';disclosure.open=false;}const summary=$(':scope>summary',disclosure);if(summary&&!summary.dataset.uiSummary){summary.dataset.uiSummary='true';summary.firstChild.textContent='兜底规则与名单';}}
    const form=$('#ws-config-form',main);if(!form)return;let panel=$('.simp-fallback',form);if(!panel){panel=document.createElement('section');panel.className='simp-fallback';form.append(panel);}
    const rows=WF.rows(api.db(),'discovery','fallback').slice().sort((a,b)=>Number(a.sort)-Number(b.sort)),html='<div class="detail-section-head"><h3>兜底角色名单</h3><button type="button" class="button small" data-simp-action="fallback-list" '+(!Centers.canFeature('discovery')?'disabled':'')+'>维护名单</button></div>'+(rows.length?'<div class="table-scroll"><table class="data-table"><thead><tr><th>角色</th><th>顺序</th><th>状态</th></tr></thead><tbody>'+rows.map(row=>'<tr><td>'+e(row.name)+'</td><td>'+e(row.sort)+'</td><td>'+e(row.status)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="ui-empty-inline">未配置兜底角色</p>');
    const summary=$(':scope>summary>span',disclosure),status=(s.config.fallbackEnabled?'已启用':'未启用')+' · '+rows.length+' 位角色';if(summary&&summary.textContent!==status)summary.textContent=status;
    if(panel.innerHTML!==html)panel.innerHTML=html;
  }
  function activity(main){
    const s=api.state();if(s.id!=='activity')return;const form=$('.ws-report-filter form',main);if(form&&!$('[data-simp-metrics]',form)){const label=document.createElement('label');label.className='field simp-metric-view';label.innerHTML='<span>指标视图</span>'+select('data-simp-metrics aria-label="指标视图"',[['common','常用指标'],['growth','增长与留存'],['interaction','互动与创作'],['all','全部指标']],s.simpActivityView||'common');form.append(label);}
    const table=[...main.querySelectorAll('table')].find(t=>t.querySelector('[data-ws-action=row]'));if(!table)return;const visible=new Set(reportColumns(s.view.columns).map(c=>c.label));for(const row of table.rows)for(let i=0;i<row.cells.length;i++){const label=table.tHead.rows[0].cells[i]?.textContent.trim();row.cells[i].hidden=label!=='操作'&&!visible.has(label);}
    const exportButton=$('[data-ws-action=export-report]',form);if(exportButton&&exportButton.textContent!=='导出当前视图')exportButton.textContent='导出当前视图';
  }
  function mail(main){
    const s=api.state();if(s.id!=='mail')return;const test=$('[data-ws-action=tab][data-tab=test]',main);if(test)test.hidden=true;if(s.tab!=='templates')return;
    main.querySelectorAll('[data-ws-action=preview-config]').forEach(n=>n.hidden=true);const footer=$('.ui-config-foot>.actions',main)||$('.ws-settings>.surface-head>.actions',main);if(footer&&!$('[data-simp-action=mail-test]',footer))footer.insertAdjacentHTML('afterbegin','<button type="button" class="button small" data-simp-action="mail-test">测试与预览</button>');
  }
  function renderMailTest(){
    const s=api.state(),tab=D.pages.mail.tabs.find(t=>t.id==='templates'),db=copy(api.db()),draft=mailTask.version==='draft';if(draft){mailTask.language=tab.subtabs[s.sub];db.configs['mail:templates:'+s.sub]=copy(s.config);}
    let dialog=$('#simplify-test-dialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='simplify-test-dialog';dialog.className='ws-dialog';dialog.dataset.rightDrawer='true';dialog.dataset.drawerSize='preview';dialog.setAttribute('aria-label','邮件测试与预览');document.body.append(dialog);dialog.addEventListener('cancel',()=>{mailTask=null;});}
    dialog.innerHTML='<div class="modal-head"><h2>邮件测试与预览</h2><button type="button" class="icon-button" data-simp-action="mail-close" aria-label="关闭邮件预览">×</button></div><div class="ws-modal-body"><div class="form-grid"><label class="field">内容版本'+select('data-simp-mail="version"',[['draft','当前语言的未保存草稿'],['saved','已保存的语言模板']],mailTask.version)+'</label><label class="field">预览语言'+select('data-simp-mail="language" '+(draft?'disabled':''),tab.subtabs,mailTask.language)+'</label><label class="field full">测试收件人<input type="email" data-simp-mail="recipient" value="'+e(mailTask.recipient)+'" autocomplete="email"></label></div><p class="ws-error" id="simp-mail-error" role="alert"></p><div id="simp-mail-preview">'+WF.mailPreview(db,mailTask)+'</div></div><div class="modal-foot"><span class="wf-save-scope">只预览，不保存模板或发信连接</span><div class="actions"><button type="button" class="button" data-simp-action="mail-close">关闭</button><button type="button" class="button primary" data-simp-action="mail-preview">生成测试预览</button></div></div>';
    if(!dialog.open)dialog.showModal();
  }
  function refresh(){if(!api||!app||busy)return;busy=true;try{const main=$('#main');if(!main)return;directories(main);fallback(main);activity(main);mail(main);roleActions();refreshTierPrices();media(document);compactTitles(document);}finally{busy=false;}}
  document.addEventListener('focusin',event=>{const control=event.target;if(control.classList?.contains('simp-media-source'))control.closest('.detail-media-control,.wf-media-choice,.rest-media-control,.field')?.querySelector('[data-ops-media-picker]')?.focus();});
  document.addEventListener('click',event=>{
    const save=event.target.closest('[data-ws-action=save-row]');if(save&&api)syncTierPrices();
    const target=event.target.closest('[data-simp-action]');if(!target)return;event.preventDefault();event.stopImmediatePropagation();const action=target.dataset.simpAction;
    if(action==='fallback-list')Centers.openContext('#/workspace?module=discovery&tab=fallback');
    if(action==='role-records'){app.showAux('角色备注与操作记录',KaliaRoleDetails.records(),'<span class="wf-save-scope">随当前角色一同保存</span><button type="button" class="button" data-action="close-aux">返回角色</button>');for(const input of document.querySelectorAll('#aux-dialog [data-rd-field]'))input.disabled=!Centers.canFeature('characters','edit');}
    if(action==='mail-test'){const s=api.state(),tab=D.pages.mail.tabs.find(t=>t.id==='templates');mailTask={version:'draft',language:tab.subtabs[s.sub],recipient:api.db().configs['mail:test:0']?.recipient||'preview@example.test'};renderMailTest();}
    if(action==='mail-close'){$('#simplify-test-dialog')?.close();mailTask=null;}
    if(action==='mail-preview'){mailTask.recipient=$('[data-simp-mail=recipient]').value;if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mailTask.recipient)){$('#simp-mail-error').textContent='请填写有效的测试邮箱。';return;}renderMailTest();}
  },true);
  document.addEventListener('change',event=>{const el=event.target;
    if(api?.state().id==='templates'&&/^spec(5|10|15)$/.test(el.dataset.wsField||'')){const id=el.id;queueMicrotask(()=>{api.renderModal();document.getElementById(id)?.focus();});}
    if(el.hasAttribute('data-simp-directory')){event.stopImmediatePropagation();api.host.navigate('#/workspace?module=templates&tab=all'+(el.value==='all'?'':'&directory='+el.value));}
    if(el.hasAttribute('data-simp-metrics')){event.stopImmediatePropagation();api.state().simpActivityView=el.value;api.renderPage();}
    if(el.dataset.simpMail&&mailTask){mailTask.recipient=$('[data-simp-mail=recipient]').value;mailTask[el.dataset.simpMail]=el.value;if(el.dataset.simpMail!=='recipient')renderMailTest();}
  },true);
  document.addEventListener('submit',event=>{const s=api?.state();if(event.target.id==='ws-filter'&&s?.id==='templates'&&s.tab==='all'){const value=event.target.querySelector('[data-ws-field=directory]')?.value;api.host.setQuery({directory:({'换脸模板':'face','情侣模板':'couple','混剪素材':'mix'})[value]||null});}},true);
  return {refresh,tierEditor,reportColumns};
})();
