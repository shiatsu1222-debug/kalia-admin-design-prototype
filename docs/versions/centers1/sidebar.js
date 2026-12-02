window.KaliaSidebar = (() => {
  const navigation={get items(){return window.KaliaCenters?.visibleWorkspaces()||KaliaNavigation.workspaces||KaliaNavigation.items},get groups(){return window.KaliaCenters?.visibleGroups()||KaliaNavigation.workspaceGroups||KaliaNavigation.groups},get overview(){return KaliaNavigation.workspaces?.[0]||KaliaNavigation.overview}};
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const symbols={
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    folder:'M3 4h6l2 3h10v13H3V4Z',
    sparkle:'m12 3 2.7 6.3L21 12l-6.3 2.7L12 21l-2.7-6.3L3 12l6.3-2.7L12 3Z',
    box:'m21 8-9-5-9 5 9 5 9-5ZM3 8v9l9 5 9-5V8M12 13v9',
    users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    chart:'M4 3v17h17M8 15v-4M13 15V7M18 15v-6',
    activity:'M3 5h18v14H3zM6 12h3l2-4 3 8 2-4h2',
    shield:'M12 3 3 7v5c0 5 9 10 9 10s9-5 9-10V7l-9-4Zm-4 9 3 3 5-6',
    search:'M21 21l-4.5-4.5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    close:'m6 6 12 12M6 18 18 6',
    chevron:'m9 5 7 7-7 7',
    expand:'m8 8 4-4 4 4M8 16l4 4 4-4',
    collapse:'m8 4 4 4 4-4M8 20l4-4 4 4'
  };
  symbols.panel='M3 3h18v18H3zM9 3v18m6-14-3 5 3 5';
  const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[name]||symbols.grid}"/></svg>`;
  const matches=(item,query)=>[item.label,item.originalName,item.description,navigation.groups.find(group=>group.items.some(child=>child.id===item.id))?.label,...(item.aliases||[])].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  function link(item,activeId,home=false){
    const active=item.id===activeId;
    return `<a class="nav-link nav-entry ${home?'nav-home':''} ${active?'active':''}" href="${escape(item.route)}" data-route="${escape(item.route)}" data-module="${item.id}" ${active?'aria-current="page"':''}>${home?icon('grid'):''}<span>${escape(item.label)}</span></a>`;
  }
  function tree(activeId,selectedGroup,query=''){
    const searching=Boolean(query.trim());
    const results=navigation.items.filter(item=>matches(item,query));
    if(!searching){
      const group=navigation.groups.find(group=>group.id===selectedGroup);
      if(group)return `<div class="nav-section-links" aria-label="${escape(group.label)}功能">${group.items.map(item=>link(item,activeId)).join('')}</div>`;
      return `<p class="nav-orientation">选择业务分区，查看相关功能</p><div class="nav-domain-index">${navigation.groups.map(group=>`<button type="button" data-action="nav-group" data-group="${group.id}"><span>${escape(group.label)}</span>${icon('chevron')}</button>`).join('')}</div>`;
    }
    const home=matches(navigation.overview,query)?link(navigation.overview,activeId,true):'';
    const groups=navigation.groups.map(group=>{
      const items=group.items.filter(item=>matches(item,query));
      if(!items.length)return '';
      return `<section class="nav-search-group"><h3>${escape(group.label)}</h3><div>${items.map(item=>link(item,activeId)).join('')}</div></section>`;
    }).join('');
    if(!results.length)return `<div class="nav-empty"><b>没有找到相关功能</b><p>试试“订单”“会员”或“日志”</p><button type="button" data-action="nav-clear">清除搜索</button></div>`;
    return `<p class="nav-result-count" role="status">找到 ${results.length} 个功能</p>${home}${groups}`;
  }
  function heading(selectedGroup,query=''){
    return query.trim()?'搜索全站功能':navigation.groups.find(group=>group.id===selectedGroup)?.label||'工作台';
  }
  function compact(activeId){const current=navigation.items.find(item=>item.id===activeId);return '<nav class="nav-icon-pages" aria-label="主功能快捷导航"><a class="nav-icon-link '+(activeId==='overview'?'active':'')+'" href="'+navigation.overview.route+'" data-route="'+navigation.overview.route+'" data-module="overview" data-nav-tip="经营概览" aria-label="经营概览" '+(activeId==='overview'?'aria-current="page"':'')+'>'+icon('grid')+'</a><div class="nav-domain-divider"></div>'+navigation.groups.map(group=>'<button type="button" class="nav-icon-link nav-icon-domain '+(current?.groupId===group.id?'active':'')+'" data-action="nav-compact-group" data-group="'+group.id+'" aria-label="'+escape(group.label)+'" aria-expanded="false" aria-controls="nav-group-flyout" '+(current?.groupId===group.id?'aria-current="true"':'')+'>'+icon(group.icon)+'</button>').join('')+'</nav>'}
  function render(activeId,selectedGroup,query=''){
    const selected=selectedGroup||'overview';
    return `<aside id="sidebar-navigation" class="sidebar sidebar-v3" aria-label="后台导航"><a class="brand" aria-label="Kalia 经营概览" href="${navigation.overview.route}" data-route="${navigation.overview.route}"><img src="assets/mark.svg" alt=""><span><strong>Kalia</strong><small>运营工作台</small></span></a><button type="button" class="nav-mobile-close" data-action="toggle-nav" aria-label="关闭导航">${icon('close')}</button><nav class="nav-domains" aria-label="业务分区"><a class="nav-domain nav-domain-home ${activeId==='overview'?'current':''}" href="${navigation.overview.route}" data-route="${navigation.overview.route}" ${activeId==='overview'?'aria-current="page"':''}>${icon('grid')}<span>经营概览</span></a><div class="nav-domain-divider"></div>${navigation.groups.map(group=>`<button type="button" class="nav-domain ${group.id===selected?'selected':''}" data-action="nav-group" data-group="${group.id}" aria-label="${escape(group.label)}" aria-pressed="${group.id===selected}" aria-controls="sidebar-tree">${icon(group.icon)}<span>${escape(group.label)}</span></button>`).join('')}</nav>${compact(activeId)}<div class="nav-panel"><h2 class="nav-panel-heading" id="nav-panel-heading">${escape(heading(selectedGroup,query))}</h2><div class="nav-search-wrap"><label class="sr-only" for="nav-search">搜索全部功能</label>${icon('search')}<input type="search" id="nav-search" placeholder="搜索全站功能" title="搜索全站功能（Ctrl / ⌘ K）" value="${escape(query)}" autocomplete="off" aria-controls="sidebar-tree"><button type="button" class="nav-search-clear" data-action="nav-clear" aria-label="清除功能搜索" ${query?'':'hidden'}>${icon('close')}</button></div><nav class="sidebar-tree" id="sidebar-tree" aria-labelledby="nav-panel-heading">${tree(activeId,selectedGroup,query)}</nav><div class="nav-panel-footer"><button type="button" class="nav-return" data-action="nav-current-group" ${(navigation.items.find(item=>item.id===activeId)?.groupId||null)===selectedGroup?'hidden':''}>返回当前页面分区</button><a href="#/workspace?module=map" data-route="#/workspace?module=map">${icon('grid')}<span>全站功能地图</span>${icon('chevron')}</a></div></div><button type="button" class="nav-collapse-toggle" data-action="toggle-sidebar-mode" aria-label="收起侧边栏" aria-controls="sidebar-navigation" aria-expanded="true">${icon('panel')}</button></aside>`;
  }
  function workspace(moduleId){
    const item=navigation.items.find(item=>item.id===moduleId)||navigation.overview;
    if(item.id==='overview')return `<div class="page-head"><div><div class="eyebrow">工作台 / 全站导航</div><h1>全站功能地图</h1><p class="subtitle">按工作任务查找功能，从这里进入对应的业务工作区。</p></div><span class="badge blue">功能地图</span></div><div class="navigation-intro"><div><h2>全站功能，按业务查找</h2><p>21 个工作区按 7 个业务分组组织，经营概览独立置顶。左侧业务分区始终可见，选择分区后查看相关功能；也可以搜索全站名称与业务关键词。</p></div><div class="navigation-totals"><span><b>7</b>业务分组</span><span><b>21</b>工作区</span></div></div><section class="navigation-map" aria-label="全站功能地图">${navigation.groups.map(group=>`<article class="navigation-map-group"><div class="map-heading"><span class="map-group-icon">${icon(group.icon)}</span><div><h2>${escape(group.label)}</h2><span>${group.items.length} 个功能</span></div></div><p>${escape(group.description)}</p><div class="map-links">${group.items.map(item=>`<a href="${escape(item.route)}" data-route="${escape(item.route)}"><span>${escape(item.label)}</span>${icon('chevron')}</a>`).join('')}</div></article>`).join('')}</section>`;
    const group=navigation.groups.find(group=>group.id===item.groupId);
    const examples=navigation.items.filter(item=>item.interactive);
    return `<div class="page-head"><div><div class="eyebrow">${escape(group.label)}</div><h1>${escape(item.label)}</h1><p class="subtitle">${escape(item.description)}</p></div><span class="badge blue">导航结构预览</span></div><div class="module-location"><span>${icon(group.icon)}${escape(group.label)}</span>${icon('chevron')}<b>${escape(item.label)}</b><small>当前功能归属</small></div><div class="module-preview-grid"><section class="surface"><div class="surface-head"><h2>在这里完成的工作</h2></div><div class="surface-body"><ol class="module-tasks">${item.tasks.map(task=>`<li>${escape(task)}</li>`).join('')}</ol><p class="module-preview-note">此页用于评审功能归属与导航路径。具体交互可通过下方四个代表页体验。</p></div></section><section class="surface"><div class="surface-head"><h2>同组功能</h2><span class="small muted">${group.items.length} 项</span></div><div class="module-peer-links">${group.items.map(peer=>`<a href="${escape(peer.route)}" data-route="${escape(peer.route)}" class="${peer.id===item.id?'current':''}"><span>${escape(peer.label)}</span>${peer.id===item.id?'<small>当前页面</small>':icon('chevron')}</a>`).join('')}</div></section></div><section class="interactive-examples"><div class="section-heading">可体验的交互代表页</div><div>${examples.map(example=>`<a href="${escape(example.route)}" data-route="${escape(example.route)}"><b>${escape(example.label)}</b><span>${escape(example.description)}</span></a>`).join('')}</div></section>`;
  }
  return {render,tree,workspace,matches,heading};
})();
