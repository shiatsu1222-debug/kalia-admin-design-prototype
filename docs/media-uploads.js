// Image selection and compressed previews belong to the existing unsaved form draft.
window.KaliaMediaUploads=(()=>{
  'use strict';
  const $=(s,r=document)=>r?.querySelector(s),e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const imageData=value=>/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(String(value||''));
  const imageURL=value=>imageData(value)||/^assets\/[\w.-]+\.(svg|png|jpe?g|webp)$/i.test(value||'')||/^https?:\/\//i.test(value||'');
  const fingerprint=value=>{let h=2166136261;for(const c of String(value)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(16);};
  const describe=value=>/^data:image\//.test(String(value||''))?'本地图片':value&&typeof value==='object'&&value.name?value.name:String(value??'');
  const resolve=value=>imageURL(value)?value:'assets/media-placeholder.svg';
  let api,app,enhancing=false,serial=0;const descriptors=new WeakMap(),busy=new WeakMap(),revisions=new WeakMap();
  const init=KaliaRestoration.init;KaliaRestoration.init=ctx=>{api=ctx;init(ctx);};
  const initApp=KaliaCenters.initApp;KaliaCenters.initApp=ctx=>{app=ctx;initApp(ctx);};
  const oldEnhance=KaliaOperations.enhanceMedia;KaliaOperations.enhanceMedia=root=>{oldEnhance(root);enhance(root);};
  const oldDecorate=KaliaDetailExperience.decorate;KaliaDetailExperience.decorate=()=>{oldDecorate();enhance(document);};
  const textValue=KaliaRestoration.valueText;KaliaRestoration.valueText=value=>/^data:image\//.test(String(value||''))?'图片（已选择）':textValue(value);
  const allowed=feature=>KaliaCenters.canFeature(feature,'edit');
  function roleDescriptor(control,key,scope){const record=app?.role.mediaTarget(scope),target=()=>app?.role.mediaTarget(scope);if(!record)return null;
    const kind=app.role.mediaKind();const image=scope!=='record'?['avatar','desktop','mobile','desktopBackground','mobileBackground','openerUpload'].includes(key):key==='icon'||kind==='album'&&record.type==='图片'&&key==='media';
    if(!image)return null;return {record,key,feature:'characters',control,target,notify:()=>app.role.mediaChanged(scope,key),scope:'role'};
  }
  function descriptor(control){if(!api||!app)return null;const s=api.state();
    if(control.dataset.rdField)return roleDescriptor(control,control.dataset.rdField,control.dataset.rdScope);
    if(control.id==='rd-opener-file')return roleDescriptor(control,'openerUpload','details');
    if(control.hasAttribute('data-rest-episode-cover')||control.dataset.episodeField==='cover'){
      const record=app.series.mediaTarget('episode');return record?{record,key:'cover',feature:'series',control,target:()=>app.series.mediaTarget('episode'),notify:()=>app.series.mediaChanged('episode'),scope:'episode'}:null;
    }
    if(control.dataset.seriesSlot!==undefined&&control.dataset.slotKey==='portrait'){const index=Number(control.dataset.seriesSlot),record=app.series.mediaTarget('slot',index);return record?{record,key:'portrait',feature:'series',control,target:()=>app.series.mediaTarget('slot',index),notify:()=>app.series.mediaChanged('cover'),scope:'slot'}:null;}
    if(control.dataset.muSeries==='cover'){const record=app.series.mediaTarget('cover');return record?{record,key:'cover',feature:'series',control,target:()=>app.series.mediaTarget('cover'),notify:()=>app.series.mediaChanged('cover'),scope:'series'}:null;}
    const key=control.dataset.restImage||control.dataset.wdTemplateFile||control.dataset.wsField||(control.id==='ws-upload-file'?'cover':null),scope=control.dataset.wsScope||'modal',record=scope==='config'?s.config:s.modal;if(!key||!record)return null;
    const field=[...(s.view?.sections||[]).flatMap(x=>x.fields),...(s.view?.fields||[])].find(f=>f.key===key);
    const template=s.id==='templates',image=control.id==='ws-upload-file'||key==='avatar'&&s.id==='admins'||key==='sourceImage'||key==='logo'&&s.id==='mail'||template&&(key==='cover'||['preview','source'].includes(key)&&record.type==='图片')||!template&&(['cover','example','media'].includes(key)||/^(image|media)\d+$/.test(key)||field?.type==='static-image');
    if(!image)return null;return {record,key,control,feature:['templates','tool-settings'].includes(s.id)?'tools':s.id,target:()=>scope==='config'?api.state().config:api.state().modal,notify:()=>scope==='config'?api.updateSaveState():null,scope:control.id==='ws-upload-file'?'asset':'workspace',template,workspaceScope:scope};
  }
  function labelFor(control,d){return (control.labels?.[0]?.textContent||control.getAttribute('aria-label')||({avatar:'头像',desktop:'桌面展示图',mobile:'移动端展示图',cover:'封面',media:'素材图片',sourceImage:'静态原图',openerUpload:'独立开场图片'}[d.key])||'图片').replace(/\s+/g,' ').replace(/\*/g,'').trim().slice(0,60);}
  function addWidget(control,d,host){let widget=control._muWidget;if(!widget?.isConnected){widget=document.createElement('div');widget.className='mu-widget';control._muWidget=widget;widget.innerHTML='<div class="mu-line"><img class="mu-thumb" alt="当前图片预览"><div class="mu-actions"><label class="button small mu-upload"><span></span><input class="sr-only" type="file" accept="image/png,image/jpeg,image/webp" data-mu-upload></label><button type="button" class="button small" data-mu-preview>预览</button><details class="mu-more"><summary class="ui-more-summary">更多操作</summary><div class="mu-more-panel"><button type="button" class="button small" data-mu-clear>移除图片</button></div></details></div></div><span class="mu-name"></span><p class="mu-error" role="alert" hidden></p>';host.append(widget);}
    descriptors.set(widget,d);if(busy.get(d.record)?.has(d.key))widget.setAttribute('aria-busy','true');else widget.removeAttribute('aria-busy');const value=d.record[d.key]||'',meta=d.record._imageUploads?.[d.key],input=$('[data-mu-upload]',widget),disabled=control.disabled||!allowed(d.feature);
    input.disabled=disabled;input.setAttribute('aria-label','上传'+labelFor(control,d));$('.mu-upload span',widget).textContent=value?'更换图片':'上传图片';$('[data-mu-preview]',widget).disabled=!value;$('[data-mu-clear]',widget).disabled=disabled||!value;
    const image=$('.mu-thumb',widget);image.src=resolve(value);image.alt=labelFor(control,d)+'预览';image.hidden=!value;
    $('.mu-name',widget).hidden=false;if(control.tagName==='INPUT'&&d.key==='logo')control.classList.toggle('mu-data-value',imageData(value));
    $('.mu-name',widget).textContent=value?(d.template&&d.record.mediaFiles?.[d.key]?.name|| (meta?.fingerprint===fingerprint(value)?meta.name:/^data:image\//.test(String(value))?'已选择图片':control.tagName==='SELECT'?(d.record.mediaFiles?.[d.key]?.name||control.selectedOptions[0]?.textContent||'已选择图片'):'已选择图片')):'未选择图片';
    if(/^data:image\//.test(String(value))&&control.tagName==='SELECT')for(const option of control.options)if(option.value===value)option.textContent=meta?.fingerprint===fingerprint(value)?meta.name:'已选择的本地图片';
    if(control.dataset.wdTemplateFile||control.dataset.restImage||control.hasAttribute('data-rest-episode-cover')||control.id==='rd-opener-file'||control.id==='ws-upload-file')input.hidden=true;
    return widget;
  }
  function enhance(root=document){if(!app||!api||!root||enhancing)return;enhancing=true;try{
    for(const control of root.querySelectorAll('select[data-rd-field],select[data-ws-field],input[data-ws-field=logo],select[data-episode-field=cover],input[data-series-slot][data-slot-key=portrait]')){
      const d=descriptor(control);if(!d){const widget=control._muWidget;if(widget){const picker=$('[data-ops-media-picker]',widget);if(picker)control.parentElement.append(picker);widget.remove();}for(const node of control.parentElement.querySelectorAll('.mu-original-action'))node.classList.remove('mu-original-action');continue;}const host=control.closest('.detail-media-control,.wf-media-choice,.rest-media-control,.field')||control.parentElement;
      const library=KaliaWorkflow.rows(api.db(),'assets','library').filter(row=>imageData(row.cover));if(control.tagName==='SELECT')for(const row of library)if(![...control.options].some(o=>o.value===row.cover))control.add(new Option(row.file||row.name||'上传的图片',row.cover));
      if(control.tagName==='SELECT'&&control.value!==(d.record[d.key]||'')){const value=d.record[d.key]||'';if(![...control.options].some(o=>o.value===value))control.add(new Option(d.record._imageUploads?.[d.key]?.name||'已选择图片',value));control.value=value;}
      const widget=addWidget(control,d,host),line=$('.mu-actions',widget),picker=$('[data-ops-media-picker]',host);if(picker&&!line.contains(picker))line.insertBefore(picker,$('[data-mu-preview]',line));
      for(const node of host.querySelectorAll('[data-rd-action=preview],[data-rd-action=clear-media],[data-rest-action=image-preview],[data-rest-action=image-clear]'))node.classList.add('mu-original-action');
    }
    const covers=$('.series-cover-choices',root);if(covers){let button=$('[data-mu-series=cover]',covers);if(!button){button=document.createElement('button');button.type='button';button.dataset.muSeries='cover';button.className='mu-series-target';button.hidden=true;covers.append(button);}const d=descriptor(button);if(d)addWidget(button,d,covers);}
    for(const control of root.querySelectorAll('input[data-rest-image],input[data-rest-episode-cover],input#rd-opener-file,input#ws-upload-file,input[data-wd-template-file]')){
      const d=descriptor(control);if(!d)continue;if(!allowed(d.feature))control.disabled=true;const section=control.closest('fieldset,.center-section,.field'),existing=section?.querySelector('.mu-widget');if(existing){descriptors.set(control,d);$('.mu-upload',existing).hidden=true;const label=control.closest('label'),text=[...(label?.childNodes||[])].find(n=>n.nodeType===3&&n.textContent.trim());if(text)text.textContent=d.record[d.key]?'更换图片':'上传图片';if(label&&!existing.contains(label))$('.mu-actions',existing).prepend(label);for(const node of section.querySelectorAll('[data-center-action=media-preview],[data-wd-action=template-clear],[data-rest-episode-action=cover-preview],[data-rest-episode-action=cover-remove]'))node.classList.add('mu-original-action');continue;}
      const host=control.closest('.field')||control.parentElement.parentElement;const widget=addWidget(control,d,host);descriptors.set(control,d);$('.mu-upload',widget).hidden=true;
      const label=control.closest('label');if(label&&control.id!=='ws-upload-file')label.classList.add('mu-existing-upload');
    }
  for(const card of root.querySelectorAll('.dp-media-card')){const widget=card.querySelector('.mu-widget');if(!widget)continue;const panel=widget.querySelector('.mu-more-panel');for(const action of card.querySelectorAll('[data-wd-action=template-rename],[data-wd-action=template-frame]'))if(!widget.contains(action))panel.append(action);const select=card.querySelector('select[data-ws-field]');if(select&&widget.parentElement===select.parentElement&&widget.nextElementSibling!==select)widget.after(select);}
  for(const widget of root.querySelectorAll('.mu-widget[aria-busy=true]')){const d=descriptors.get(widget);if(!d||!busy.get(d.record)?.has(d.key))widget.removeAttribute('aria-busy');}
  }finally{enhancing=false;}}
  const readFile=file=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('图片读取失败，请重新选择。'));reader.readAsDataURL(file);});
  async function encode(file){if(!/\.(png|jpe?g|webp)$/i.test(file.name)||file.type&&!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('请选择 PNG、JPG 或 WebP 图片。');if(!file.size)throw Error('图片文件为空，请重新选择。');if(file.size>20*1024*1024)throw Error('本地预览请选择 20 MB 以内的图片。');
    const original=await readFile(file),image=new Image();image.src=original;try{await image.decode();}catch{throw Error('图片内容无法读取，请检查文件是否有效。');}
    if(!image.naturalWidth||!image.naturalHeight)throw Error('无法读取图片尺寸。');let scale=Math.min(1,1440/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas'),url;
    for(let attempt=0;attempt<4;attempt++){canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);url=canvas.toDataURL('image/webp',.82-attempt*.1);if(url.length<=200000)break;scale*=.75;}
    if(!imageData(url)||url.length>300000)throw Error('图片预览过大，请选择尺寸更小的图片。');
    return {url,meta:{name:file.name,type:file.type||'image/'+file.name.split('.').pop(),size:file.size,width:image.naturalWidth,height:image.naturalHeight,localOnly:true,previewWidth:canvas.width,previewHeight:canvas.height,fingerprint:fingerprint(url)}};
  }
  function showError(widget,message){const node=$('.mu-error',widget);if(node){node.hidden=false;node.textContent=message;}else api.host.toast(message);}
  async function upload(input,d,widget){const file=input.files?.[0];if(!file||!d)return;const versions=revisions.get(d.record)||new Map(),revision=(versions.get(d.key)||0)+1;versions.set(d.key,revision);revisions.set(d.record,versions);if(!descriptor(d.control)||!allowed(d.feature)||d.control.disabled)return;
    const pending=busy.get(d.record)||new Set();pending.add(d.key);busy.set(d.record,pending);widget?.setAttribute('aria-busy','true');const error=$('.mu-error',widget);if(error){error.hidden=true;error.textContent='';}
    try{const {url,meta}=await encode(file);if(versions.get(d.key)!==revision||d.target()!==d.record||!descriptor(d.control)||(!d.control.isConnected&&!(d.template&&document.querySelector('#center-media-dialog[open] select[data-ws-field="'+CSS.escape(d.key)+'"]')))||!allowed(d.feature))return;
      assign(d,url,meta);if(d.scope==='episode'||d.scope==='series'||d.scope==='slot')d.notify();else{d.notify?.();enhance(document);}api.host.toast('已选择图片，保存当前配置后生效。');
    }catch(err){showError(widget,err.message||'图片处理失败，请重试。');}finally{if(versions.get(d.key)===revision){pending.delete(d.key);if(!pending.size)busy.delete(d.record);}if(widget?.isConnected)widget.removeAttribute('aria-busy');input.value='';enhance(document);}
  }
  function assign(d,value,meta){const control=d.control,record=d.record;
    if(control.tagName==='SELECT'){if(![...control.options].some(o=>o.value===value))control.add(new Option(meta?.name||'未选择图片',value));control.value=value;control.dispatchEvent(new Event('change',{bubbles:true}));}
    else if(control.dataset.wsField){control.value=value;control.dispatchEvent(new Event('input',{bubbles:true}));}
    record[d.key]=value;record._imageUploads={...record._imageUploads};if(meta)record._imageUploads[d.key]=meta;else delete record._imageUploads[d.key];if(!Object.keys(record._imageUploads).length)delete record._imageUploads;
    if(d.template){record.mediaFiles={...record.mediaFiles};if(meta)record.mediaFiles[d.key]=meta;else delete record.mediaFiles[d.key];record.mediaKinds={...record.mediaKinds,[d.key]:'图片'};if(d.key==='cover')delete record.coverFrame;}
    if(d.key==='sourceImage'){record.sourceImageName=meta?.name||'';record.sourceImageFile=meta||undefined;}
    if(d.key==='openerUpload')record.openerFile=meta||undefined;
    if(d.scope==='episode'){record.coverName=meta?.name||'';record.coverFile=meta||undefined;}
    if(d.scope==='asset'){record.file=meta?.name||'';record.name=record.name||meta?.name||'';record.format=meta?.type||'';record.size=meta?(meta.size/1024).toFixed(1)+' KB':'';record.dimensions=meta?meta.width+' × '+meta.height:'';record.refs=0;record.status='本地预览';const name=$('#ws-modal-name');if(name)name.value=record.name;}
  }
  function preview(value){if(!value)return;let dialog=$('#mu-preview-dialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='mu-preview-dialog';dialog.className='aux-dialog mu-preview-dialog';document.body.append(dialog);}dialog.innerHTML='<div class="modal-head"><h2>图片预览</h2><button type="button" class="icon-button" data-mu-close aria-label="关闭图片预览">×</button></div><div class="aux-body"><img alt="所选图片" src="'+e(resolve(value))+'"></div>';dialog.showModal();}
  document.addEventListener('change',event=>{
    const input=event.target;if(input.type!=='file')return;const own=input.hasAttribute('data-mu-upload'),d=own?descriptors.get(input.closest('.mu-widget')):descriptor(input);if(!d)return;
    if(input.id==='ws-upload-file'&&/^(video|audio)\//.test(input.files?.[0]?.type||''))return;
    event.stopImmediatePropagation();const widget=own?input.closest('.mu-widget'):input.closest('fieldset,.center-section,.field')?.querySelector('.mu-widget')||input._muWidget;upload(input,d,widget);
  },true);
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-mu-preview],[data-mu-clear],[data-mu-close]');if(button){event.preventDefault();event.stopImmediatePropagation();if(button.hasAttribute('data-mu-close')){$('#mu-preview-dialog').close();return;}const d=descriptors.get(button.closest('.mu-widget'));if(!d)return;if(button.hasAttribute('data-mu-preview'))preview(d.record[d.key]);else if(allowed(d.feature)&&!d.control.disabled){assign(d,'',null);d.notify?.();enhance(document);}return;}
    const native=event.target.closest('[data-rd-action=preview],[data-rest-action=image-preview],[data-rest-episode-action=cover-preview],[data-center-action=media-preview]');if(!native)return;
    let d;if(native.dataset.rdAction)d=roleDescriptor(native,native.dataset.key,native.dataset.scope);else if(native.dataset.restEpisodeAction){const record=app?.series.mediaTarget('episode');d=record?{record,key:'cover'}:null;}else if(native.dataset.restAction){d={record:api.state().modal,key:native.dataset.field};}else{const select=$('#center-media-dialog select[data-ws-field]');d=select&&descriptor(select);}
    if(d&&imageData(d.record?.[d.key])){event.preventDefault();event.stopImmediatePropagation();preview(d.record[d.key]);}
  },true);
  document.addEventListener('change',event=>{if(event.target.matches('select,input[data-ws-field=logo]'))queueMicrotask(()=>enhance(document));});
  // Widgets are drafts, so previews must finish before the parent save takes a snapshot.
  document.addEventListener('click',event=>{const node=event.target.closest('[data-action=save-role],[data-series-action=save],[data-series-action=publish],[data-ws-action=save-row],#ws-config-save,[data-rd-action=apply-record],[data-center-action=media-done]');if(node&&[app?.role.mediaTarget('details'),app?.role.mediaTarget('record'),app?.series.mediaTarget('cover'),app?.series.mediaTarget('episode'),...(app?.series.mediaTarget('cover')?.slots||[]),api?.state().modal,api?.state().config].some(r=>r&&busy.has(r))){event.preventDefault();event.stopImmediatePropagation();api.host.toast('图片正在处理，请稍后保存。');}},true);
  document.addEventListener('submit',event=>{const d=event.target.closest('#rd-record-form,#series-episode-form,#ws-config-form');if(d&&[app?.role.mediaTarget('record'),app?.series.mediaTarget('episode'),api?.state().config].some(r=>r&&busy.has(r))){event.preventDefault();event.stopImmediatePropagation();api.host.toast('图片正在处理，请稍后保存。');}},true);
  return {enhance,resolve,describe,isImage:imageData,encode,auditValue:value=>typeof value==='string'?value.replace(/data:image\/(?:png|jpeg|webp|svg\+xml);base64,[a-zA-Z0-9+/=]+/g,img=>'本地图片#'+fingerprint(img)):value};
})();
