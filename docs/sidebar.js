window.KaliaSidebar = (() => {
  const navigation=window.KaliaNavigation;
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
  const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[name]||symbols.grid}"/></svg>`;
  const matches=(item,query)=>[item.label,item.originalName,item.description,navigation.groups.find(group=>group.items.some(child=>child.id===item.id))?.label,...(item.aliases||[])].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  function link(item,activeId,home=false){
    const active=item.id===activeId;
    return `<a class="nav-link nav-entry ${home?'nav-home':''} ${active?'active':''}" href="${escape(item.route)}" data-route="${escape(item.route)}" data-module="${item.id}" ${active?'aria-current="page"':''}>${home?icon('grid'):''}<span>${escape(item.label)}</span>${active?'<span class="nav-current-mark" aria-hidden="true"></span>':''}</a>`;
  }
  function tree(activeId,openGroups,query=''){
    const searching=Boolean(query.trim());
    const results=navigation.items.filter(item=>matches(item,query));
    const home=!searching||matches(navigation.overview,query)?link(navigation.overview,activeId,true):'';
    const groups=navigation.groups.map(group=>{
      const items=searching?group.items.filter(item=>matches(item,query)):group.items;
      if(!items.length)return '';
      const containsCurrent=group.items.some(item=>item.id===activeId);
      const expanded=searching||openGroups.includes(group.id);
      const heading=`${icon(group.icon)}<span>${escape(group.label)}</span><span class="nav-group-count" aria-label="${items.length} 项功能">${items.length}</span>`;
      return `<section class="nav-group-v2 ${containsCurrent?'contains-current':''}"><h2>${searching?`<span class="nav-group-static">${heading}</span>`:`<button type="button" class="nav-group-toggle" data-action="nav-group" data-group="${group.id}" aria-expanded="${expanded}" aria-controls="nav-children-${group.id}">${heading}<span class="nav-chevron">${icon('chevron')}</span></button>`}</h2><div class="nav-children" id="nav-children-${group.id}" ${expanded?'':'hidden'}>${items.map(item=>link(item,activeId)).join('')}</div></section>`;
    }).join('');
    if(searching&&!results.length)return `<div class="nav-empty"><b>没有找到相关功能</b><p>试试“订单”“会员”或“日志”</p><button type="button" data-action="nav-clear">清除搜索</button></div>`;
    return `${searching?`<p class="nav-result-count" role="status">找到 ${results.length} 个功能</p>`:''}${home}${groups}`;
  }
  function render(activeId,openGroups,query=''){
    const allOpen=navigation.groups.every(group=>openGroups.includes(group.id));
    return `<aside class="sidebar sidebar-v2" aria-label="后台导航"><a class="brand" href="${navigation.overview.route}" data-route="${navigation.overview.route}"><img src="assets/mark.svg" alt=""><span><strong>Kalia</strong><small>运营工作台</small></span></a><div class="nav-search-wrap"><label class="sr-only" for="nav-search">搜索全部功能</label>${icon('search')}<input type="search" id="nav-search" placeholder="搜索全部功能" value="${escape(query)}" autocomplete="off" aria-controls="sidebar-tree"><button type="button" class="nav-search-clear" data-action="nav-clear" aria-label="清除功能搜索" ${query?'':'hidden'}>${icon('close')}</button><kbd ${query?'hidden':''}>Ctrl K</kbd></div><div class="nav-section-heading"><span>全部功能</span><button type="button" data-action="nav-expand-all" aria-label="${allOpen?'收起全部分组':'展开全部分组'}" title="${allOpen?'收起全部分组':'展开全部分组'}">${icon(allOpen?'collapse':'expand')}<span>${allOpen?'收起':'展开'}</span></button></div><nav class="sidebar-tree" id="sidebar-tree" aria-label="全站功能分组">${tree(activeId,openGroups,query)}</nav><div class="sidebar-bottom sidebar-bottom-v2"><div class="nav-scope"><span>全站导航</span><b>33 个功能入口</b></div><button class="nav-guide" type="button" data-action="guide">${icon('grid')}<span>原型评审指南</span><span class="nav-guide-tag">3 个交互示例</span></button></div></aside>`;
  }
  function workspace(moduleId){
    const item=navigation.items.find(item=>item.id===moduleId)||navigation.overview;
    if(item.id==='overview')return `<div class="page-head"><div><div class="eyebrow">工作台 / 全站导航</div><h1>经营概览</h1><p class="subtitle">按工作任务查找功能，从这里进入对应的业务工作区。</p></div><span class="badge blue">导航结构预览</span></div><div class="navigation-intro"><div><h2>完整的功能，一目了然</h2><p>33 个入口按 7 个业务分组组织，经营概览独立置顶。展开侧栏分组，或搜索名称与关键词，快速定位功能。</p></div><div class="navigation-totals"><span><b>7</b>业务分组</span><span><b>33</b>功能入口</span></div></div><section class="navigation-map" aria-label="全站功能地图">${navigation.groups.map(group=>`<article class="navigation-map-group"><div class="map-heading"><span class="map-group-icon">${icon(group.icon)}</span><div><h2>${escape(group.label)}</h2><span>${group.items.length} 个功能</span></div></div><p>${escape(group.description)}</p><div class="map-links">${group.items.map(item=>`<a href="${escape(item.route)}" data-route="${escape(item.route)}"><span>${escape(item.label)}</span>${item.interactive?'<small>交互示例</small>':''}${icon('chevron')}</a>`).join('')}</div></article>`).join('')}</section>`;
    const group=navigation.groups.find(group=>group.id===item.groupId);
    const examples=navigation.items.filter(item=>item.interactive);
    return `<div class="page-head"><div><div class="eyebrow">${escape(group.label)}</div><h1>${escape(item.label)}</h1><p class="subtitle">${escape(item.description)}</p></div><span class="badge blue">导航结构预览</span></div><div class="module-location"><span>${icon(group.icon)}${escape(group.label)}</span>${icon('chevron')}<b>${escape(item.label)}</b><small>当前功能归属</small></div><div class="module-preview-grid"><section class="surface"><div class="surface-head"><h2>在这里完成的工作</h2></div><div class="surface-body"><ol class="module-tasks">${item.tasks.map(task=>`<li>${escape(task)}</li>`).join('')}</ol><p class="module-preview-note">此页用于评审功能归属与导航路径。具体交互可通过下方三个代表页体验。</p></div></section><section class="surface"><div class="surface-head"><h2>同组功能</h2><span class="small muted">${group.items.length} 项</span></div><div class="module-peer-links">${group.items.map(peer=>`<a href="${escape(peer.route)}" data-route="${escape(peer.route)}" class="${peer.id===item.id?'current':''}"><span>${escape(peer.label)}</span>${peer.id===item.id?'<small>当前页面</small>':icon('chevron')}</a>`).join('')}</div></section></div><section class="interactive-examples"><div class="section-heading">可体验的交互代表页</div><div>${examples.map(example=>`<a href="${escape(example.route)}" data-route="${escape(example.route)}"><b>${escape(example.label)}</b><span>${escape(example.description)}</span></a>`).join('')}</div></section>`;
  }
  return {render,tree,workspace,matches};
})();
