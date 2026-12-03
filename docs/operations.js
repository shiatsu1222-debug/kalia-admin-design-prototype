// Task-oriented layouts. Storage keys, unknown properties and business rules remain compatible.
window.KaliaOperations=(()=>{
  'use strict';
  const R=KaliaRestoration,C=KaliaConfiguration,D=KaliaWorkspaceData,WF=KaliaWorkflow;
  const cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let api,picker=null;const opened=new Map();
  const init=R.init;R.init=ctx=>{api=ctx;try{if(!localStorage.getItem('kalia-operations-backup-20261201'))localStorage.setItem('kalia-operations-backup-20261201',JSON.stringify(Object.fromEntries(['kalia-workspaces-v1','kalia-design-prototype-v1','kalia-series-prototype-v1'].map(key=>[key,localStorage.getItem(key)]))));}catch{}init(ctx);};
  const state=()=>api.state();
  const button=(label,action,attrs='')=>'<button type="button" class="button small" data-ops-action="'+action+'" '+attrs+'>'+label+'</button>';
  function group(title,html,advanced=false,id=title){if(!html)return '';const s=state(),key=[s.id,s.tab,s.modal?.id||s.toolPanel,id].join(':');return advanced?'<details class="ops-group full" data-ops-group="'+e(key)+'" '+(opened.get(key)?'open':'')+'><summary>'+e(title)+'</summary><div class="form-grid">'+html+'</div></details>':'<section class="ops-section full"><h3>'+e(title)+'</h3><div class="form-grid">'+html+'</div></section>';}
  const specs={
    store:[['商品与实际权益',['name','price','coins','bonus','firstBonus','days','series']],['适用条件与附加权益',['onceFirst','memberCoinBonus','changePolicy','giftContent']],['展示与发布',['rights','popular','sort','status']]],
    admins:[['身份资料',['name','avatar','realname','nickname','department','phone','email','note']],['授权',['role','status','reason']],['安全设置',['initialPassword']]],
    roles:[['角色资料',['name','note']],['数据范围',['scope','cascade']],['角色标识与变更说明',['code','reason'],true]],
    functions:[['默认执行路线',['purpose','model','spec']],['业务提示词',['prompt','negative']]],
    pricing:[['规格与售价',['name','model','price','status']],['免费额度与会员条件',['freeOnly','daily','memberOnly']],['成本与变更说明',['cost','reason'],true]],
    'content-tags':[['分类资料',['name','kind','note','english','description','sort','status']],['适用范围',['target','seriesZone']],['固定标识与引用',['slug'],true]],
    discovery:[['内容与展示',['name','cover','sort','status','device']],['跳转目标',['target','targetId','landing']]],
    payments:[['通道与接单',['name','status','reason']],['USDT 规则',['networks','inrPerUsd','invoiceMinutes']],['商户与连接凭据',['merchant','gateway','apiKey','secret'],true],['回调地址',['callback'],true]]
  };
  function rowFields(fields,draw,s){let groups=specs[s.id];
    if(s.id==='payments'&&s.modal?.name==='Mock')groups=[['通道与接单',['name','status']],['适用账号',['mockAudience','mockWhitelist']],['奖励与统计',['mockRepeatBonus','mockAdConversion','mockBusinessStats']],['变更说明',['reason']]];
    if(s.id==='providers')groups=s.tab==='providers'?[['服务商资料',['name','type','status']],['连接设置',['endpoint','timeout']],['变更说明',['reason']],['访问凭据',['apiKey'],true]]:s.tab==='models'?[['模型',['name','provider','capability','status']],['上游标识',['modelId'],true],['输入约束与字段映射',['inputConstraints'],true]]:[['规格',['name','model','status']],['输出设置',['duration','resolution','ratio','generationParameters']],['运行与交付',['requestTimeout','pollInterval','taskTimeout','responseSizeLimit','textReturnMode','delivery'],true],['兼容参数 JSON',['parameters'],true]];
    if(s.id==='templates'){
      const current=['基础资料','生成与价格','素材与预览'][s.modalTab];fields=fields.map(f=>['faceMode','ratio'].includes(f.key)&&!KaliaFieldCompletion.previewOnly(s.modal)?{...f,group:'生成与价格'}:f);const subset=fields.filter(f=>f.group===current);
      groups=s.modalTab===0?[['模板资料',['name','type','usage','category','character','description']],['展示与发布',['sort','status','displayDuration','usageCount','showHot','showNew','hidden']]]:s.modalTab===1?[['生成配置',['model','method','faceMode','spec','motion']],['输出设置',['ratio']],['模板售价与使用条件',['overridePrice','price','memberOnly','chatFaceTarget','templateTiers']]]:[['媒体与布局',['ratio','previewLayout']]];
      fields=subset;
    }
    if(!groups)return fields.map(draw).join('');
    const used=new Set(),parts=groups.map(([title,keys,advanced])=>{
      const selected=keys.map(k=>fields.find(f=>f.key===k)).filter(Boolean);selected.forEach(f=>used.add(f.key));
      const reason=advanced?selected.filter(f=>f.key==='reason'&&f.required):[],main=selected.filter(f=>!reason.includes(f));
      return group(title,main.map(f=>draw(s.id==='content-tags'&&f.key==='slug'&&!s.modal.new?{...f,readonly:true}:f)).join(''),advanced)+group('变更说明',reason.map(draw).join(''));
    });
    const remaining=fields.filter(f=>!used.has(f.key));if(remaining.length)parts.push(group(s.id==='templates'?'补充展示设置':'补充配置',remaining.map(draw).join(''),remaining.every(f=>!f.required),'remaining'));
    return parts.join('');
  }
  function configSection(section,fields,draw,s){
    if(s.id==='tool-settings'&&section.title==='基本信息'&&fields.some(f=>f.key==='name')){const side=['enabled','example'];return group('工具资料',fields.filter(f=>!side.includes(f.key)).map(draw).join(''))+group('示例与状态',fields.filter(f=>side.includes(f.key)).map(draw).join(''));}
    if(s.id==='tool-settings'&&s.tab==='home'){
      fields=fields.filter(f=>f.key!=='landing'); // The legacy value is retained and shown in the unified entry table.
    }
    if(s.id==='rules'){
      if(s.tab==='binding'&&!s.config.enabled)fields=fields.filter(f=>!['coins'].includes(f.key));
      if(s.tab==='install')fields=fields.filter(f=>!(f.key==='coins'&&!s.config.reward)&&!(f.key==='delay'&&(!s.config.enabled||!s.config.hint)));
      if(s.tab==='maintenance'&&!s.config.enabled)fields=fields.filter(f=>!['start','end'].includes(f.key));
    }
    if(s.id==='payments'&&s.tab==='checkout'&&(section.title==='设备显示规则'||section.title.includes('UPI App')))return '';
    if(s.id==='tool-settings'&&s.tab==='mix'&&section.title.startsWith('阶段 2')){
      const fixed=fields.filter(f=>['segmentSeconds','minSegments','maxSegments','sameSceneLimit'].includes(f.key));
      return group(section.title,'<div class="ops-reference full">'+fixed.map(f=>e(f.label)+'：'+e(s.config[f.key])).join(' · ')+'</div>'+fields.filter(f=>!fixed.includes(f)).map(draw).join(''));
    }
    let advancedKeys=[];
    if(s.id==='tool-settings'&&s.tab!=='home')advancedKeys=['model','spec','method','portraitModel','portraitSpec','personaModel','personaSpec','bindingMode','portraitBindingMode','personaBindingMode','aspectOverrides'];
    const advanced=fields.filter(f=>advancedKeys.includes(f.key)),common=fields.filter(f=>!advancedKeys.includes(f.key));
    let html=group(s.id==='tool-settings'&&s.tab==='home'&&section.title==='默认入口'?'首页封面':section.title,common.map(draw).join(''),s.id==='mail'&&s.tab==='smtp'&&section.title==='发信连接');
    if(advanced.length)html+=group('高级 · '+section.title,advanced.map(draw).join(''),true,section.title+'-advanced');
    if(s.id==='payments'&&s.tab==='checkout'&&section.title==='设备与收银台')html+=paymentMatrix(draw,s);
    return html;
  }
  function paymentMatrix(draw,s){const defs=s.view.sections.flatMap(x=>x.fields),field=k=>{const f=defs.find(x=>x.key===k);return f?draw(f):'';};
    return '<section class="ops-section full"><h3>设备与应用显示</h3><div class="ops-device-list">'+[0,1,2,3,4].map(i=>field('device'+i)).join('')+'</div><div class="table-scroll"><table class="data-table ops-payment-matrix"><thead><tr><th>应用</th><th>全部设备</th><th>iPhone / iPad 附加条件</th></tr></thead><tbody>'+['PhonePe','Paytm','Google Pay','BHIM','Other UPI'].map((name,i)=>'<tr><th>'+name+'</th><td>'+field('app'+i)+'</td><td>'+field('iosapp'+i)+'</td></tr>').join('')+'</tbody></table></div></section>';
  }
  function homeTable(cfg){const rows=R.homeEntries(cfg),selected=cfg.homeDefaultId||'',legacy=cfg.landing||'';
    return '<section class="rest-field-block full"><div class="table-scroll"><table class="data-table ops-home-table"><thead><tr><th>入口</th><th>展示</th><th>默认进入</th><th>顺序</th></tr></thead><tbody>'+rows.map((row,i)=>'<tr><th>'+e(row.name)+'</th><td><input type="checkbox" aria-label="展示'+e(row.name)+'" data-rest-home="'+e(row.id)+'" '+(row.enabled?'checked':'')+'></td><td><input type="radio" name="home-default" aria-label="默认进入'+e(row.name)+'" data-ops-home-default="'+e(row.id)+'" '+(selected===row.id?'checked':'')+' '+(!row.enabled?'disabled':'')+'></td><td>'+button('↑','home-move','data-index="'+i+'" data-direction="-1" aria-label="上移'+e(row.name)+'" '+(i===0?'disabled':''))+button('↓','home-move','data-index="'+i+'" data-direction="1" aria-label="下移'+e(row.name)+'" '+(i===rows.length-1?'disabled':''))+'</td></tr>').join('')+'</tbody></table></div>'+(!selected?'<div class="ops-reference">沿用原默认入口：'+e(legacy)+'；选择上方入口后才替换。</div>':'')+'</section>';
  }
  function permissions(row){const names={edit:'编辑',publish:'发布',delete:'删除',adjust:'调账',export:'导出',review:'任务复核',retry:'翻译重试'},groups=[{id:'overview',label:'工作台',items:KaliaNavigation.items.filter(i=>i.id==='overview')},...KaliaNavigation.groups];
    return '<section class="ops-permissions full"><div class="detail-section-head"><h3>页面与操作权限</h3><button type="button" class="button small" data-wf-action="permission-preview">权限效果预览</button></div>'+groups.map(g=>'<details class="ops-group" open><summary>'+e(g.label)+'</summary><div class="table-scroll"><table class="data-table"><thead><tr><th>页面</th><th>查看 / 进入</th>'+Object.values(names).map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+g.items.map(item=>{const allowed=(row.permissions||[]).includes(item.id);return '<tr><th>'+e(item.label)+'</th><td><input type="checkbox" data-ws-permission="'+item.id+'" aria-label="访问'+e(item.label)+'" '+(allowed?'checked':'')+'></td>'+Object.entries(names).map(([key,label])=>'<td>'+(WF.actionsFor(item.id).includes(key)?'<input type="checkbox" data-wf-permission="'+item.id+'" data-operation="'+key+'" aria-label="'+e(item.label+' '+label)+'" '+((row.actionPermissions?.[item.id]||['view']).includes(key)?'checked':'')+' '+(!allowed?'disabled':'')+'>':'—')+'</td>').join('')+'</tr>';}).join('')+'</tbody></table></div></details>').join('')+'</section>';
  }
  function logNavigation(){return '';}
  function activitySelector(s){return '<div class="ops-mode-tabs" role="group" aria-label="活动记录类型">'+[[2,'作品'],[3,'聊天'],[4,'内容解锁'],[5,'直播与私密房']].map(([i,label])=>button(label,'activity-kind','data-index="'+i+'" aria-pressed="'+(s.modalTab===i)+'"')).join('')+'</div>';}
  function mailPreview(s){if(s.id!=='mail'||s.tab!=='templates')return '';const db=cp(api.db());db.configs['mail:templates:'+s.sub]=cp(s.config);return '<section class="ops-section ops-mail-preview" id="ops-mail-preview"><h3>当前语言预览</h3>'+WF.mailPreview(db,{language:s.view.subtabs[s.sub],recipient:'preview@example.test'})+'</section>';}
  function afterPage(){if(!api)return;const s=state();enhanceMedia(document.querySelector('#main'));if(s.id==='mail'&&s.tab==='templates')document.querySelector('#ws-config-form')?.insertAdjacentHTML('afterend',mailPreview(s));if(s.id==='support')supportSummary();}
  function afterModal(){const root=document.querySelector('#ws-dialog');enhanceMedia(root);const s=state();if(s.modalView==='user'&&s.modalTab===1){for(const section of [...root.querySelectorAll('.detail-section')]){const title=section.querySelector('h3')?.textContent;if(!['使用额度','内容权益','金币账本'].includes(title))continue;const details=document.createElement('details');details.className='ops-group';details.dataset.opsGroup='user-assets:'+s.modal.id+':'+title;details.open=opened.get(details.dataset.opsGroup)||false;details.innerHTML='<summary>'+e(title)+'</summary>';section.before(details);details.append(section);section.querySelector('h3')?.remove();}}}
  function validation(error,scope='modal'){
    const s=state(),fields=scope==='config'?s.view.sections.flatMap(x=>x.fields):C.fieldsFor(s.view,s.modal,s.id,api.db());
    const tier=s.id==='templates'&&error.match(/^(5|10|15)秒档位.*售价/);const def=tier?{key:'price'+tier[1],group:'生成与价格'}:fields.find(f=>error.includes(f.label))||fields.find(f=>f.required&&!String((scope==='config'?s.config:s.modal)?.[f.key]??'').trim());
    if(def&&s.id==='templates'&&scope==='modal'&&def.group){s.modalTab=['基础资料','生成与价格','素材与预览'].indexOf(def.group);api.renderModal();}
    if(def&&s.id==='tool-settings'&&scope==='config'){const section=s.view.sections.find(x=>x.fields.includes(def));if(section?.panel&&section.panel!==s.toolPanel){s.toolPanel=section.panel;api.renderPage();}}
    const el=def?document.querySelector('#ws-'+scope+'-'+def.key)||document.querySelector('[data-ws-scope="'+scope+'"][data-ws-field="'+def.key+'"]'):s.id==='providers'&&/参数|JSON/.test(error)?document.querySelector('#ws-modal-parameters'):null;
    if(el){let parent=el.parentElement;while(parent){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement;}const target=el.classList.contains('simp-media-source')?el.closest('.detail-media-control,.wf-media-choice,.rest-media-control,.field')?.querySelector('[data-ops-media-picker]')||el:el;el.setAttribute('aria-invalid','true');target.setAttribute('aria-invalid','true');target.focus();target.scrollIntoView({block:'center'});}
    const message=document.querySelector(scope==='config'?'#ws-config-error':'#ws-row-error');if(message)message.textContent=error;
  }
  function confirm(host,title,body,done,label,changes){const s=state(),before=s.modalOriginal||{},after=s.modal||{},keys=[...new Set([...Object.keys(before),...Object.keys(after)])].filter(k=>!eq(before[k],after[k]));
    const lowRisk=s.modal&&['translation','content-tags'].includes(s.id)&&!after.new&&keys.every(k=>['translated','description','locked','translations','language','name','note','english','sort'].includes(k));
    if(lowRisk)done();else host.showConfirm(title,body,done,label,changes);
  }
  const field=R.field;R.field=(def,value,prefix)=>{if(def.type==='home-entries')return homeTable(state().config);return field(def,value,prefix);};
  const input=R.input;R.input=event=>{const el=event.target,s=state();
    if(el.dataset.opsHomeDefault){s.config.homeDefaultId=el.dataset.opsHomeDefault;api.updateSaveState();return true;}
    if(el.dataset.restHome&&s.config.homeDefaultId===el.dataset.restHome&&!el.checked){el.checked=true;api.host.toast('请先选择其他默认入口，再关闭这个入口。');return true;}
    const handled=input(event);
    if(el.dataset.restHome){api.renderPage();return true;}
    if(s.id==='providers'&&s.tab==='specs'&&s.modal&&el.dataset.fcParameter!==undefined){syncParameter(s.modal,Number(el.dataset.fcParameter));refreshParameterOutput(s.modal);}
    return handled;
  };
  function afterInput(event){const s=state(),el=event.target;
    if(s.id==='mail'&&s.tab==='templates'){const preview=document.querySelector('#ops-mail-preview');if(preview)preview.outerHTML=mailPreview(s);}
    if(s.id==='providers'&&s.tab==='specs'&&s.modal&&['duration','resolution','ratio'].includes(el.dataset.wsField)){const key={duration:'seconds',resolution:'resolution',ratio:'aspectRatio'}[el.dataset.wsField],p=s.modal.generationParameters?.find(x=>x.key===key);if(p){p.value=s.modal[el.dataset.wsField];api.renderModal();}}
    if(s.id==='rules'&&['enabled','hint','reward'].includes(el.dataset.wsField)){api.renderPage();document.querySelector('[data-ws-field="'+el.dataset.wsField+'"]')?.focus();}
    if(s.id==='tool-settings'&&s.tab==='home'&&el.dataset.wsField==='landing')delete s.config.homeDefaultId;
  }
  function syncParameter(row,index){const p=row.generationParameters[index],target={seconds:'duration',resolution:'resolution',aspectRatio:'ratio'}[p?.key];if(target){row[target]=p.value;const el=document.querySelector('#ws-modal-'+target);if(el)el.value=p.value;}}
  function refreshParameterOutput(row){const el=document.querySelector('#ops-effective-json');if(el)el.textContent=effectiveParameters(row);}
  function effectiveParameters(row){let raw;try{raw=JSON.parse(row.parameters||'{}');}catch{return '兼容 JSON 格式无效';}if(!raw||typeof raw!=='object'||Array.isArray(raw))return '兼容 JSON 须为对象';return JSON.stringify({...raw,...Object.fromEntries((row.generationParameters||[]).map(p=>[p.key,p.value]))},null,2);}
  function parameterPanel(row){if(state().id!=='providers'||state().tab!=='specs')return '';return '<details class="ops-group"><summary>有效参数与兼容值核对</summary><pre id="ops-effective-json">'+e(effectiveParameters(row))+'</pre>'+button('将兼容 JSON 归入参数表','import-parameters')+'<div id="ops-parameter-error" role="alert"></div></details>';}
  const rowError=C.rowError;C.rowError=(row,id,db)=>{const err=rowError(row,id,db);if(err)return err;if(id==='providers'&&state().tab==='specs'){let raw;try{raw=JSON.parse(row.parameters||'{}');}catch{return '兼容参数 JSON 必须为有效 JSON';}if(!raw||typeof raw!=='object'||Array.isArray(raw))return '兼容参数 JSON 须为对象';for(const [param,top]of [['seconds','duration'],['resolution','resolution'],['aspectRatio','ratio']]){const value=row.generationParameters?.find(p=>p.key===param);if(value&&String(value.value)!==String(row[top]))return '输出设置与生成参数的 '+param+' 不一致，请在参数表重新填写后保存。';}}
    return '';};
  const toolError=C.toolError;C.toolError=(cfg,id,db)=>{const err=toolError(cfg,id,db);if(err)return err;return id==='home'&&cfg.homeDefaultId&&!R.homeEntries(cfg).some(x=>x.id===cfg.homeDefaultId&&x.enabled)?'默认入口必须为已展示的入口。':'';};
  const click=R.click;R.click=event=>{const el=event.target.closest('[data-ops-action]');if(!el){const handled=click(event),action=event.target.closest('[data-fc-action]')?.dataset.fcAction;if(state().id==='providers'&&state().tab==='specs'&&['parameter-add','parameter-custom','parameter-remove'].includes(action)){(state().modal.generationParameters||[]).forEach((_,i)=>syncParameter(state().modal,i));api.renderModal();}return handled;}const a=el.dataset.opsAction,s=state();
    if(a==='home-move'){const rows=cp(R.homeEntries(s.config)),i=Number(el.dataset.index),j=i+Number(el.dataset.direction);if(rows[j])[rows[i],rows[j]]=[rows[j],rows[i]];s.config.homeEntries=rows;api.renderPage();}
    if(a==='activity-kind'){s.modalTab=Number(el.dataset.index);api.renderModal();}
    if(a==='tier-media'){s.modalTab=2;api.renderModal();document.querySelector('#ws-modal-'+el.dataset.key)?.focus();}
    if(a==='import-parameters'){let raw;try{raw=JSON.parse(s.modal.parameters||'{}');}catch{api.host.toast('请先修正兼容 JSON 格式。');return true;}if(!raw||typeof raw!=='object'||Array.isArray(raw)){api.host.toast('兼容 JSON 须为对象。');return true;}
      const conflicts=(s.modal.generationParameters||[]).filter(p=>Object.hasOwn(raw,p.key)&&!eq(p.value,raw[p.key]));
      if(conflicts.length){api.host.showConfirm('使用兼容 JSON 中的同名值？',conflicts.map(p=>p.key).join('、'),()=>importParameters(raw,true),'使用 JSON 值',conflicts.map(p=>({label:p.key,old:String(p.value),new:String(raw[p.key])})));}else importParameters(raw,false);
    }
    return true;
  };
  function importParameters(raw,replace){const s=state(),row=s.modal,list=cp(row.generationParameters||[]);for(const [key,value]of Object.entries(raw)){const found=list.find(p=>p.key===key);if(found){if(replace)found.value=value;}else if(['string','number','boolean'].includes(typeof value))list.push({key,value,type:typeof value==='string'?'text':typeof value});}
    // Complex or unknown protocol structures stay intact in JSON; scalar duplicates move to one editor.
    row.generationParameters=list;const extra=Object.fromEntries(Object.entries(raw).filter(([k,v])=>!list.some(p=>p.key===k&&eq(p.value,v))));row.parameters=JSON.stringify(extra,null,2);list.forEach((_,i)=>syncParameter(row,i));api.renderModal();api.host.toast('参数已应用到当前规格草稿。');}
  function enhanceMedia(root){if(!root)return;for(const select of root.querySelectorAll('.detail-media-control select,.wf-media-choice select,.rest-media-control select,select[data-fc-gift-kind],select[data-ws-field=sourceImage],select[data-ws-field=loopPreview],select[data-ws-field=example],select[data-ws-field=cover],select[data-ws-field=media]')){const holder=select.parentElement,existing=select.closest('.dp-media-card')||holder;if(existing.querySelector('[data-ops-media-picker]'))continue;const b=document.createElement('button');b.type='button';b.className='button small';b.dataset.opsMediaPicker='';b.textContent='选择素材';b.addEventListener('click',()=>openPicker(select));holder.append(b);}}
  function openPicker(select){picker={select,options:[...select.options].filter(o=>o.value).map(o=>({value:o.value,label:o.textContent}))};let dialog=document.querySelector('#ops-media-picker');if(!dialog){dialog=document.createElement('dialog');dialog.id='ops-media-picker';dialog.className='ops-media-dialog';document.body.append(dialog);dialog.addEventListener('click',event=>{const chosen=event.target.closest('[data-ops-pick]');if(chosen){const target=picker?.select;if(target?.isConnected){target.value=chosen.dataset.opsPick;target.dispatchEvent(new Event('change',{bubbles:true}));}dialog.close();picker=null;}if(event.target.closest('[data-ops-picker-close]')){dialog.close();picker=null;}});dialog.addEventListener('input',event=>{if(event.target.id==='ops-media-search')drawPickerList(event.target.value);});}
    const label=document.querySelector('label[for="'+CSS.escape(select.id)+'"]')?.textContent||select.getAttribute('aria-label')||'当前素材位置';dialog.innerHTML='<div class="modal-head"><h2>选择素材 · '+e(label)+'</h2><button class="icon-button" type="button" data-ops-picker-close aria-label="关闭素材选择">×</button></div><div class="aux-body"><label class="fc-control">搜索素材<input id="ops-media-search" type="search"></label><div id="ops-picker-list" class="ops-picker-grid"></div></div>';drawPickerList('');dialog.showModal();}
  function drawPickerList(query){document.querySelector('#ops-picker-list').innerHTML=picker.options.filter(o=>o.label.toLowerCase().includes(query.toLowerCase())).map(o=>'<button type="button" data-ops-pick="'+e(o.value)+'"><img src="'+e(window.KaliaMediaUploads?.resolve(o.value)||'assets/media-placeholder.svg')+'" alt="素材预览"><span>'+e(o.label)+'</span></button>').join('')||'<p>没有符合的素材</p>';}
  function seriesLayout(){const remake=document.querySelector('[data-series-field="remakeEnabled"]');if(remake){const body=remake.closest('.series-section-body');if(body){const visible=remake.closest('.series-switch')||remake.closest('label')||remake.parentElement;for(const child of body.children)if(child!==visible&&!child.contains(remake)&&!['H2'].includes(child.tagName))child.hidden=!remake.checked;}}}
  function episodeLayout(root){const form=root.querySelector('#series-episode-form');if(!form||form.dataset.opsEpisodeLayout)return;form.dataset.opsEpisodeLayout='true';const body=root.querySelector('.aux-body'),formGrid=body?.querySelector('.form-grid');if(!body||!formGrid)return;
    const basics=document.createElement('section'),media=document.createElement('section'),unlock=document.createElement('section');for(const [node,title]of [[basics,'基本信息'],[media,'视频与封面'],[unlock,'播放与解锁']]){node.className='ops-section';node.innerHTML='<h3>'+title+'</h3><div class="form-grid"></div>';}
    const move=(selector,target)=>{const el=root.querySelector(selector);if(el){const wrapper=el.closest('.field')||el.closest('fieldset')||el.closest('label');if(wrapper)target.querySelector('.form-grid').append(wrapper);}};
    for(const key of ['number','title'])move('#episode-'+key,basics);move('#episode-media',media);for(const key of ['unlock','price'])move('#episode-'+key,unlock);
    for(const cb of [...body.querySelectorAll('.series-checkbox')])unlock.querySelector('.form-grid').append(cb);
    for(const fieldset of [...body.querySelectorAll('fieldset.rest-block')]){if(fieldset.querySelector('[data-rest-subtitle]')){const details=document.createElement('details');details.className='ops-group';details.innerHTML='<summary>多语言字幕</summary>';fieldset.before(details);details.append(fieldset);}else media.querySelector('.form-grid').append(fieldset);}
    formGrid.replaceWith(basics,media,unlock);body.querySelectorAll(':scope > .help').forEach(x=>x.remove());episodePriceVisibility(root);
  }
  function episodePriceVisibility(root=document){const control=root.querySelector('#episode-price'),mode=root.querySelector('#episode-unlock');if(control&&mode)control.closest('.field').hidden=mode.value==='true';}
  function supportSummary(){const s=state(),row=api.rowsFor().find(r=>r.id===s.supportId);if(!row)return;const user=WF.rows(api.db(),'users','directory').find(u=>u.uid===row.uid||u.name===row.name),root=document.querySelector('.ws-support-context');if(!root)return;if(user){const data=root.querySelector('.ws-pairs');if(data)data.innerHTML='<div><dt>用户</dt><dd>'+e(user.name)+'</dd></div><div><dt>金币</dt><dd>'+e(user.coins)+'</dd></div><div><dt>会员</dt><dd>'+e(user.member)+'</dd></div>';}else root.querySelector('.ws-pairs')?.replaceChildren(Object.assign(document.createElement('p'),{textContent:'未关联用户，请从用户中心核对。'}));}
  document.addEventListener('toggle',event=>{const el=event.target;if(el.dataset?.opsGroup)opened.set(el.dataset.opsGroup,el.open);},true);
  // All handlers are delegated; moving a field never disconnects it from its draft.
  document.addEventListener('change',event=>{if(event.target.dataset.seriesField==='remakeEnabled')seriesLayout();if(event.target.dataset.episodeField==='free')episodePriceVisibility();});
  return {rowFields,configSection,permissions,logNavigation,activitySelector,parameterPanel,afterPage,afterModal,afterInput,validation,confirm,seriesLayout,episodeLayout,enhanceMedia};
})();
