// Full-page editors keep the existing records, field handlers and independent save scopes.
window.KaliaDetailPages=(()=>{
  'use strict';
  const R=KaliaRestoration,C=KaliaCenters,WF=KaliaWorkflow;
  const $=(s,r=document)=>r?.querySelector(s),e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let api,app,returnRoute=null,returnScroll=0,opening=false;
  const originalInit=R.init;R.init=ctx=>{api=ctx;originalInit(ctx);};
  const originalApp=C.initApp;C.initApp=ctx=>{app=ctx;originalApp(ctx);};
  const originalField=R.field;R.field=(def,value,prefix)=>{
    if(api?.state().id==='templates'&&prefix==='modal'&&def.key==='overridePrice')return '<div class="field full dp-price-source"><label for="dp-price-source">售价来源</label><select id="dp-price-source" data-dp-price-source><option value="inherit" '+(!value?'selected':'')+'>继承规格售价</option><option value="custom" '+(value?'selected':'')+'>单独设置模板售价</option></select></div>';
    return originalField(def,value,prefix);
  };
  function rememberReturn(){returnRoute=location.hash;returnScroll=window.scrollY;}
  function release(dialog){
    if(!dialog?.classList.contains('dp-page-dialog'))return;
    const host=dialog.parentElement,main=host?.parentElement;
    document.body.append(dialog);dialog.classList.remove('dp-page-dialog');delete dialog.dataset.dpKind;dialog.removeAttribute('role');dialog.removeAttribute('aria-modal');
    if(host?.classList.contains('dp-page-host'))host.remove();main?.classList.remove('dp-editing');
  }
  function beforeRender(){for(const dialog of document.querySelectorAll('.dp-page-dialog'))release(dialog);}
  function kindFor(dialog){if(dialog.id==='editor-dialog')return 'role';const s=api?.state();return s?.modal&&(s.id==='templates'?'template':s.id==='store'&&s.tab!=='all'?'product':s.modalView==='center-spec'?'spec':null);}
  function open(dialog,kind=kindFor(dialog)){
    if(!kind){release(dialog);if(!dialog.open)dialog.showModal();return;}
    const main=$('#main');if(!main)return;
    opening=true;
    try{
      if(dialog.matches(':modal'))dialog.close();
      let host=$(':scope>.dp-page-host',main);if(!host){host=document.createElement('section');host.className='dp-page-host';main.append(host);}
      host.append(dialog);dialog.classList.add('dp-page-dialog');dialog.dataset.dpKind=kind;dialog.setAttribute('role','region');dialog.setAttribute('aria-modal','false');main.classList.add('dp-editing');
      if(!dialog.open)dialog.show();
      const head=$(':scope>.modal-head',dialog);
      if(head&&!$('.dp-back',head)){
        const button=document.createElement('button');button.type='button';button.className='button small dp-back';button.textContent='← 返回列表';button.dataset.dpBack=kind;head.prepend(button);
        head.querySelector('[data-action=close-role],[data-ws-action=close-modal]')?.remove();
      }
      if(!dialog.dataset.dpCloseBound){dialog.dataset.dpCloseBound='true';dialog.addEventListener('close',()=>{if(!opening&&!dialog.open){release(dialog);window.scrollTo(0,returnScroll);}});}
      decorate(dialog);
    }finally{opening=false;}
  }
  function restore(){const dialog=$('#ws-dialog');if(dialog?.open&&kindFor(dialog))open(dialog);}
  function backToList(kind){
    if(kind==='role'){app.navigate('#/characters');return;}
    const destination=returnRoute,current=new URL(location.hash.slice(1),'https://prototype.invalid/');
    const origin=destination&&new URL(destination.slice(1),'https://prototype.invalid/');
    const same=origin&&origin.searchParams.get('module')===current.searchParams.get('module');
    api.closeModal(()=>{if(same){returnRoute=null;app.navigate(destination);}});
  }
  function decorate(dialog){
    if(!dialog)return;
    dialog.querySelectorAll('.dx-section-nav').forEach(node=>node.remove());
    if(dialog.dataset.dpKind==='role'){
      const nav=$('.editor-nav',dialog),layout=$('.editor-layout',dialog);if(nav&&layout&&nav.parentElement===layout)layout.before(nav);
      $('.editor-nav-label',dialog)?.remove();
    }
    const save=$('[data-ws-action=save-row]',dialog),s=api?.state();
    if(save&&['template','product'].includes(dialog.dataset.dpKind)){
      const label=dialog.dataset.dpKind==='template'?'保存模板':'保存商品';if(save.textContent!==label)save.textContent=label;
      const dirty=!!s.modal?.new||JSON.stringify(s.modal)!==JSON.stringify(s.modalOriginal);
      save.disabled=!dirty||!C.canFeature(dialog.dataset.dpKind==='template'?'tools':'store','edit');
      let badge=$('.dp-dirty',dialog);if(!badge){badge=document.createElement('span');badge.className='badge amber dp-dirty';badge.textContent='未保存';$('.modal-head h2',dialog)?.append(badge);}badge.hidden=!dirty;
    }
    if(dialog.dataset.dpKind==='template'&&s?.modal){
      const inherited=$('[data-ws-field=price]',dialog);if(inherited&&!s.modal.overridePrice)inherited.closest('.field').hidden=true;
      const priceLabel=inherited?.closest('.field')?.querySelector('label');if(priceLabel&&priceLabel.textContent!=='模板售价（金币）')priceLabel.textContent='模板售价（金币）';
      $('.cfg-effective',dialog)?.classList.add('dp-effective-price');
      const spec=$('[data-ws-field=spec]',dialog),invalid=spec&&s.modal.spec&&!KaliaConfiguration.selectedSpec(s.modal.spec,s.modal.model,api.db());
      let warning=$('.dp-binding-error',dialog);
      if(invalid&&!warning){warning=document.createElement('p');warning.className='ws-error dp-binding-error';warning.setAttribute('role','status');warning.textContent='当前规格不属于所选模型，请重新选择规格。';spec.after(warning);spec.dataset.dpInvalid='true';spec.setAttribute('aria-invalid','true');}
      if(!invalid&&warning){warning.remove();if(spec?.dataset.dpInvalid){spec.removeAttribute('aria-invalid');delete spec.dataset.dpInvalid;}}
    }
    KaliaMediaUploads.enhance(dialog);
  }
  function refresh(){
    for(const dialog of document.querySelectorAll('.dp-page-dialog[open]'))decorate(dialog);
    const dialog=$('#ws-dialog'),s=api?.state();
    if(dialog?.open&&['job','timeline','audit'].includes(s?.modalView)&&!$('.dp-record-result',dialog)){
      const pairs=$('.ws-pairs',dialog),rows=pairs&&[...pairs.children];
      const selected=rows?.filter(row=>/^(状态|任务状态|失败原因|失败节点|业务状态|操作类型)$/.test($('dt',row)?.textContent.trim()));
      if(selected?.length){const box=document.createElement('dl');box.className='ws-pairs dp-record-result';for(const row of selected)box.append(row);pairs.before(box);}
    }
  }
  function templateMedia(row){
    if(api?.state().id!=='templates'||api.state().modalTab!==2)return '';
    const keys=['cover','preview','source',...(row.type==='视频'&&row.faceMode==='双人'&&!KaliaFieldCompletion.mixOnly(row)&&!KaliaFieldCompletion.previewOnly(row)?[5,10,15].filter(n=>row['duration'+n]!==false).map(n=>'source'+n):[])];
    return '<div class="dp-media-grid full">'+keys.map(key=>{
      const name=({cover:'封面',preview:'公开预览',source:'原素材'})[key]||key.slice(6)+' 秒原视频',image=key==='cover'||row.type==='图片';
      return '<fieldset class="dp-media-card" data-media-kind="'+(image?'image':'video')+'"><legend>'+name+'</legend>'+(!image?'<div class="ui-video-slot" aria-label="'+name+'预览">视频预览</div>':'')+'<div class="field"><label for="ws-modal-'+key+'" class="sr-only">'+name+'</label><div class="wf-media-choice">'+WF.mediaSelect(row,key)+'</div><div class="actions dp-media-actions"><label class="button small">'+(row[key]?'更换':'上传')+(image?'图片':'视频')+'<input class="sr-only" type="file" data-wd-template-file="'+key+'" accept="'+(image?'image/png,image/jpeg,image/webp':'video/*')+'"></label><details class="ui-media-more"><summary class="ui-more-summary">更多操作</summary><div><button type="button" class="button small" data-wd-action="template-rename" data-key="'+key+'" '+(!row[key]?'disabled':'')+'>改名</button><button type="button" class="button small" data-wd-action="template-clear" data-key="'+key+'" '+(!row[key]?'disabled':'')+'>移除引用</button></div></details>'+(!image?'<button type="button" class="button small" data-center-action="template-media" data-key="'+key+'">查看素材</button>':'')+'</div>'+(row.mediaFiles?.[key]?.name?'<span class="dp-file-name">'+e(row.mediaFiles[key].name)+'</span>':'')+'</div>'+(key==='cover'&&row.type==='视频'?'<button type="button" class="button small" data-wd-action="template-frame" '+(!row.source&&!row.source5?'disabled':'')+'>截取 0.2 秒帧作为封面</button>':'')+'</fieldset>';
    }).join('')+'</div>';
  }
  document.addEventListener('click',event=>{
    const record=event.target.closest('[data-ws-action=row],[data-ws-action=new],[data-ws-action=template-media]');
    if(record?.closest('#main')&&!record.closest('dialog')&&['templates','store'].includes(api?.state().id))rememberReturn();
    const back=event.target.closest('[data-dp-back]');if(!back)return;event.preventDefault();event.stopImmediatePropagation();
    backToList(back.dataset.dpBack);
  },true);
  document.addEventListener('click',event=>{
    const close=event.target.closest('[data-ws-action=close-modal]');
    if(close?.closest('.dp-page-dialog')){event.preventDefault();event.stopImmediatePropagation();backToList(close.closest('.dp-page-dialog').dataset.dpKind);}
  },true);
  document.addEventListener('change',event=>{
    if(!event.target.hasAttribute('data-dp-price-source'))return;event.preventDefault();event.stopImmediatePropagation();
    if(!C.canFeature('tools','edit'))return;api.state().modal.overridePrice=event.target.value==='custom';api.renderModal();
  },true);
  // Run after the existing form listeners have written the draft, including plain text edits.
  let refreshPending=false;
  for(const type of ['input','change'])document.addEventListener(type,()=>{if(!refreshPending){refreshPending=true;requestAnimationFrame(()=>{refreshPending=false;refresh();});}});
  // A complex editor has one tab row; section headings and accordions handle the next level.
  return {open,release,beforeRender,restore,refresh,rememberReturn,templateMedia,returnDestination:()=>returnRoute};
})();
