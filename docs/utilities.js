// Prototype-only workspace utilities. Business records and sidebar structure keep their owners.
window.KaliaUtilities=(()=>{
  'use strict';
  const $=(s,r=document)=>r?.querySelector(s),R=KaliaRestoration,Centers=KaliaCenters;
  const PREF='kalia-workspace-preferences-v1',SESSION='kalia-demo-session-v1',REFRESH='kalia-workspace-refresh-v1';
  const modes=['light','dark','system'],accents={blue:'#3b5ccc',teal:'#0f766e',violet:'#7c3aed',slate:'#475569'};
  const paths={close:'M6 6l12 12M6 18 18 6',refresh:'M20 7v5h-5M4 17v-5h5M6 7a7 7 0 0 1 11.5-2L20 8M4 16l2.5 3A7 7 0 0 0 18 17',full:'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5',exit:'M9 3v6H3M15 3v6h6M3 15h6v6M21 15h-6v6',front:'M14 3h7v7M21 3 10 14M10 3H3v18h18v-7',theme:'M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 0-4h-1a1 1 0 0 1 0-2h3a5 5 0 0 0 5-5c0-4-4-7-9-7ZM7 8h.01M12 6h.01M17 9h.01M6 13h.01'};
  const icon=name=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
  const defaults={mode:'light',accent:'blue'},read=(storage,key,fallback)=>{try{return JSON.parse(storage.getItem(key))??fallback;}catch{return fallback;}};
  const normalize=value=>({mode:modes.includes(value?.mode)?value.mode:'light',accent:Object.hasOwn(accents,value?.accent)?value.accent:'blue'});
  let api,app,preferences=normalize(read(localStorage,PREF,defaults)),draft=null,full=false,changingFull=false,restored=false,session=read(sessionStorage,SESSION,null);
  const initialize=R.init;R.init=ctx=>{api=ctx;initialize(ctx);};
  const initializeApp=Centers.initApp;Centers.initApp=ctx=>{app=ctx;initializeApp(ctx);};
  const dirty=R.dirty;R.dirty=()=>dirty()||!!(draft&&JSON.stringify(draft)!==JSON.stringify(preferences));
  const discard=R.discard;R.discard=()=>{discard();if(draft){draft=null;applyTheme();$('#au-preferences')?.close();}};
  const media=matchMedia('(prefers-color-scheme: dark)');
  function applyTheme(){const value=draft||preferences;document.body.dataset.auTheme=value.mode==='system'?(media.matches?'dark':'light'):value.mode;document.body.dataset.auAccent=value.accent;}
  media.addEventListener('change',applyTheme);applyTheme();
  function tool(label,action,symbol){return '<button type="button" class="icon-button au-tool" data-au-action="'+action+'" aria-label="'+label+'" title="'+label+'">'+icon(symbol)+'</button>';}
  function hasChanges(){return !!app?.isDirty();}
  function accountMenu(){const menu=$('.cc-account-menu');if(menu&&!$('[data-au-action=logout]',menu))menu.insertAdjacentHTML('beforeend','<button type="button" class="button ghost small ui-danger" data-au-action="logout">退出登录</button>');}
  function toolbar(){const header=$('.app-header .header-right');if(!header)return;
    let bar=$('.au-tools',header);if(!bar){bar=document.createElement('div');bar.className='au-tools';bar.setAttribute('role','group');bar.setAttribute('aria-label','工作区工具');bar.innerHTML=tool('刷新当前页面','refresh','refresh')+tool('工作区全屏','fullscreen','full')+'<a class="icon-button au-tool" href="https://kilk.app/en" target="_blank" rel="noopener noreferrer" aria-label="打开前台（新标签页）" title="打开前台（新标签页）">'+icon('front')+'</a>'+tool('主题设置','theme','theme');header.insertBefore(bar,$('.header-user',header));}
    const button=$('[data-au-action=fullscreen]',bar),label=full?'退出工作区全屏':'工作区全屏';if(button.getAttribute('aria-label')!==label){button.setAttribute('aria-label',label);button.title=label;button.innerHTML=icon(full?'exit':'full');}button.setAttribute('aria-pressed',String(full));
  }
  function closeAccount(){const menu=$('.cc-account-menu');if(menu)menu.hidden=true;$('[data-cc-action=account-menu]')?.setAttribute('aria-expanded','false');}
  function refreshPage(){
    const perform=()=>{const state=api.state(),snapshot=app.snapshot(),listKeys=['charSearch','charStatus','charCategory','charLive','charChat','orderSearch','orderStatus','orderRange','orderReview','orderChannel','orderStart','orderEnd','orderPage','orderSize'];
      const view={hash:location.hash,scroll:window.scrollY,source:app.source(),filters:Object.fromEntries(listKeys.map(k=>[k,snapshot[k]])),workspace:{id:state.id,tab:state.tab,sub:state.sub,search:state.search,filters:state.filters,page:state.page,pageSize:state.pageSize,reportFilters:state.reportFilters,ledgerFilters:state.ledgerFilters}};
      try{sessionStorage.setItem(REFRESH,JSON.stringify(view));}catch{app.toast('无法保留查询条件，请检查浏览器存储后重试。');return;}
      app.discard();location.reload();};
    if(hasChanges())app.showConfirm('刷新并放弃未保存修改？','刷新会读取上次保存的内容，当前未保存修改将被放弃；页面位置和已应用的查询条件将保留。',perform,'放弃并刷新');else perform();
  }
  function restoreView(){if(restored||!app||!api)return;restored=true;const view=read(sessionStorage,REFRESH,null);try{sessionStorage.removeItem(REFRESH);}catch{}if(!view||view.hash!==location.hash)return;
    requestAnimationFrame(()=>{if(view.source==='characters'||view.source==='orders'){app.restore({...app.snapshot(),...view.filters});app.direct(location.hash);}
      else{const s=api.state(),v=view.workspace;if(v&&s.id===v.id&&s.tab===v.tab&&s.sub===v.sub){for(const key of ['search','filters','page','pageSize','reportFilters','ledgerFilters'])if(v[key]!==undefined)s[key]=v[key];api.renderPage();if(s.modal)api.renderModal();}}
      requestAnimationFrame(()=>{window.scrollTo(0,view.scroll||0);app.toast('页面已刷新。');});});
  }
  async function toggleFullscreen(){if(changingFull)return;changingFull=true;
    try{if(full){full=false;document.body.classList.remove('au-workspace-full');if(document.fullscreenElement)await document.exitFullscreen();}
      else{full=true;document.body.classList.add('au-workspace-full');if(!document.fullscreenElement&&document.documentElement.requestFullscreen)try{await document.documentElement.requestFullscreen();}catch{app.toast('已展开工作区，可点击全屏图标退出。');}}
    }finally{changingFull=false;toolbar();}}
  document.addEventListener('fullscreenchange',()=>{if(full&&!document.fullscreenElement&&!changingFull){full=false;document.body.classList.remove('au-workspace-full');toolbar();}});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&full&&!document.fullscreenElement&&!$('dialog[open]')){full=false;document.body.classList.remove('au-workspace-full');toolbar();}});
  function preferenceDialog(){let dialog=$('#au-preferences');if(!dialog){dialog=document.createElement('dialog');dialog.id='au-preferences';dialog.className='ws-dialog au-preferences';dialog.dataset.rightDrawer='true';dialog.setAttribute('aria-labelledby','au-theme-title');dialog.addEventListener('cancel',event=>{event.preventDefault();closePreferences();});document.body.append(dialog);}return dialog;}
  function openPreferences(){draft={...preferences};const dialog=preferenceDialog();dialog.innerHTML='<form id="au-theme-form"><div class="modal-head"><h2 id="au-theme-title">主题设置</h2>'+tool('关闭主题设置','theme-close','close')+'</div><div class="ws-modal-body"><fieldset class="au-preference-section"><legend>显示方式</legend><div class="au-choice-grid">'+[['light','浅色'],['dark','深色'],['system','跟随系统']].map(([value,label])=>'<label><input type="radio" name="au-mode" value="'+value+'" '+(draft.mode===value?'checked':'')+'><span>'+label+'</span></label>').join('')+'</div></fieldset><fieldset class="au-preference-section"><legend>工作区主色</legend><div class="au-choice-grid">'+[['blue','蓝色'],['teal','青绿'],['violet','紫色'],['slate','青灰']].map(([value,label])=>'<label><input type="radio" name="au-accent" value="'+value+'" '+(draft.accent===value?'checked':'')+'><i style="background:'+accents[value]+'" aria-hidden="true"></i><span>'+label+'</span></label>').join('')+'</div></fieldset><p class="au-preference-note">左侧导航保持现有样式；设置仅保存在当前浏览器。</p><p id="au-theme-error" role="alert" hidden></p></div><div class="modal-foot"><button type="button" class="button ghost" data-au-action="theme-reset">恢复默认</button><div class="actions"><button type="button" class="button" data-au-action="theme-close">取消</button><button type="submit" class="button primary">保存设置</button></div></div></form>';dialog.showModal();}
  function closePreferences(){const done=()=>{draft=null;applyTheme();$('#au-preferences')?.close();};if(draft&&JSON.stringify(draft)!==JSON.stringify(preferences))app.showConfirm('放弃主题修改？','未保存的主题预览将恢复到上次保存的设置。',done,'放弃修改');else done();}
  function logout(){closeAccount();const pending=hasChanges();app.showConfirm('退出登录？',pending?'当前存在未保存修改。退出将放弃这些修改；已经保存的演示数据会保留。':'退出当前演示会话；已经保存的演示数据会保留。',()=>{
      try{sessionStorage.setItem(SESSION,JSON.stringify({signedOut:true,returnHash:location.hash}));}catch{app.toast('无法保存退出状态，请检查浏览器存储后重试。');return;}
      app.discard();location.reload();},pending?'放弃修改并退出':'退出登录');}
  function loginGate(){if(!session?.signedOut)return;for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();let gate=$('#au-login');if(!gate){gate=document.createElement('section');gate.id='au-login';gate.className='au-login';gate.setAttribute('aria-labelledby','au-login-title');gate.innerHTML='<form id="au-login-form" class="au-login-card"><img src="assets/mark.svg" alt="Kalia"><h1 id="au-login-title">登录运营工作台</h1><p>交互原型 · 已退出当前演示会话</p><div class="field"><label for="au-login-account">演示账号</label><input id="au-login-account" value="demo-operator" readonly autocomplete="off"></div><button class="button primary" type="submit">进入演示工作台</button><p class="au-preference-note">无需真实密码；此页面仅演示退出和重新进入流程。</p><p id="au-login-error" role="alert" hidden></p></form>';document.body.append(gate);requestAnimationFrame(()=>$('button[type=submit]',gate).focus());}
    document.body.classList.add('au-signed-out');$('#app').inert=true;document.title='登录 · Kalia 运营原型';}
  function refresh(){if(!api||!app)return;toolbar();accountMenu();loginGate();if(!session?.signedOut)restoreView();}
  document.addEventListener('click',event=>{const button=event.target.closest('[data-au-action]');if(!button)return;event.preventDefault();event.stopImmediatePropagation();switch(button.dataset.auAction){case'refresh':refreshPage();break;case'fullscreen':toggleFullscreen();break;case'theme':openPreferences();break;case'theme-close':closePreferences();break;case'theme-reset':draft={...defaults};for(const input of $('#au-preferences').querySelectorAll('input[type=radio]'))input.checked=input.value===draft[input.name==='au-mode'?'mode':'accent'];applyTheme();break;case'logout':logout();break;}},true);
  document.addEventListener('change',event=>{const input=event.target;if(draft&&['au-mode','au-accent'].includes(input.name)){draft[input.name==='au-mode'?'mode':'accent']=input.value;applyTheme();}},true);
  document.addEventListener('submit',event=>{if(event.target.id==='au-theme-form'){event.preventDefault();event.stopImmediatePropagation();try{localStorage.setItem(PREF,JSON.stringify(draft));}catch{const error=$('#au-theme-error');error.hidden=false;error.textContent='保存失败，当前预览仍保留。请检查浏览器存储后重试。';return;}preferences={...draft};draft=null;applyTheme();$('#au-preferences').close();app.toast('主题设置已保存。');}
    if(event.target.id==='au-login-form'){event.preventDefault();event.stopImmediatePropagation();try{sessionStorage.removeItem(SESSION);}catch{const error=$('#au-login-error');error.hidden=false;error.textContent='无法恢复演示会话，请检查浏览器存储后重试。';return;}location.reload();}},true);
  return {refresh};
})();
