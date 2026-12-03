// Content-only presentation. Existing controls keep their owners, bindings and save scopes.
window.KaliaContentLayout=(()=>{
  'use strict';
  const $=(s,r=document)=>r?.querySelector(s),R=KaliaRestoration,Centers=KaliaCenters;
  let api,app;
  const init=R.init;R.init=ctx=>{api=ctx;init(ctx);};
  const initApp=Centers.initApp;Centers.initApp=ctx=>{app=ctx;initApp(ctx);};
  const title=node=>$(':scope>h3,:scope>legend,:scope>summary,:scope>.detail-section-head h3',node)?.textContent.trim()||'';
  function columns(root,isSecondary,isFull=()=>false){
    if(!root)return;
    let main=$(':scope>.cl-main-column',root),side=$(':scope>.cl-side-column',root);
    if(!main){main=document.createElement('div');main.className='cl-main-column';side=document.createElement('aside');side.className='cl-side-column';side.setAttribute('aria-label','相关设置与辅助信息');root.append(main,side);}
    for(const node of [...root.children]){
      if(node===main||node===side||node.classList.contains('cl-full-section'))continue;
      if(isFull(node)){node.classList.add('cl-full-section');root.insertBefore(node,main);}
      else (isSecondary(node)?side:main).append(node);
    }
    root.classList.add('cl-detail-grid');root.classList.toggle('cl-single-column',!side.children.length);
    return {main,side};
  }
  function roleDetail(){
    const root=$('#role-section'),tab=app.snapshot().roleTab;if(!root)return;
    if(tab==='base')columns(root,node=>['展示设置','高级展示'].includes(title(node)));
    if(tab==='chat')columns(root,node=>node.matches('.sp-readiness')||title(node)==='聊天背景与开场媒体');
    // Media collections and live workspaces retain their dedicated tables and editors.
  }
  function objectDetail(){
    const dialog=$('#ws-dialog.dp-page-dialog[open]');if(!dialog)return;
    const s=api.state(),grid=$('#ws-row-form>.form-grid',dialog);
    if(s.id==='templates'&&s.modalTab===0)columns(grid,node=>title(node)==='展示与发布');
    if(s.id==='templates'&&s.modalTab===1){
      const split=columns(grid,node=>title(node)==='模板售价与使用条件'||title(node)==='输出设置',node=>node.classList.contains('ui-tier-pricing')&&!!$('.simp-tiers',node));
      const effective=$('#ws-row-form>.cfg-effective',dialog);if(split&&effective)split.side.append(effective);
    }
    if(s.id==='store'&&grid){
      const split=columns(grid,node=>title(node)==='展示与发布');
      // The existing summary is updated in place by the product editor's input handler.
      for(const summary of dialog.querySelectorAll('#ws-row-form>#wf-product-summary,#ws-row-form>.cc-auto-name'))split.side.append(summary);
    }
    if(s.modalView==='center-spec'){
      const content=$('.center-spec-content',dialog);
      columns(content,node=>node.matches('.center-status-grid,.center-price-summary,.simp-advanced-json,details.ops-group'),node=>node.matches('.ws-error')||title(node)==='当前引用影响');
    }
  }
  function configLayout(main){
    const s=api.state(),form=$('#ws-config-form',main);if(!form)return;
    form.classList.add('cl-config-form');
    if(s.id==='tool-settings'&&s.toolPanel==='basic')columns(form,node=>title(node)==='示例与状态',node=>node.matches('.ws-error'));
  }
  function seriesDetail(main){
    const body=$('#ref-series-base>.series-section-body',main);
    if(body&&!body.dataset.clSeries){
      body.dataset.clSeries='true';
      const primary=document.createElement('section'),media=document.createElement('section');primary.className='cl-series-primary';media.className='cl-series-media';
      const grid=$(':scope>.form-grid',body),heading=$(':scope>h2',body),coverHeading=$(':scope>h3',body),covers=$(':scope>.series-cover-choices',body),trailer=$(':scope>.series-spaced',body),characters=$(':scope>.series-character-picks',body),advanced=$(':scope>details',body);
      for(const node of [heading,grid,characters])if(node)primary.append(node);
      for(const node of [coverHeading,covers,trailer])if(node)media.append(node);
      body.prepend(primary,media);columns(body,node=>node===media||node===advanced);
    }
    const section=$('#series-section',main);if(section&&$(':scope>#ref-series-pricing',section)&&$(':scope>#ref-series-publish',section))columns(section,node=>node.id==='ref-series-publish');
  }
  function listActions(main){
    if(api.state().id==='discovery')return;
    const head=$('.page-head',main);if(!head)return;
    for(const button of main.querySelectorAll('.ref-filter-actions>[data-ws-action=new]')){
      let actions=$(':scope>.actions',head);if(!actions){actions=document.createElement('div');actions.className='actions';head.append(actions);}actions.append(button);
    }
    for(const actions of main.querySelectorAll('.ref-filter-actions'))if(!actions.children.length)actions.remove();
  }
  function metricGroups(main){
    const root=$('.ref-core-metrics',main);if(!root||root.classList.contains('cl-grouped-metrics'))return;
    const articles=[...root.querySelectorAll('article')];if(!articles.length)return;
    for(const name of ['投放与获客','订单与付款','活跃与创作']){
      const items=articles.filter(node=>node.dataset.metricGroup===name);if(!items.length)continue;
      const group=document.createElement('section');group.className='cl-metric-group';const heading=document.createElement('h3');heading.textContent=name;
      const values=document.createElement('div');values.className='cl-metric-values';values.append(...items);group.append(heading,values);root.append(group);
    }
    root.classList.add('cl-grouped-metrics');
  }
  function drawers(){
    for(const dialog of document.querySelectorAll('dialog[data-right-drawer][open]')){
      const count=dialog.querySelectorAll('input:not([type=hidden]):not([type=file]),select,textarea').length;
      const short=!!$('#ws-row-form',dialog)&&count<=8&&!$('.ops-permissions,.fc-input-schema,.sp-translation-layout,table',dialog);
      dialog.classList.toggle('cl-short-drawer',short);
    }
  }
  function refresh(){if(!api||!app)return;const main=$('#main');if(!main)return;
    main.dataset.contentLayout='clarity1';roleDetail();objectDetail();configLayout(main);seriesDetail(main);listActions(main);metricGroups(main);drawers();
  }
  return {refresh};
})();
