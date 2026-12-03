// Shared presentation and action placement. Business records and save handlers stay with their owners.
window.KaliaLayout=(()=>{
  'use strict';
  const D=KaliaWorkspaceData,R=KaliaRestoration,C=KaliaConfiguration,Centers=KaliaCenters;
  const $=(s,r=document)=>r?.querySelector(s),e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let api,app,refreshing=false,menu=null,menuItems=[];
  document.body.dataset.ui='layout1';
  const init=R.init;R.init=ctx=>{api=ctx;init(ctx);};
  const initApp=Centers.initApp;Centers.initApp=ctx=>{app=ctx;initApp(ctx);};
  const commonColumns=()=>KaliaCoverageCompletion.dailyColumns(false).map(([key])=>key);
  function dailyColumns(all,selected){const columns=KaliaCoverageCompletion.dailyColumns(true);return Array.isArray(selected)?columns.filter(([key])=>key==='date'||selected.includes(key)):KaliaCoverageCompletion.dailyColumns(all);}
  function dailyValue(key,row){const value=KaliaCoverageCompletion.dailyValue(key,row);return ['spend','cpa','cpi','revenue','arpu','arppu','cost'].includes(key)&&value!==''&&Number.isFinite(Number(value))?new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(value)):value;}
  function bindings(list,db,state,button){
    return [...new Set(list.map(row=>row.group))].map(group=>'<section class="ref-function-group surface ui-binding-group"><h2>'+e(group)+'</h2><div class="ws-bindings ui-binding-list table-scroll"><table class="data-table"><thead><tr><th>业务功能</th><th>调用用途</th><th>编辑中的配置</th><th>线上执行配置</th><th>状态</th><th>操作</th></tr></thead><tbody>'+list.filter(row=>row.group===group).map(saved=>{
      const row={...saved,...state.inlineRows[saved.id]},error=C.bindingError(row,db),live=row.liveBinding||(!Object.hasOwn(row,'liveBinding')&&['已上线','已生效'].includes(row.status)?row:null);
      return '<tr data-binding-id="'+e(row.id)+'"><td><b>'+e(row.name)+'</b></td><td>'+e(row.purpose)+'</td><td>'+e(row.model)+'<small>'+e(row.spec)+'</small>'+(error?'<p class="cfg-binding-error" role="alert">'+e(error)+'</p>':'')+'</td><td><span class="sp-live-route">'+(live?e(live.model)+'<small>'+e(live.spec)+'</small>':'尚未上线')+'</span></td><td><span class="badge '+(error?'amber':row.status==='草稿'?'':'green')+'">'+e(error?'待校正':row.status)+'</span></td><td><div class="actions">'+button('编辑配置','row','ghost small','data-id="'+e(row.id)+'"')+'</div></td></tr>';
    }).join('')+'</tbody></table></div></section>').join('');
  }
  function columnChooser(){
    const s=api.state(),head=$('#ws-daily-result')?.closest('.ws-overview-section')?.querySelector('.surface-head');if(!head||$('.ui-column-menu',head))return;
    const selected=s.layoutDailyColumns||(s.allDaily?KaliaCoverageCompletion.dailyColumns(true).map(([key])=>key):commonColumns()),node=document.createElement('details');node.className='ui-column-menu';node.open=!!s.layoutColumnsOpen;
    const all=KaliaCoverageCompletion.dailyColumns(true),groups=[['增长与活跃',['new','active','cumulative','installs','launches','launchesPerUser','usageDuration']],['支付与投放',['spend','cpi','cpa','payers','revenue','payerRate','roas','arpu','arppu','orders','paid','invoked','first','firstRefunded','confirmedOrders','paymentRate']],['留存',['retention','day3','day5','day7','day14']],['创作',['jobs','success','completion','averageDuration']]];
    node.innerHTML='<summary class="button small">选择指标</summary><div class="ui-column-panel"><div class="ui-column-toolbar"><b>逐日经营指标</b><button type="button" class="button ghost small" data-layout-action="columns-common">常用</button><button type="button" class="button ghost small" data-layout-action="columns-all">全部</button></div>'+groups.map(([label,keys])=>'<fieldset><legend>'+label+'</legend>'+keys.map(key=>{const col=all.find(c=>c[0]===key);return col?'<label><input type="checkbox" data-layout-column="'+key+'" '+(selected.includes(key)?'checked':'')+'>'+e(col[1])+'</label>':'';}).join('')+'</fieldset>').join('')+'</div>';
    head.append(node);
  }
  function closeMenu(){if(menu){if(menu.matches(':popover-open'))menu.hidePopover();menu.hidden=true;}menuItems=[];document.querySelectorAll('[data-layout-action=more][aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));}
  function openMenu(trigger){
    const root=trigger.parentElement,items=[...root.querySelectorAll(':scope>button.ui-menu-only')];if(!items.length)return;
    if(menu?.matches(':popover-open')&&trigger.getAttribute('aria-expanded')==='true'){closeMenu();return;}
    closeMenu();menuItems=items;
    if(!menu){menu=document.createElement('div');menu.id='ui-action-menu';menu.className='ui-action-menu';menu.setAttribute('popover','auto');menu.setAttribute('role','menu');menu.addEventListener('toggle',event=>{if(event.newState==='closed')document.querySelectorAll('[data-layout-action=more][aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));});}
    (trigger.closest('dialog[open]')||document.body).append(menu);menu.innerHTML=items.map((item,index)=>'<button type="button" role="menuitem" data-layout-action="menu-item" data-index="'+index+'" class="'+(item.matches('[data-ws-action=remove],[data-cc-action=price-remove]')?'ui-danger':'')+'" '+(item.disabled?'disabled':'')+'>'+e(item.textContent.trim())+'</button>').join('');menu.hidden=false;menu.showPopover();trigger.setAttribute('aria-expanded','true');
    const rect=trigger.getBoundingClientRect(),box=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(innerWidth-box.width-8,rect.right-box.width))+'px';menu.style.top=Math.max(8,Math.min(innerHeight-box.height-8,rect.bottom+5))+'px';$('button:not([disabled])',menu)?.focus();
  }
  function packActions(main){
    for(const root of main.querySelectorAll('.ws-row-actions,.ws-media-grid article>div>.actions')){
      const card=root.closest('.ws-media-grid article');
      if(card)for(const move of root.querySelectorAll(':scope>[data-ws-action=move]')){
        move.classList.remove('ui-menu-only');move.classList.add('ui-card-sort');const name=$('h3',card)?.textContent||'';
        move.textContent=move.dataset.direction==='-1'?'↑':'↓';move.title=move.dataset.direction==='-1'?'上移':'下移';move.setAttribute('aria-label',move.title+' '+name);
        if(move.dataset.direction==='-1'&&api.rowsFor().findIndex(row=>row.id===move.dataset.id)===0)move.disabled=true;
        card.append(move);
      }
      const secondary=[...root.querySelectorAll(':scope>button')].filter(b=>b.matches('[data-ws-action=remove],[data-cc-action=price-remove]')||api.state().id==='admins'&&b.dataset.wsAction==='extra'||api.state().id==='providers'&&api.state().tab==='providers'&&b.matches('[data-cc-action=provider-credential]'));
      for(const button of root.querySelectorAll(':scope>button:not([data-layout-action=more])'))button.classList.toggle('ui-menu-only',secondary.includes(button));
      if(secondary.length&&!$(':scope>[data-layout-action=more]',root)){const more=document.createElement('button');more.type='button';more.className='button ghost small ui-more-trigger';more.dataset.layoutAction='more';more.setAttribute('aria-haspopup','menu');more.setAttribute('aria-expanded','false');more.textContent='更多';root.append(more);}
      if(!secondary.length)$(':scope>[data-layout-action=more]',root)?.remove();
    }
  }
  function tables(root){for(const table of root.querySelectorAll('table.data-table,table.series-table')){
    const headers=[...table.querySelectorAll('thead th')];if(!headers.length)continue;
    const numeric=headers.map((h,i)=>/^(售价|成本|.*金额|.*余额|.*笔数|.*次数|.*人数|.*任务数|调用数|排序|花费|DAU|CPA|CPI|ROAS)/.test(h.textContent.trim())?i:-1).filter(i=>i>=0);
    numeric.forEach(i=>headers[i].classList.add('ui-numeric'));
    const action=/^操作$/.test(headers.at(-1).textContent.trim());if(action){table.classList.add('ui-has-actions');headers.at(-1).classList.add('ui-action-cell');}
    for(const row of table.querySelectorAll('tbody tr')){if(row.children.length!==headers.length)continue;numeric.forEach(i=>row.children[i].classList.add('ui-numeric'));if(action)row.lastElementChild.classList.add('ui-action-cell');}
    if(table.closest('#ws-daily-result'))table.classList.add('ui-date-table');
  }}
  function mediaCards(root){for(const card of root.querySelectorAll('.dp-media-card')){
    const widget=$('.mu-widget',card),extra=$('.ui-media-more',card),actions=$('.dp-media-actions',card);
    const rename=$('[data-wd-action=template-rename]',card),frame=$('[data-wd-action=template-frame]',card),line=widget&&$('.mu-actions',widget),more=line&&$('.mu-more',line);
    if(rename){const target=line||actions,before=more||extra;if(target&&rename.parentElement!==target)target.insertBefore(rename,before?.parentElement===target?before:null);}
    if(frame&&widget){frame.classList.add('ui-media-frame');if(frame.parentElement!==widget)widget.append(frame);}
    if(extra){const visible=[...extra.querySelectorAll('button')].some(b=>!b.classList.contains('mu-original-action'));extra.hidden=!visible;}
    if(widget){if(actions)actions.hidden=![...actions.children].some(c=>!c.hidden&&!c.classList.contains('mu-original-action'));continue;}
    const picker=$('[data-ops-media-picker]',card);if(picker&&actions&&picker.parentElement!==actions)actions.prepend(picker);
  }}
  function configFooter(main){for(const root of main.querySelectorAll('.ws-settings')){
    const head=$(':scope>.surface-head',root),actions=$(':scope>.surface-head>.actions',root);if(actions&&!$('.ui-config-foot',root)){
      const foot=document.createElement('footer');foot.className='ui-config-foot';const scope=document.createElement('span');scope.className='wf-save-scope';scope.textContent=api.state().id==='tool-settings'?'仅保存当前工具配置':api.state().id==='mail'&&api.state().tab==='templates'?'仅保存当前语言模板':'仅保存当前配置分组';foot.append(scope);const state=$('#ws-save-state',head);if(state){state.classList.add('wf-save-scope');foot.append(state);}foot.append(actions);root.append(foot);head?.classList.add('ui-config-head');
    }
    const state=$('#ws-save-state',root);if(state){const value=/未保存/.test(state.textContent)?'未保存':'已保存';if(state.textContent!==value)state.textContent=value;}
  }}
  function department(main){const panel=$('.ws-directory-layout',main);if(!panel)return;const form=$('#ws-filter',panel);if(form&&!$('[data-layout-action=department]',form)){const b=document.createElement('button');b.type='button';b.className='button small ui-org-toggle';b.dataset.layoutAction='department';b.textContent='组织筛选';b.setAttribute('aria-expanded','false');form.prepend(b);}}
  function support(main){const head=$('.ws-chat-workspace>header',main);if(head&&!$('[data-layout-action=support-info]',head)){const b=document.createElement('button');b.type='button';b.className='button small ui-support-info';b.dataset.layoutAction='support-info';b.textContent='用户资料';head.append(b);}}
  function invalidImages(root){for(const img of root.querySelectorAll('.wf-mail img'))if(img.complete&&!img.naturalWidth&&!img.dataset.uiFailed){img.dataset.uiFailed='true';img.hidden=true;const placeholder=document.createElement('span');placeholder.className='ui-image-placeholder';placeholder.textContent='品牌 Logo';img.before(placeholder);}}
  function taskLayout(main){
    const s=api.state(),dialog=$('#ws-dialog');
    if(s.id==='templates'&&s.modal&&s.modalTab===1){
      const grid=$('#ws-row-form>.form-grid',dialog),tiers=$('.simp-tiers',grid),pricing=tiers?.closest('.ops-section');
      if(grid&&pricing&&pricing.parentElement===grid){grid.classList.add('ui-template-generation');pricing.classList.add('ui-tier-pricing');if(grid.firstElementChild!==pricing)grid.prepend(pricing);}
    }
    for(const block of document.querySelectorAll('.simp-tiers')){const section=block.closest('.ops-section,.ws-settings-section'),heading=section&&$(':scope>h3',section),legend=$(':scope>legend',block);if(heading&&legend&&(heading.textContent===legend.textContent||section.classList.contains('ui-tier-pricing')))legend.classList.add('sr-only');}
    const metrics=$('.ref-core-metrics',main);if(metrics){const groups=['投放与获客','投放与获客','投放与获客','订单与付款','订单与付款','订单与付款','订单与付款','活跃与创作','活跃与创作','活跃与创作','活跃与创作'];[...metrics.children].forEach((node,index)=>{node.dataset.metricGroup=groups[index]||'经营指标';node.classList.toggle('ui-key-metric',[0,1,4,7].includes(index));});}
  }
  function refresh(){if(refreshing||!api||!app)return;refreshing=true;try{
    const main=$('#main');if(!main)return;main.dataset.uiSource=app.source();
    for(const dialog of document.querySelectorAll('dialog[open]'))if(dialog.classList.contains('dp-page-dialog'))dialog.classList.add('ui-detail-page');
    if(api.state().id==='overview'&&$('#ws-daily-result')){const head=$('.ref-core-heading',main),modes=$('.ops-mode-tabs',main);if(head&&modes&&!head.contains(modes))head.insertBefore(modes,head.lastElementChild);columnChooser();}
    packActions(main);configFooter(main);department(main);if(api.state().id==='support')support(main);
    tables(main);for(const dialog of document.querySelectorAll('dialog[open]'))tables(dialog);mediaCards(document);invalidImages(document);taskLayout(main);
  }finally{refreshing=false;}}
  document.addEventListener('click',event=>{
    const node=event.target.closest('[data-layout-action]');if(!node)return;event.preventDefault();event.stopImmediatePropagation();const action=node.dataset.layoutAction;
    if(action==='more')openMenu(node);
    if(action==='menu-item'){const original=menuItems[Number(node.dataset.index)];closeMenu();if(original?.isConnected&&!original.disabled)original.click();}
    if(action==='department'){const layout=node.closest('.ws-directory-layout'),open=layout.classList.toggle('ui-org-open');node.setAttribute('aria-expanded',open);}
    if(action==='support-info'){const panel=$('.ws-support-context');if(panel){api.host.showAux('用户资料',panel.innerHTML);KaliaRightDrawers.refresh();}}
    if(action==='columns-common'||action==='columns-all'){const s=api.state();s.layoutDailyColumns=null;s.allDaily=action==='columns-all';s.layoutColumnsOpen=false;api.renderPage();}
  },true);
  document.addEventListener('change',event=>{const el=event.target;if(!el.dataset.layoutColumn)return;event.stopImmediatePropagation();const s=api.state(),selected=s.layoutDailyColumns||(s.allDaily?KaliaCoverageCompletion.dailyColumns(true).map(([key])=>key):commonColumns()),keys=new Set(selected);el.checked?keys.add(el.dataset.layoutColumn):keys.delete(el.dataset.layoutColumn);s.layoutDailyColumns=[...keys];s.layoutColumnsOpen=true;api.renderPage();},true);
  document.addEventListener('error',event=>{if(event.target.matches?.('.wf-mail img'))invalidImages(document);},true);
  window.addEventListener('hashchange',closeMenu);
  window.addEventListener('resize',closeMenu);
  return {refresh,dailyColumns,dailyValue,bindings,closeMenu};
})();
