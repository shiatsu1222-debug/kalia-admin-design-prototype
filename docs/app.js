(() => {
  'use strict';
  const ROUTE_BASE='https://prototype.invalid/';
  const Series=window.KaliaSeries;
  const Workspace=window.KaliaWorkspace;
  const RoleDetails=window.KaliaRoleDetails;
  const $ = (selector, root=document) => root.querySelector(selector);
  const copy = value => JSON.parse(JSON.stringify(value));
  const esc = value => String(value??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths={
    users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    box:'m21 8-9-5-9 5 9 5 9-5ZM3 8v9l9 5 9-5V8M12 13v9',
    tool:'m14.7 6.3 3 3M3 21l8-8M14 2a6 6 0 0 0-6 8l-6 6a3 3 0 0 0 4 4l6-6a6 6 0 0 0 8-8l-4 4-4-4 4-4Z',
    file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M8 13h8M8 17h5',
    search:'M21 21l-4.5-4.5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    close:'m6 6 12 12M6 18 18 6',
    chevron:'m9 5 7 7-7 7',
    down:'m6 9 6 6 6-6',
    plus:'M12 5v14M5 12h14',
    share:'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.6 10.5l6.8-4M8.6 13.5l6.8 4',
    info:'M12 16v-4M12 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    check:'m5 12 4 4L19 6',
    eye:'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    image:'M3 3h18v18H3zM7 8h.01M3 16l6-6 5 5 3-3 4 4',
    chat:'M21 11.5a8.4 8.4 0 0 1-9 8.5 9 9 0 0 1-4-.9L3 21l1.8-5A9 9 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5Z',
    video:'m23 7-7 5 7 5V7ZM3 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
    copy:'M9 9h12v12H9zM5 15H3V3h12v2',
    clock:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    menu:'M4 6h16M4 12h16M4 18h16',
    download:'M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5',
    arrow:'m9 18-6-6 6-6M3 12h18',
    refresh:'M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 13-3l2 2M4 17l2 2a8 8 0 0 0 13-3',
    sparkle:'m12 3 2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7L12 3Z',
    edit:'m16 3 5 5-12 12H4v-5L16 3ZM14 5l5 5',
    folder:'M3 4h6l2 3h10v13H3V4Z',
    dots:'M5 12h.01M12 12h.01M19 12h.01'
  };
  const icon=(name)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]||paths.grid}"/></svg>`;
  const button=(text,action,style='',extra='',symbol='')=>`<button type="button" class="button ${style}" data-action="${action}" ${extra}>${symbol?icon(symbol):''}${text}</button>`;
  const badge=(text,style='',dot=false)=>`<span class="badge ${style}">${dot?'<span class="dot"></span>':''}${esc(text)}</span>`;
  const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2}).format(n);
  const STORAGE='kalia-design-prototype-v1';
  let database;
  try{database=JSON.parse(localStorage.getItem(STORAGE)||'null')}catch{database=null}
  if(!database||database.version!==1||!Array.isArray(database.characters)||!Array.isArray(database.tools))database={version:1,characters:copy(KaliaData.characters),tools:copy(KaliaData.tools)};
  const S={page:'characters',charSearch:'',charStatus:'all',charCategory:'all',charLive:'all',charChat:'all',orderSearch:'',orderStatus:'all',orderRange:'all',orderReview:'all',orderChannel:'all',orderStart:'',orderEnd:'',orderPage:1,orderSize:20,roleDraft:null,roleOriginal:null,roleTab:'base',toolId:'video',toolTab:'generation',toolDraft:null,toolOriginal:null,optionGroup:'全部',orderTab:'overview',orderId:null,auxDraft:null,currentHash:'',confirm:null};
  const editor=$('#editor-dialog'),orderDialog=$('#order-dialog'),aux=$('#aux-dialog'),confirm=$('#confirm-dialog');
  const differs=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
  const roleDirty=()=>!!S.roleDraft&&differs(S.roleDraft,S.roleOriginal);
  const toolDirty=()=>S.page==='tools'&&!!S.toolDraft&&differs(S.toolDraft,S.toolOriginal);
  const dirty=()=>KaliaCenters.parkedDirty()||roleDirty()||RoleDetails.dirty()||toolDirty()||Series.dirty()||Workspace.dirty();
  const persist=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(database));return true}catch{toast('浏览器存储空间不足，本次修改仅在当前页面保留。');return false}};
  function toast(message){const n=document.createElement('div');n.className='toast';n.innerHTML=icon('check')+`<span>${esc(message)}</span>`;$('#notifications').append(n);setTimeout(()=>n.remove(),3600)}
  function setQuery(values){const u=new URL(S.currentHash.slice(1)||'/characters',ROUTE_BASE);Object.entries(values).forEach(([key,value])=>value===null?u.searchParams.delete(key):u.searchParams.set(key,value));const hash='#'+u.pathname+u.search;history.replaceState(null,'',hash);S.currentHash=hash}
  function discard(){KaliaCenters.discard();RoleDetails.reset();S.roleDraft=null;S.roleOriginal=null;S.toolDraft=null;S.toolOriginal=null;Series.discard();Workspace.discard()}
  function showConfirm(title,text,proceed,label='确认',changes=[]){
    S.confirm=proceed;confirm.innerHTML=`<div class="confirm-body"><h2>${esc(title)}</h2><p>${esc(text)}</p>${changes.length?`<div class="change-list">${changes.map(c=>`<div class="change-row"><b>${esc(c.label)}</b><span class="old">${esc(c.old)}</span><span class="new">${esc(c.new)}</span></div>`).join('')}</div>`:''}</div><div class="modal-foot"><span class="muted small">交互原型 · 演示修改</span><div class="actions">${button('取消','confirm-cancel')}${button(esc(label),'confirm-proceed','primary')}</div></div>`;confirm.showModal();
  }
  function askDiscard(proceed){showConfirm('放弃未保存的修改？','当前修改尚未保存。放弃后将恢复到上次保存的内容。',()=>{discard();proceed()},'放弃修改')}
  function navigate(hash){if(KaliaCenters.handleNavigation(hash))return;if(KaliaCenters.prepareNavigation(hash)){performNavigation(hash);return;}if(dirty()){askDiscard(()=>performNavigation(hash))}else performNavigation(hash)}
  function performNavigation(hash){S.navQuery='';history.pushState(null,'',hash);applyRoute()}
  const Nav=window.KaliaNavigation;
  const Sidebar=window.KaliaSidebar;
  S.moduleId='overview';S.navQuery='';S.navGroup=null;S.navSearchOpen=false;S.navCompact=false;try{S.navCompact=localStorage.getItem('kalia-navigation-mode')==='icons'}catch{}
  function currentNavItem(){if(S.moduleId==='map'&&S.page==='workspace')return {id:'map',label:'全站功能地图',groupLabel:'工作台'};return KaliaCenters.navItem(S.page==='workspace'?S.moduleId:S.page);}
  function navigateNavGroup(groupId,showPages=false){
    const first=KaliaCenters.visibleGroups().find(group=>group.id===groupId)?.items[0];if(!first)return;
    if(S.currentHash!==first.route)navigate(first.route);
    if(showPages)requestAnimationFrame(()=>{if(currentNavItem().groupId===groupId&&!confirm.open)openCompactFlyout(groupId)});
  }
  function syncNavigationLayout(panelHadFocus=false){
    closeCompactFlyout();
    const mobile=window.matchMedia('(max-width:800px)').matches,compact=S.navCompact&&!mobile;
    const collapsed=compact?!S.navSearchOpen:currentNavItem().id==='overview'&&!S.navGroup&&!S.navSearchOpen;
    const panel=$('.nav-panel');
    if(collapsed&&(panelHadFocus||panel?.contains(document.activeElement)))(compact?$('.nav-icon-pages [aria-current]')||$('.nav-icon-pages a'):$('.nav-domain-home'))?.focus();
    document.body.classList.toggle('nav-icons-only',compact);
    document.body.classList.toggle('nav-icon-search',compact&&S.navSearchOpen);
    document.body.classList.toggle('overview-nav-collapsed',!compact&&collapsed);
    if(panel)panel.hidden=collapsed;
    const domains=$('.nav-domains'),pages=$('.nav-icon-pages');if(domains){domains.hidden=compact;domains.inert=compact}if(pages){pages.hidden=!compact;pages.inert=!compact}
    const toggle=$('.nav-collapse-toggle');if(toggle){const label=compact?'展开侧边栏':'收起侧边栏';toggle.setAttribute('aria-label',label);toggle.title=label;toggle.setAttribute('aria-expanded',String(!compact))}
    $('#nav-icon-tooltip')?.remove();
  }
  function syncMobileNavigation(open=false){
    const mobile=window.matchMedia('(max-width:800px)').matches;
    document.body.classList.toggle('mobile-nav',mobile&&open);
    const side=$('.sidebar');if(side){side.inert=mobile&&!open;side.setAttribute('aria-hidden',String(mobile&&!open))}
    for(const region of [$('.app-header'),$('#main')])if(region)region.inert=mobile&&open;
    $('.mobile-toggle')?.setAttribute('aria-expanded',String(mobile&&open));
  }
  function refreshSidebar(){
    const panelHadFocus=$('.nav-panel')?.contains(document.activeElement);
    $('#sidebar-tree').innerHTML=Sidebar.tree(currentNavItem().id,S.navGroup,S.navQuery);
    $('#nav-panel-heading').textContent=Sidebar.heading(S.navGroup,S.navQuery);
    const search=$('#nav-search');if(search&&search.value!==S.navQuery)search.value=S.navQuery;
    $('.nav-search-clear').hidden=!S.navQuery;
    document.querySelectorAll('.nav-domains [data-group]').forEach(button=>{const selected=button.dataset.group===S.navGroup;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected))});
    $('.nav-return').hidden=(currentNavItem().groupId||null)===S.navGroup;
    $('#sidebar-tree').scrollTop=0;
    syncNavigationLayout(panelHadFocus);
  }
  function shell(){
    KaliaDetailPages.beforeRender();
    closeCompactFlyout();
    const current=currentNavItem();
    const label=[current.groupLabel||'工作台',current.label];
    $('#app').innerHTML='<div class="nav-backdrop" data-action="toggle-nav"></div>'+Sidebar.render(current.id,S.navGroup,S.navQuery)+'<header class="app-header"><button class="icon-button mobile-toggle" data-action="toggle-nav" aria-label="打开导航" aria-expanded="false">'+icon('menu')+'</button><div class="breadcrumbs"><span>'+esc(label[0])+'</span>'+icon('chevron')+'<b>'+esc(label[1])+'</b></div><div class="header-right">'+badge('交互原型','blue')+button('<span>分享当前页</span>','share','small','aria-label="分享当前页"','share')+button('<span>评审指南</span>','guide','ghost small','aria-label="评审指南"','info')+'<div class="header-user"><span class="user-mark">演</span>演示运营</div></div></header><main class="content" id="main" tabindex="-1"></main>';
    syncNavigationLayout();syncMobileNavigation(false);
    requestAnimationFrame(()=>$('.sidebar [aria-current="page"]')?.scrollIntoView({block:'nearest'}));
  }
  function applyRoute(){
    const url=KaliaCenters.normalize(new URL((location.hash.slice(1)||'/workspace?module=overview'),ROUTE_BASE));if(url.pathname==='/workspace'&&url.searchParams.get('module')==='series'){url.pathname='/series';url.searchParams.delete('module')}if(url.pathname==='/workspace'&&url.searchParams.get('module')==='tool-settings'&&url.searchParams.get('tab')&&url.searchParams.get('tab')!=='home'){const tool=url.searchParams.get('tab');url.pathname='/tools';url.searchParams.delete('module');url.searchParams.set('tool',tool);url.searchParams.set('tab','generation')}const page=url.pathname.replace(/^\//,'');S.page=['characters','orders','tools','series','workspace'].includes(page)?page:'workspace';S.moduleId=['map','templates','tool-settings','content-tags'].includes(url.searchParams.get('module'))?url.searchParams.get('module'):Nav.items.some(item=>item.id===url.searchParams.get('module'))?url.searchParams.get('module'):'overview';if(S.page==='workspace')url.searchParams.set('module',S.moduleId);S.navGroup=currentNavItem().groupId||null;
    S.navSearchOpen=false;S.currentHash='#/'+S.page+url.search;if(location.hash!==S.currentHash)history.replaceState(null,'',S.currentHash);
    for(const d of document.querySelectorAll('dialog[open]'))d.close();S.roleDraft=null;S.roleOriginal=null;S.orderId=null;
    if(S.page==='tools'){S.toolId=database.tools.some(t=>t.id===url.searchParams.get('tool'))?url.searchParams.get('tool'):'templates';S.toolDraft=copy(database.tools.find(t=>t.id===S.toolId));S.toolOriginal=copy(S.toolDraft);S.toolTab=['basic','generation','materials'].includes(url.searchParams.get('tab'))?url.searchParams.get('tab'):'generation';S.optionGroup='全部'}else{S.toolDraft=null;S.toolOriginal=null}
    document.body.classList.remove('mobile-nav');shell();renderPage();
    if(KaliaCenters.allowedCurrent()&&S.page==='characters'&&database.characters.some(c=>c.id===url.searchParams.get('edit')))openRole(url.searchParams.get('edit'),url.searchParams.get('tab'),url.searchParams.get('live'));
    if(S.page==='orders'&&url.searchParams.has('query')){S.orderSearch=url.searchParams.get('query');S.orderStatus='all';S.orderRange='all';S.orderReview='all';S.orderChannel='all';S.orderStart='';S.orderEnd='';S.orderPage=1;renderOrders()}
    if(KaliaCenters.allowedCurrent()&&S.page==='orders'&&KaliaData.orders.some(o=>o.id===url.searchParams.get('order')))openOrder(url.searchParams.get('order'));
    KaliaCenters.decorate();document.title=KaliaCenters.title();
  }
  function pageFoot(){return `<footer class="page-foot"><span>Kalia Operations Studio</span><span>演示数据 · 修改仅保存在当前浏览器</span></footer>`}
  function field(label,id,value,opts={}){
    const attrs=`id="${id}" ${opts.bind?`data-${opts.scope||'role'}="${opts.bind}"`:''} ${opts.required?'required':''} ${opts.min!==undefined?`min="${opts.min}"`:''} ${opts.max!==undefined?`max="${opts.max}"`:''} ${opts.maxlength?`maxlength="${opts.maxlength}"`:''} ${opts.disabled?'disabled':''} ${opts.help?`aria-describedby="${id}-help"`:''}`;
    let control=opts.options?`<select ${attrs}>${opts.options.map(x=>{const v=typeof x==='string'?x:x.value;const t=typeof x==='string'?x:x.label;return `<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(t)}</option>`}).join('')}</select>`:opts.area?`<textarea ${attrs} rows="${opts.rows||3}">${esc(value)}</textarea>`:`<input ${attrs} type="${opts.type||'text'}" value="${esc(value)}" ${opts.placeholder?`placeholder="${esc(opts.placeholder)}"`:''}>`;
    return `<div class="field ${opts.full?'full':''}"><label ${opts.srLabel?'class="sr-only"':''} for="${id}">${esc(label)}${opts.required?'<span class="required" aria-hidden="true">*</span>':''}</label>${control}${opts.help?`<p class="help" id="${id}-help">${esc(opts.help)}</p>`:''}</div>`;
  }
  function switchLine(title,help,key,value,scope='role'){return `<label class="switch-line"><span><strong>${esc(title)}</strong>${help?`<small>${esc(help)}</small>`:''}</span><input type="checkbox" role="switch" class="switch" data-${scope}="${key}" ${value?'checked':''} aria-label="${esc(title)}"></label>`}
  function empty(title,text,action){return `<div class="empty">${icon('search')}<b>${esc(title)}</b><p>${esc(text)}</p>${action?button('重置筛选',action,'small'):''}</div>`}
  function renderPage(){KaliaDetailPages.beforeRender();$('#main').classList.remove('ws-page');if(!KaliaCenters.allowedCurrent()){$('#main').innerHTML='<div class="page-head"><h1>'+esc(currentNavItem().label)+'</h1></div><section class="surface center-empty">当前预览角色没有此功能的查看权限。</section>';return;}if(S.page==='characters')renderCharacters();else if(S.page==='orders')renderOrders();else if(S.page==='tools')renderTools();else if(S.page==='series')Series.render(new URL(S.currentHash.slice(1),ROUTE_BASE).searchParams);else if(S.moduleId==='map')$('#main').innerHTML=Sidebar.workspace('overview')+pageFoot();else Workspace.render(S.moduleId,new URL(S.currentHash.slice(1),ROUTE_BASE).searchParams);KaliaCenters.decorate();}
  function renderCharacters(){
    const rows=database.characters.filter(c=>(!S.charSearch||`${c.name} ${c.id} ${c.category}`.toLowerCase().includes(S.charSearch.toLowerCase()))&&(S.charStatus==='all'||c.enabled===(S.charStatus==='enabled'))&&(S.charCategory==='all'||String(c.category).split('、').includes(S.charCategory))&&(S.charLive==='all'||c.live===(S.charLive==='enabled'))&&(S.charChat==='all'||c.chat===(S.charChat==='enabled')));
    $('#main').innerHTML=`<div class="page-head"><div><div class="eyebrow">${icon('users')} 内容运营</div><h1>角色中心</h1><p class="subtitle">统一维护角色资料、内容素材与互动能力。</p></div><div class="actions"><a class="button small" href="#/workspace?module=content-tags&tab=role-tags" data-route="#/workspace?module=content-tags&tab=role-tags">管理分类与标签</a>${button('新增角色','new-role','primary','','plus')}${button('查看编辑示例','open-role','ghost small','data-id="celia"','edit')}</div></div><section class="surface" aria-label="角色列表"><div class="summary-strip"><span><b>${database.characters.length}</b>全部角色</span><span><b>${database.characters.filter(c=>c.enabled).length}</b>已生效</span><span><b>${database.characters.filter(c=>!c.enabled).length}</b>已停用</span></div><form class="filters" id="character-filter"><div class="field search"><label for="char-search">搜索角色</label><div class="search-input">${icon('search')}<input id="char-search" placeholder="名称、角色编号或分类" value="${esc(S.charSearch)}"></div></div>${field('分类','char-category',S.charCategory,{options:[{value:'all',label:'全部分类'},...[...new Set([...Workspace.taxonomyCatalog('role-tags').filter(x=>x.status==='已启用').map(x=>x.name),...database.characters.flatMap(x=>String(x.category).split('、'))])]]})}${field('生效状态','char-status',S.charStatus,{options:[{value:'all',label:'全部状态'},{value:'enabled',label:'已生效'},{value:'disabled',label:'已停用'}]})}${field('直播状态','char-live',S.charLive,{options:[{value:'all',label:'全部直播状态'},{value:'enabled',label:'直播已开'},{value:'disabled',label:'直播未开'}]})}${field('聊天状态','char-chat',S.charChat,{options:[{value:'all',label:'全部聊天状态'},{value:'enabled',label:'聊天已开'},{value:'disabled',label:'聊天未开'}]})}<button class="button primary" type="submit">筛选</button>${button('重置','reset-characters')}</form>${rows.length?`<div class="table-scroll"><table class="data-table"><thead><tr><th>角色</th><th>分类</th><th>互动能力</th><th>排序</th><th>更新时间</th><th>状态</th><th>操作</th></tr></thead><tbody>${rows.map(c=>`<tr><td><div class="entity"><img class="avatar ${c.id}" src="${esc(c.cover)}" alt="${esc(c.name)} 示意封面"><div><b>${esc(c.name)}</b><small>${esc(c.subtitle)}</small></div></div></td><td><span class="tag">${esc(c.category)}</span></td><td><div class="capabilities"><span class="${c.chat?'on':''}">聊天${c.chat?'已开':'未开'}</span><span class="${c.live?'on':''}">直播${c.live?'已开':'未开'}</span></div></td><td>${c.sort}</td><td class="small nowrap">${esc(c.updated)}</td><td>${badge(c.enabled?'已生效':'已停用',c.enabled?'green':'',true)}</td><td><button class="link-button" data-action="open-role" data-id="${c.id}">编辑角色</button></td></tr>`).join('')}</tbody></table></div>`:empty('没有符合条件的角色','试试其他关键词，或重置筛选条件。','reset-characters')}<div class="pagination"><span>共 ${rows.length} 位角色 · 当前筛选</span><div class="actions"><span>20 条 / 页</span><span class="page-number">1</span></div></div></section>${pageFoot()}`;
  }
  const roleTabs=[['base','基础与展示','file'],['media','照片与视频','image'],['chat','聊天与人设','chat'],['live','直播与关联','video']];
  function openRole(id,tab='base',live='basic'){
    const role=database.characters.find(c=>c.id===id);if(!role)return;RoleDetails.reset(live);S.roleDraft=RoleDetails.prepare(copy(role));S.roleOriginal=copy(S.roleDraft);S.roleTab=roleTabs.some(t=>t[0]===tab)?tab:'base';
    editor.innerHTML=`<div class="modal-head"><div><h2>编辑角色 · <span class="role-header-name">${esc(role.name)}</span> ${badge(role.enabled?'已生效':'已停用',role.enabled?'green':'')}<span id="role-dirty"></span></h2><p>角色编号 DEMO-${esc(id.toUpperCase())} · 内容管理 / 角色中心</p></div><div class="actions"><button class="icon-button" data-action="share" aria-label="分享角色页面">${icon('share')}</button><button class="icon-button" data-action="close-role" aria-label="关闭角色编辑">${icon('close')}</button></div></div><div class="editor-layout"><nav class="editor-nav" aria-label="角色配置分组"><span class="editor-nav-label">角色配置</span>${roleTabs.map(([key,label,symbol])=>`<button type="button" class="${S.roleTab===key?'active':''}" data-action="role-tab" data-tab="${key}" aria-selected="${S.roleTab===key}">${icon(symbol)}${label}</button>`).join('')}</nav><section class="editor-section" id="role-section"></section><aside class="editor-preview" aria-label="角色预览"><div class="preview-caption"><span>前台展示预览</span>${icon('eye')}</div><div class="preview-card"><div class="preview-art"><img id="role-preview-cover" src="${esc(role.cover)}" alt="角色封面预览">${badge('角色主页')}</div><div class="preview-card-body"><h3 class="preview-live-name">${esc(role.name)}</h3><p class="preview-live-subtitle">${esc(role.subtitle)}</p>${button('打开完整预览','role-preview','primary')}</div></div><div class="detail-pairs"><div><span>展示分类</span><b id="role-summary-category">${esc(role.category)}</b></div><div><span>聊天能力</span><b id="role-summary-chat">${role.chat?'已开启':'未开启'}</b></div><div><span>直播能力</span><b id="role-summary-live">${role.live?'已开启':'未开启'}</b></div><div><span>展示顺序</span><b id="role-summary-sort">${role.sort}</b></div></div><p class="scope-note">${icon('lock')}本次编辑仅作用于当前角色。</p></aside></div><div class="modal-foot"><span class="wf-save-scope">当前角色 · 四组配置统一保存</span><div class="actions"><a class="button" href="#/workspace?module=translation&business=角色&query=${encodeURIComponent(role.name)}" data-route="#/workspace?module=translation&business=角色&query=${encodeURIComponent(role.name)}">多语言校对</a>${button('预览','role-preview','','','eye')}${button('取消','close-role')}${button('保存并生效','save-role','primary','id="save-role-button" disabled')}</div></div>`;
    renderRoleSection();KaliaDetailPages.open(editor,'role');window.scrollTo(0,0);
  }
  function renderRoleSection(){
    const r=S.roleDraft;if(!r)return;let html='';
    if(S.roleTab==='base')html=RoleDetails.publicProfile(r);
    else if(S.roleTab==='media')html=RoleDetails.album(r);
    else if(S.roleTab==='chat')html=RoleDetails.chat(r);
    else html=RoleDetails.live(r);
    if(S.roleTab==='base'||S.roleTab==='chat')html+=RoleDetails.extra(r,S.roleTab);
    $('#role-section').innerHTML=html+RoleDetails.more(r);KaliaOperations.enhanceMedia($('#role-section'));document.querySelectorAll('[data-action="role-tab"]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===S.roleTab);b.setAttribute('aria-selected',String(b.dataset.tab===S.roleTab))});refreshRoleChrome();
  }
  function refreshRoleChrome(){if(!S.roleDraft)return;const r=S.roleDraft;$('.role-header-name',editor).textContent=r.name||'未命名角色';$('.preview-live-name',editor).textContent=r.name||'未命名角色';$('.preview-live-subtitle',editor).textContent=r.subtitle||'添加一句话介绍';$('#role-summary-category').textContent=r.category;$('#role-summary-chat').textContent=r.chat?'已开启':'未开启';$('#role-summary-live').textContent=r.live?'已开启':'未开启';$('#role-summary-sort').textContent=r.sort;$('#role-dirty').innerHTML=roleDirty()?badge('未保存','amber'):'';$('#save-role-button').disabled=!roleDirty();$('#role-preview-cover').src=r.cover;const m=$('#media-cover-preview');if(m)m.src=r.cover}
  function changes(before,after,labels){const display=v=>typeof v==='boolean'?(v?'开启':'关闭'):Array.isArray(v)?`${v.length} 项配置`:String(v||'未填写').slice(0,110);return Object.keys(labels).filter(k=>differs(before[k],after[k])).map(k=>({label:labels[k],old:k==='cover'?'原封面':display(before[k]),new:k==='cover'?'已选择新封面':display(after[k])}))}
  function saveRole(){
    const agePresent=S.roleDraft.age!==''&&S.roleDraft.age!==null&&S.roleDraft.age!==undefined;if(!S.roleDraft.name.trim()||agePresent&&(!Number.isFinite(Number(S.roleDraft.age))||Number(S.roleDraft.age)<18||Number(S.roleDraft.age)>120)||!Number.isFinite(Number(S.roleDraft.sort))||Number(S.roleDraft.sort)<0){S.roleTab='base';renderRoleSection();const bad=!S.roleDraft.name.trim()?$('#role-name'):Number(S.roleDraft.sort)<0?$('#role-sort'):$('#role-age');bad.classList.add('invalid');bad.setAttribute('aria-invalid','true');bad.focus();toast(!S.roleDraft.name.trim()?'请填写角色名称。':'请检查年龄与展示顺序。');return}
    const detailsError=RoleDetails.validation(S.roleDraft);if(detailsError){S.roleTab=detailsError.tab;RoleDetails.revealError(detailsError);toast(detailsError.message);return}
    const list=changes(S.roleOriginal,S.roleDraft,{name:'角色名称',subtitle:'一句话介绍',category:'分类',age:'年龄',sort:'展示顺序',landing:'默认落点',bio:'角色简介',enabled:'角色启用',hidden:'发现页隐藏',cover:'角色封面',chat:'允许聊天',opening:'聊天开场白',personality:'性格与行为',voice:'回复语气',live:'允许直播',roomTitle:'直播间标题',heat:'展示热度',series:'关联剧集'}).concat(RoleDetails.changes(S.roleOriginal,S.roleDraft));
    if(!list.length)return;
    showConfirm('确认保存角色配置',`将更新 ${S.roleDraft.name} 的 ${list.length} 项配置，仅影响当前角色。`,()=>{const saved=copy(S.roleDraft);saved.name=saved.name.trim();saved.updated='刚刚';const previous=database.characters;database.characters=database.characters.map(c=>c.id===saved.id?saved:c);if(!persist()){database.characters=previous;return}S.roleDraft=null;S.roleOriginal=null;const savedId=saved.id,savedTab=S.roleTab;performNavigation('#/characters?edit='+encodeURIComponent(savedId)+'&tab='+savedTab);toast('角色配置已保存。')},'保存并生效',list);
  }
  const statusMeta={completed:['已完成','green'],pending:['待支付','amber'],processing:['权益处理中','blue'],closed:['已关闭','']};
  function filteredOrders(){return KaliaData.orders.filter(o=>(!S.orderSearch||`${o.id} ${o.user} ${o.uid} ${o.gateway}`.toLowerCase().includes(S.orderSearch.toLowerCase()))&&(S.orderStatus==='all'||o.status===S.orderStatus)&&(S.orderRange==='all'||o.created.startsWith('2026-12-01'))).filter(o=>(S.orderReview==='all'||o.review===S.orderReview)&&(S.orderChannel==='all'||(S.orderChannel==='mock'?o.channel.includes('Mock'):!o.channel.includes('Mock')))&&(!S.orderStart||o.created.slice(0,10)>=S.orderStart)&&(!S.orderEnd||o.created.slice(0,10)<=S.orderEnd));}
  function renderOrders(){
    const orders=filteredOrders();S.orderPage=Math.min(S.orderPage,Math.max(1,Math.ceil(orders.length/S.orderSize)));
    $('#main').innerHTML=`<div class="page-head"><div><div class="eyebrow">${icon('file')} 商品与交易</div><h1>交易订单</h1><p class="subtitle">从交易状态到权益交付，在同一上下文完成核对。</p></div><div class="actions">${button('导出当前列表','export-orders','','','download')}${button('查看交易示例','open-order','primary','data-id="DEMO-1024"','eye')}</div></div><section class="surface" aria-label="交易订单列表"><div class="summary-strip"><span><b>${KaliaData.orders.length}</b>全部订单</span><span><b>2</b>已完成</span><span><b>1</b>权益处理中</span></div><form class="filters" id="order-filter"><div class="field search"><label for="order-search">搜索订单</label><div class="search-input">${icon('search')}<input id="order-search" placeholder="订单号、用户或网关单号" value="${esc(S.orderSearch)}"></div></div>${field('交易状态','order-status',S.orderStatus,{options:[{value:'all',label:'全部状态'},...Object.entries(statusMeta).map(([value,[label]])=>({value,label}))]})}${field('复核状态','order-review',S.orderReview,{options:[{value:'all',label:'全部复核状态'},{value:'pending_review',label:'待人工核销'},{value:'resolved',label:'已处理复核'}]})}${field('支付渠道','order-channel',S.orderChannel,{options:[{value:'all',label:'全部渠道'},{value:'formal',label:'正式渠道'},{value:'mock',label:'Mock 支付'}]})}${field('建单开始日期','order-start',S.orderStart,{type:'date'})}${field('建单结束日期','order-end',S.orderEnd,{type:'date'})}<button type="submit" class="button primary">查询订单</button>${button('重置','reset-orders')}</form><p class="ws-error" id="order-filter-error" role="alert"></p>${orders.length?`<div class="table-scroll"><table class="data-table"><thead><tr><th>订单 / 商品</th><th>用户</th><th>订单金额</th><th>支付方式</th><th>交易状态</th><th>建单时间</th><th>操作</th></tr></thead><tbody>${orders.slice((S.orderPage-1)*S.orderSize,S.orderPage*S.orderSize).map(o=>`<tr><td><button class="link-button mono" data-action="open-order" data-id="${o.id}">${o.id}</button><small>${esc(o.product)}</small></td><td><b>${o.user}</b><small>${o.uid}</small></td><td class="nowrap">${money(o.total)}</td><td>${esc(o.channel.split(' · ')[0])}</td><td>${badge(...statusMeta[o.status],true)}</td><td class="small">${o.created.slice(0,10)}<small>${o.created.slice(11)}</small></td><td><button class="link-button" data-action="open-order" data-id="${o.id}">查看详情</button></td></tr>`).join('')}</tbody></table></div>`:empty('没有找到订单','可以更换订单状态或关键词后重试。','reset-orders')}<div class="pagination"><span>共 ${orders.length} 笔订单 · 金额以原币种 INR 展示</span><div class="actions">${button('上一页','order-page','small',`data-direction="-1" ${S.orderPage===1?'disabled':''}`)}<span>${S.orderPage} / ${Math.max(1,Math.ceil(orders.length/S.orderSize))}</span>${button('下一页','order-page','small',`data-direction="1" ${S.orderPage*S.orderSize>=orders.length?'disabled':''}`)}<label>每页<select id="order-page-size">${[5,10,20].map(n=>`<option ${n===S.orderSize?'selected':''}>${n}</option>`).join('')}</select></label></div></div></section>${pageFoot()}`;
  }
  function orderTimeline(o){const rows=[['订单创建',o.created,'已固定商品、价格与支付币种。','done']];if(o.status==='closed')rows.push(['订单已关闭','2026-11-30 21:30:12','支付窗口结束，未收到外部付款。','closed']);else{rows.push(['打开收银台',o.created.slice(0,11)+o.created.slice(11),'用户已选择示例支付通道。','done']);rows.push(['支付确认',o.paid,o.received?'收到外部支付确认，金额与订单一致。':'等待用户完成付款。',o.received?'done':'pending']);rows.push(['权益交付',o.fulfilled,o.status==='completed'?'对应权益已发放，记录可核对。':o.status==='processing'?'支付已成功，权益正在处理中。':'将在支付确认后继续。',o.status==='completed'?'done':'pending'])}return `<div class="timeline">${rows.map(([title,time,text,type])=>`<div class="timeline-item ${type}"><span class="timeline-icon"></span><div><h3>${title}</h3><p>${text}</p><time>${time}</time></div></div>`).join('')}</div>`}
  function openOrder(id){S.orderId=id;S.orderTab='overview';renderOrderDialog();orderDialog.showModal()}
  function renderOrderDialog(){
    const o=KaliaData.orders.find(o=>o.id===S.orderId);if(!o)return;
    orderDialog.innerHTML=`<div class="modal-head"><div><h2>订单详情</h2><p>交易、收款与权益分别核对</p></div><div class="actions"><button class="icon-button" data-action="share" aria-label="分享订单页面">${icon('share')}</button><button class="icon-button" data-action="close-order" aria-label="关闭订单详情">${icon('close')}</button></div></div><div class="drawer-content"><div class="order-title-row"><span class="mono">${o.id}</span>${badge(...statusMeta[o.status],true)}</div><div class="order-amount"><span>INR</span>${new Intl.NumberFormat('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}).format(o.total)}</div><p class="money-caption">订单金额 · ${o.type}</p><div class="amount-summary"><div><small>外部实收</small><b>${money(o.received)}</b></div><div><small>权益状态</small><b>${o.status==='completed'?'已发放':o.status==='processing'?'处理中':'未发放'}</b></div></div><div class="tabs" role="tablist" aria-label="订单详情分组"><button role="tab" aria-selected="${S.orderTab==='overview'}" class="${S.orderTab==='overview'?'active':''}" data-action="order-tab" data-tab="overview">交易与权益</button><button role="tab" aria-selected="${S.orderTab==='timeline'}" class="${S.orderTab==='timeline'?'active':''}" data-action="order-tab" data-tab="timeline">事件时间线</button></div>${S.orderTab==='overview'?`<dl class="read-pairs"><div><dt>购买用户</dt><dd><button class="link-button" data-action="order-user">${o.user} · ${o.uid}</button></dd></div><div><dt>商品</dt><dd>${esc(o.product)}</dd></div><div><dt>支付方式</dt><dd>${esc(o.channel)}</dd></div><div><dt>网关单号</dt><dd class="mono">${o.gateway} <button class="icon-button" data-action="copy-text" data-value="${o.gateway}" aria-label="复制网关单号">${icon('copy')}</button></dd></div><div><dt>建单时间</dt><dd>${o.created}</dd></div><div><dt>支付时间</dt><dd>${o.paid}</dd></div></dl><div class="divider"></div><h3>权益交付</h3><div class="info-box ${o.status==='completed'?'green':o.status==='processing'?'amber':''}">${icon(o.status==='completed'?'check':'info')}<span>${o.status==='completed'?'订单与权益记录一致，交付已完成。':o.status==='processing'?'款项已确认，权益交付仍在处理中，可继续查看事件时间线。':o.status==='closed'?'订单已关闭，未收到外部付款，也未发放权益。':'订单等待支付，权益尚未发放。'}</span></div><dl class="read-pairs"><div><dt>交付内容</dt><dd>${o.coins?`${o.coins.toLocaleString()} 金币`:'剧集通行证'}${o.type==='会员订阅'?' + 会员时长':''}</dd></div><div><dt>完成时间</dt><dd>${o.fulfilled}</dd></div></dl><div class="actions">${button('查看事件时间线','order-timeline','','','clock')}${button('复制订单号','copy-text','','data-value="'+o.id+'"','copy')}</div>`:`${orderTimeline(o)}<div class="info-box">${icon('info')}<span>支付结果与权益结果分别记录，便于定位当前流程停留的位置。</span></div>${button('查看节点详情','order-log','small','style="margin-top:18px"','file')}`}</div>`;
  }
  const toolTabs=[['basic','基本信息'],['generation','生成与价格'],['materials','素材与选项']];
  function renderTools(){
    const params=new URL(S.currentHash.slice(1),ROUTE_BASE).searchParams;
    if(S.toolId==='templates')Workspace.render('templates',params);
    else{const configParams=new URLSearchParams(params);configParams.set('tab',S.toolId);configParams.set('panel',params.get('tab')||'generation');Workspace.render('tool-settings',configParams)}
    decorateTools();
  }
  function decorateTools(){if(S.page!=='tools')return;
    const main=$('#main');if(main.querySelector('.ref-tools-directory'))return;const prefix=document.createElement('div');prefix.className='ref-tools-directory';prefix.innerHTML='<div class="page-head"><h1>'+esc(S.toolId==='templates'?'创作工具':KaliaData.tools.find(t=>t.id===S.toolId)?.name||'创作工具')+'</h1><div class="actions"><a class="button" href="#/workspace?module=tool-settings&tab=home" data-route="#/workspace?module=tool-settings&tab=home">配置创作首页</a></div></div><nav class="tools-nav" aria-label="选择创作工具">'+KaliaData.tools.filter(x=>x.id!=='video').map(x=>'<button type="button" data-action="switch-tool" data-id="'+x.id+'" class="'+(x.id===S.toolId||x.id==='photo'&&S.toolId==='video'?'active':'')+'" aria-current="'+(x.id===S.toolId?'page':'false')+'">'+esc(x.id==='photo'?'自定义创作':x.short)+'</button>').join('')+'</nav>';main.querySelector('.page-head')?.remove();main.prepend(prefix);if(['photo','video'].includes(S.toolId)){const modes=document.createElement('nav');modes.className='ops-mode-tabs';modes.setAttribute('aria-label','自定义创作模式');modes.innerHTML=[['photo','照片'],['video','视频']].map(([id,label])=>'<button type="button" class="button small '+(S.toolId===id?'primary':'')+'" data-action="switch-tool" data-id="'+id+'" aria-pressed="'+(S.toolId===id)+'">'+label+'</button>').join('');prefix.append(modes);}
  }
  window.addEventListener('kalia-tool-render',decorateTools);
  function showAux(title,content,foot='',wide=false){if(aux.open)aux.close();aux.classList.toggle('wide',wide);aux.innerHTML=`<div class="modal-head"><div><h2 id="aux-title">${esc(title)}</h2></div><button class="icon-button" data-action="close-aux" aria-label="关闭详情">${icon('close')}</button></div><div class="aux-body">${content}</div>${foot?`<div class="modal-foot">${foot}</div>`:''}`;aux.setAttribute('aria-labelledby','aux-title');KaliaOperations.enhanceMedia(aux);aux.showModal()}
  function guide(){showAux('原型评审指南',`<p>侧栏已包含全站 33 个功能入口，按七组业务任务组织。全部功能入口已补充详细页面，按任务展示指标、内容、配置、用户与流程日志。所有保存、回复和服务操作均为本地原型演示。角色、剧集与工具的演示修改保存在当前浏览器，页面链接可以直接分享。</p><div class="guide-list"><div class="guide-item">${icon('video')}<div><b>剧集与分集管理</b><p>维护剧集、分集与价格，体验草稿、发布检查与线上预览。</p></div>${button('打开示例','guide-series','small')}</div><div class="guide-item">${icon('users')}<div><b>角色分组编辑</b><p>切换资料、素材、人设和直播配置，体验预览与保存。</p></div>${button('打开示例','guide-role','small')}</div><div class="guide-item">${icon('file')}<div><b>交易与权益核对</b><p>查看不同订单状态，区分实收与交付，查看时间线。</p></div>${button('打开示例','guide-order','small')}</div><div class="guide-item">${icon('sparkle')}<div><b>创作工具配置</b><p>切换工具，调整规格和价格，维护素材选项。</p></div>${button('打开示例','guide-tool','small')}</div></div><div class="info-box">${icon('info')}<span>本站使用虚构演示数据，所有配置操作仅作用于当前浏览器。分享链接不会携带本地修改或上传的图片。</span></div><div class="divider"></div><div class="actions">${button('恢复初始演示数据','reset-demo','small')}${button('分享当前页面','share','small','','share')}</div>`)}
  function rolePreview(){const r=S.roleDraft;showAux('角色前台预览',`<div class="preview-card preview-large"><div class="preview-art"><img src="${esc(r.cover)}" alt="${esc(r.name)} 封面">${badge(r.category)}</div><div class="preview-card-body"><h3>${esc(r.name||'未命名角色')}</h3><p>${esc(r.subtitle)}</p><p style="line-height:1.9">${esc(r.bio)}</p><div class="actions">${badge(r.chat?'聊天已开启':'聊天未开启',r.chat?'blue':'')}${badge(r.live?'直播已开启':'直播未开启',r.live?'green':'')}</div></div></div><p class="help" style="text-align:center;margin-top:17px">预览包含当前尚未保存的修改。</p>`)}
  function chooseCover(){showAux('选择角色封面',`<p>选择一张演示素材。选择后可在右侧预览，保存角色时统一生效。</p><div class="asset-grid">${[['assets/celia.svg','角色示意封面'],['assets/coast.svg','海边日落'],['assets/city.svg','城市手记']].map(([src,label])=>`<div class="asset"><button type="button" data-action="apply-cover" data-src="${src}" aria-label="选择${label}"><img src="${src}" alt="${label}" style="display:block;width:100%;height:145px;object-fit:cover"></button><span>${label}</span></div>`).join('')}</div>`)}
  function showOrderUser(){const o=KaliaData.orders.find(x=>x.id===S.orderId);showAux('购买用户',`<div class="profile-hero"><span class="profile-circle">${o.user.slice(0,1)}</span><div><h2>${o.user}</h2><span class="muted small">${o.uid} · 演示账户</span></div></div><dl class="read-pairs"><div><dt>当前订单</dt><dd>${o.id}</dd></div><div><dt>购买商品</dt><dd>${o.product}</dd></div><div><dt>外部付款</dt><dd>${money(o.received)}</dd></div><div><dt>权益状态</dt><dd>${o.status==='completed'?'已发放':o.status==='processing'?'处理中':'未发放'}</dd></div></dl><div class="info-box">${icon('info')}<span>从订单直接核对用户信息，关闭后回到同一笔交易。</span></div>`)}
  async function copyText(text){try{await navigator.clipboard.writeText(text);toast('已复制到剪贴板。');return true}catch{const area=document.createElement('textarea');area.value=text;document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();toast(ok?'已复制到剪贴板。':'请使用浏览器地址栏复制当前链接。');return ok}}
  function exportOrders(){const rows=filteredOrders();const csv='\uFEFF'+[['订单号','用户','商品','订单金额 INR','外部实收 INR','状态','建单时间'],...rows.map(o=>[o.id,o.user,o.product,o.total,o.received,statusMeta[o.status][0],o.created])].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='Kalia-演示订单.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);toast(`已导出 ${rows.length} 笔演示订单。`)}
  document.addEventListener('submit',event=>{event.preventDefault();if(event.target.id==='character-filter'){S.charSearch=$('#char-search').value.trim();S.charStatus=$('#char-status').value;S.charCategory=$('#char-category').value;S.charLive=$('#char-live').value;S.charChat=$('#char-chat').value;renderCharacters()}else if(event.target.id==='order-filter'){S.orderSearch=$('#order-search').value.trim();S.orderStatus=$('#order-status').value;const start=$('#order-start').value,end=$('#order-end').value;if(start&&end&&start>end){$('#order-filter-error').textContent='建单开始日期不能晚于结束日期。';return;}S.orderStart=start;S.orderEnd=end;S.orderReview=$('#order-review').value;S.orderChannel=$('#order-channel').value;S.orderPage=1;S.orderRange='all';renderOrders()}else if(event.target.id==='role-form')saveRole()});
  function bindInput(event){
    const el=event.target;
    if(el.id==='order-page-size'){S.orderSize=Number(el.value);S.orderPage=1;renderOrders();return;}if(el.dataset.role&&S.roleDraft){const key=el.dataset.role;S.roleDraft[key]=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''?'':Number(el.value)):el.value;el.classList.remove('invalid');el.removeAttribute('aria-invalid');if(['chat','live'].includes(key)){renderRoleSection();$(`[data-role="${key}"]`,editor)?.focus()}else refreshRoleChrome()}

  }
  document.addEventListener('input',event=>{if(event.target.id==='nav-search'){S.navQuery=event.target.value;refreshSidebar();return}if(event.target.type!=='checkbox')bindInput(event)});
  document.addEventListener('change',event=>{if(event.target.type==='checkbox'||event.target.tagName==='SELECT')bindInput(event);if(event.target.id==='cover-file'){const file=event.target.files?.[0];if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){toast('请选择不超过 5 MB 的 PNG、JPG 或 WebP 图片。');return}const reader=new FileReader();reader.onload=()=>{S.roleDraft.cover=reader.result;refreshRoleChrome();toast('封面已替换，可预览后保存。')};reader.readAsDataURL(file)}});
  document.addEventListener('click',event=>{
    const route=event.target.closest('[data-route]');if(route){event.preventDefault();closeCompactFlyout();navigate(route.dataset.route);return}
    const target=event.target.closest('[data-action]');if(!target)return;const a=target.dataset.action;
    if(a==='nav-compact-group'){navigateNavGroup(target.dataset.group,true);return}
    if(a==='toggle-sidebar-mode'){S.navCompact=!S.navCompact;S.navQuery='';S.navSearchOpen=false;try{localStorage.setItem('kalia-navigation-mode',S.navCompact?'icons':'expanded')}catch{}syncNavigationLayout();$('.nav-collapse-toggle')?.focus();requestAnimationFrame(()=>$('.nav-icon-pages [aria-current="page"]')?.scrollIntoView({block:'nearest'}));return}
    if(a==='toggle-nav'){const open=!document.body.classList.contains('mobile-nav');syncMobileNavigation(open);if(open)($('.nav-domains [aria-pressed="true"]')||$('.nav-domain-home'))?.focus();else $('.mobile-toggle')?.focus();return}
    if(a==='nav-group'){navigateNavGroup(target.dataset.group);return}
    if(a==='nav-current-group'){S.navGroup=currentNavItem().groupId||null;S.navQuery='';S.navSearchOpen=false;refreshSidebar();return}
    if(a==='nav-clear'){S.navQuery='';refreshSidebar();$('#nav-search').focus();return}
    if(a==='share'){copyText(location.href).then(ok=>{if(!ok)return;const original=target.innerHTML,label=target.getAttribute('aria-label');target.innerHTML=icon('check')+(target.classList.contains('icon-button')?'':'<span>链接已复制</span>');target.setAttribute('aria-label','分享链接已复制');setTimeout(()=>{target.innerHTML=original;if(label)target.setAttribute('aria-label',label)},2200)});return}
    if(a==='guide'){guide();return}
    if(a==='confirm-cancel'){confirm.close();S.confirm=null;return}
    if(a==='confirm-proceed'){const fn=S.confirm;confirm.close();S.confirm=null;if(fn)fn();return}
    if(a==='close-aux'){if(!RoleDetails.closeAux())aux.close();return}
    if(a==='guide-role'){navigate('#/characters?edit=celia&tab=base');return}
    if(a==='guide-order'){navigate('#/orders?order=DEMO-1024');return}
    if(a==='guide-tool'){navigate('#/tools?tool=video&tab=generation');return}
    if(a==='guide-series'){navigate('#/series');return}
    if(a==='reset-demo'){showConfirm('恢复初始演示数据？','这会清除当前浏览器中保存的演示修改，恢复本站的初始配置。',()=>{database={version:1,characters:copy(KaliaData.characters),tools:copy(KaliaData.tools)};persist();Series.reset();Workspace.reset();discard();performNavigation('#/characters');toast('已恢复初始演示数据。')},'恢复初始数据');return}
    if(a==='new-role'){const id='demo-role-'+Date.now();const entry={...copy(KaliaData.characters[0]),id,name:'新建角色',subtitle:'',bio:'',opening:'',personality:'',enabled:false,live:false,chat:true,hidden:true,updated:new Intl.DateTimeFormat('sv-SE',{dateStyle:'short',timeStyle:'short'}).format(new Date())};delete entry.details;entry.series='';database.characters.unshift(entry);if(persist()){navigate('#/characters?edit='+id+'&tab=base');toast('已创建本地演示角色，保存资料后可启用。')}else database.characters=database.characters.filter(role=>role.id!==id);return}
    if(a==='open-role'){navigate(`#/characters?edit=${target.dataset.id}&tab=base`);return}
    if(a==='close-role'){navigate('#/characters');return}
    if(a==='role-tab'){S.roleTab=target.dataset.tab;setQuery({tab:S.roleTab});renderRoleSection();return}
    if(a==='role-preview'){rolePreview();return}
    if(a==='save-role'){saveRole();return}
    if(a==='choose-cover'){chooseCover();return}
    if(a==='upload-cover'){$('#cover-file').click();return}
    if(a==='apply-cover'){S.roleDraft.cover=target.dataset.src;aux.close();refreshRoleChrome();return}
    if(a==='reset-characters'){S.charSearch='';S.charStatus='all';S.charCategory='all';S.charLive='all';S.charChat='all';renderCharacters();return}
    if(a==='open-order'){navigate('#/orders?order='+target.dataset.id);return}
    if(a==='close-order'){navigate('#/orders');return}
    if(a==='order-tab'){S.orderTab=target.dataset.tab;renderOrderDialog();return}
    if(a==='order-timeline'){S.orderTab='timeline';renderOrderDialog();return}
    if(a==='order-user'){navigate(Workspace.userRoute(KaliaData.orders.find(o=>o.id===S.orderId)));return}
    if(a==='order-log'){const o=KaliaData.orders.find(x=>x.id===S.orderId);showAux('订单节点详情',`${orderTimeline(o)}<details class="technical"><summary>查看演示节点数据</summary><pre>${esc(JSON.stringify({order:o.id,currency:'INR',received:o.received,payment:o.received>0?'confirmed':'not_confirmed',entitlement:o.status==='completed'?'fulfilled':o.status==='processing'?'processing':'not_issued'},null,2))}</pre></details>`);return}
    if(a==='copy-text'){copyText(target.dataset.value);return}
    if(a==='order-page'){S.orderPage+=Number(el.dataset.direction);renderOrders();}if(a==='export-orders'){exportOrders();return}
    if(a==='reset-orders'){S.orderSearch='';S.orderStatus='all';S.orderRange='all';S.orderReview='all';S.orderChannel='all';S.orderStart='';S.orderEnd='';S.orderPage=1;renderOrders();return}
    if(a==='switch-tool'){navigate('#/tools?tool='+target.dataset.id+'&tab=generation');return}
  });
  document.addEventListener('keydown',event=>{
    const modalOpen=!!document.querySelector('dialog[open]');
    if(event.key==='Tab'&&!modalOpen&&document.body.classList.contains('mobile-nav')){const targets=[...$('.sidebar').querySelectorAll('a[href],button:not([disabled]),input')].filter(el=>!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');const first=targets[0],last=targets[targets.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!modalOpen){event.preventDefault();S.navSearchOpen=true;refreshSidebar();if(window.matchMedia('(max-width:800px)').matches)syncMobileNavigation(true);$('#nav-search').focus();return}
    if(event.target.id==='nav-search'){
      if(event.key==='Escape'&&S.navQuery){event.preventDefault();S.navQuery='';refreshSidebar();return}
      if(event.key==='Escape'&&S.navSearchOpen&&(S.navCompact||currentNavItem().id==='overview')){event.preventDefault();S.navSearchOpen=false;refreshSidebar();if(document.body.classList.contains('mobile-nav')){syncMobileNavigation(false);$('.mobile-toggle')?.focus()}return}
      if(event.key==='ArrowDown'){event.preventDefault();[...document.querySelectorAll('#sidebar-tree .nav-entry')].find(link=>link.getClientRects().length)?.focus();return}
      if(event.key==='Enter'&&S.navQuery.trim()){const results=KaliaCenters.visibleWorkspaces().filter(item=>Sidebar.matches(item,S.navQuery));if(results.length===1){event.preventDefault();navigate(results[0].route)}return}
    }
    if(event.key==='Escape'&&!modalOpen&&document.body.classList.contains('mobile-nav')){syncMobileNavigation(false);$('.mobile-toggle')?.focus()}
  });
  let compactFlyoutTimer;
  function closeCompactFlyout(restoreFocus=false){clearTimeout(compactFlyoutTimer);const menu=$('#nav-group-flyout'),group=menu?.dataset.group;menu?.remove();document.querySelectorAll('.nav-icon-domain').forEach(el=>{el.classList.remove('open');el.setAttribute('aria-expanded','false')});if(restoreFocus&&group)$('.nav-icon-domain[data-group="'+group+'"]')?.focus()}
  function openCompactFlyout(groupId,focusFirst=false){
    if(!document.body.classList.contains('nav-icons-only')||document.querySelector('dialog[open]'))return;
    clearTimeout(compactFlyoutTimer);hideNavTooltip();const group=KaliaCenters.visibleGroups().find(item=>item.id===groupId);if(!group)return;
    if(S.navSearchOpen){S.navSearchOpen=false;S.navQuery='';refreshSidebar()}
    let menu=$('#nav-group-flyout');if(menu?.dataset.group!==groupId){closeCompactFlyout();menu=document.createElement('nav');menu.id='nav-group-flyout';menu.className='nav-group-flyout';menu.dataset.group=groupId;menu.setAttribute('aria-label',group.label+'页面');menu.innerHTML='<h2>'+esc(group.label)+'</h2>'+group.items.map(item=>'<a href="'+esc(item.route)+'" data-route="'+esc(item.route)+'" data-module="'+item.id+'" '+(item.id===currentNavItem().id?'aria-current="page"':'')+'>'+esc(item.label)+'</a>').join('');document.body.append(menu)}
    const trigger=$('.nav-icon-domain[data-group="'+groupId+'"]');trigger.classList.add('open');trigger.setAttribute('aria-expanded','true');const rect=trigger.getBoundingClientRect();menu.style.left=(rect.right+10)+'px';menu.style.top=Math.max(8,Math.min(innerHeight-menu.offsetHeight-12,rect.top))+'px';if(focusFirst)menu.querySelector('a')?.focus();
  }
  function deferCloseCompactFlyout(){clearTimeout(compactFlyoutTimer);compactFlyoutTimer=setTimeout(()=>{const menu=$('#nav-group-flyout');if(!menu?.matches(':hover')&&!menu?.contains(document.activeElement)&&!$('.nav-icon-domain:hover'))closeCompactFlyout()},180)}
  document.addEventListener('pointerover',event=>{const trigger=event.target.closest?.('.nav-icon-domain');if(trigger){clearTimeout(compactFlyoutTimer);compactFlyoutTimer=setTimeout(()=>openCompactFlyout(trigger.dataset.group),90)}else if(event.target.closest?.('#nav-group-flyout'))clearTimeout(compactFlyoutTimer)});
  document.addEventListener('pointerout',event=>{const region=event.target.closest?.('.nav-icon-domain,#nav-group-flyout');if(region&&!region.contains(event.relatedTarget))deferCloseCompactFlyout()});
  document.addEventListener('click',event=>{if(!event.target.closest?.('.nav-icon-domain,#nav-group-flyout'))closeCompactFlyout()});
  document.addEventListener('focusin',event=>{if($('#nav-group-flyout')&&!event.target.closest?.('.nav-icon-domain,#nav-group-flyout'))closeCompactFlyout()});
  document.addEventListener('keydown',event=>{const trigger=event.target.closest?.('.nav-icon-domain'),menu=$('#nav-group-flyout');if(trigger&&['ArrowRight','ArrowDown'].includes(event.key)){event.preventDefault();openCompactFlyout(trigger.dataset.group,true)}else if(menu&&event.key==='Escape'){event.preventDefault();closeCompactFlyout(true)}else if(menu&&menu.contains(event.target)&&['ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();const links=[...menu.querySelectorAll('a')],index=links.indexOf(document.activeElement);links[(index+(event.key==='ArrowDown'?1:-1)+links.length)%links.length]?.focus()}});
  function hideNavTooltip(){const tip=$('#nav-icon-tooltip');if(tip)tip.remove()}
  function showNavTooltip(event){const link=event.target.closest?.('[data-nav-tip]');if(!link||!document.body.classList.contains('nav-icons-only'))return;hideNavTooltip();const tip=document.createElement('div');tip.id='nav-icon-tooltip';tip.className='nav-icon-tooltip';tip.setAttribute('role','tooltip');tip.textContent=link.dataset.navTip;document.body.append(tip);const rect=link.getBoundingClientRect();tip.style.left=(rect.right+12)+'px';tip.style.top=Math.min(innerHeight-tip.offsetHeight-8,Math.max(8,rect.top+(rect.height-tip.offsetHeight)/2))+'px'}
  document.addEventListener('pointerover',showNavTooltip);
  document.addEventListener('focusin',showNavTooltip);
  document.addEventListener('pointerout',event=>{const link=event.target.closest?.('[data-nav-tip]');if(link&&!link.contains(event.relatedTarget))hideNavTooltip()});
  document.addEventListener('focusout',event=>{if(event.target.matches?.('[data-nav-tip]'))hideNavTooltip()});
  document.addEventListener('scroll',()=>{hideNavTooltip();requestAnimationFrame(()=>{const hovered=$('.nav-icon-pages .nav-icon-link:hover');if(hovered)showNavTooltip({target:hovered})})},true);
  document.addEventListener('keydown',event=>{if(event.key==='Escape')hideNavTooltip()});
  window.matchMedia('(max-width:800px)').addEventListener('change',()=>{syncNavigationLayout();syncMobileNavigation(false)});
  editor.addEventListener('cancel',event=>{event.preventDefault();navigate('#/characters')});
  orderDialog.addEventListener('cancel',event=>{event.preventDefault();navigate('#/orders')});
  window.addEventListener('hashchange',()=>{if(KaliaCenters.handleHistory())return;const next=location.hash;if(dirty()&&next!==S.currentHash){history.replaceState(null,'',S.currentHash);askDiscard(()=>performNavigation(next))}else applyRoute()});
  window.addEventListener('beforeunload',event=>{if(dirty()){event.preventDefault();event.returnValue=''}});
  RoleDetails.init({setQuery,globalRules:()=>Workspace.globalRules(),seriesCatalog:()=>Series.catalog(),replySpecs:()=>Workspace.roleReplySpecs(),getDraft:()=>S.roleDraft,render:renderRoleSection,changed:refreshRoleChrome,showConfirm,showAux,toast,esc,field,switchLine,deleteRole:()=>{const role=S.roleDraft;if(!role)return;showConfirm('永久删除演示角色？','仅删除当前浏览器中的角色及其本地配置。',()=>{const previous=database.characters;database.characters=database.characters.filter(r=>r.id!==role.id);if(!persist()){database.characters=previous;return}S.roleDraft=null;S.roleOriginal=null;RoleDetails.reset();performNavigation('#/characters');toast('演示角色已删除。')},'确认删除')}});
  Series.init({navigate,setQuery,showConfirm,toast,showAux,esc,icon,button});
  Workspace.init({navigate,setQuery,showConfirm,toast,showAux,esc,icon,button});
  KaliaCenters.initApp({source:()=>S.page==='workspace'?S.moduleId:S.page,hash:()=>S.currentHash,navigate,direct:performNavigation,setQuery,toast,showConfirm,showAux,characters:()=>copy(database.characters),isDirty:dirty,discard,localDirty:()=>roleDirty()||RoleDetails.dirty()||Series.dirty()||toolDirty(),snapshot:()=>copy(S),restore:snapshot=>{Object.assign(S,snapshot);history.replaceState(null,'',S.currentHash);document.title=KaliaCenters.title();},series:Series,role:RoleDetails});
  applyRoute();
})();

