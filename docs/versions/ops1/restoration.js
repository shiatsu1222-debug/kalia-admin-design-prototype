// Restores controls observed in the source admin. All assets and writes stay local.
window.KaliaRestoration = (() => {
  'use strict';
  const D=window.KaliaWorkspaceData,C=window.KaliaConfiguration,WF=window.KaliaWorkflow;
  const copy=v=>JSON.parse(JSON.stringify(v)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const {f,sel,num,toggle,area,section,view}=D;
  let api,channelDraft=null,channelOriginal=null;
  const builtins=[['live','Live 直播'],['new','New 上新'],['hot','Hot 热门'],['sweet','Sweet 甜美'],['playful','Playful 俏皮'],['seductive','Seductive 迷人'],['dominant','Dominant 强势']].map(([id,name])=>({id,name,builtin:true}));
  const homeDefaults=[['wizard','创建角色'],['face','AI 换脸'],['couple','AI 情侣'],['eraser','AI 擦除'],['custom','自定义'],['mix','场景混剪']].map(([id,name])=>({id,name,enabled:true}));
  const languages=[['en','英语'],['es','西班牙语'],['fr','法语'],['pt','葡萄牙语'],['hi','印地语'],['zh-CN','简体中文']];
  const btn=(name,action,extra='')=>`<button type="button" class="button small" data-rest-action="${action}" ${extra}>${name}</button>`;
  const control=(label,html)=>`<div class="field"><label>${e(label)}${html}</label></div>`;
  const assets=[['','未选择'],['DEMO-IMAGE-01','示例图片 01'],['DEMO-IMAGE-02','示例图片 02']];
  const select=(attrs,options,value)=>`<select ${attrs}>${options.map(x=>{const [v,n]=Array.isArray(x)?x:[x,x];return `<option value="${e(v)}" ${v===value?'selected':''}>${e(n)}</option>`}).join('')}${value&&!options.some(x=>(Array.isArray(x)?x[0]:x)===value)?`<option selected value="${e(value)}">${e(value)}（保留原值）</option>`:''}</select>`;
  const block=(title,body)=>`<fieldset class="rest-block full"><legend>${e(title)}</legend>${body}</fieldset>`;
  function taxonomyView(id,label,target,names){return view(id,label,[['name','分类 / 标签'],['note','中文运营备注'],['english','前台英文名'],['slug','唯一标识'],['target','适用对象'],['sort','排序'],['updated','更新时间'],['status','状态']],names.map((name,i)=>({name,note:'',english:'',slug:id+'-'+(i+1),target,sort:(i+1)*10,updated:'—',status:'已启用',kind:'分类',description:''})),[f('name','分类 / 标签名称','text','',{required:true}),sel('kind','类型',['分类','标签']),f('note','中文运营备注'),f('english','前台英文名'),f('slug','唯一标识','text','',{required:true}),f('target','适用对象','text',target,{readonly:true}),num('sort','排序',10),area('description','描述'),sel('status','状态',['已启用','已停用'])],{canAdd:true,addLabel:'新增分类 / 标签',extraAction:'预览',reorder:true,filters:[sel('status','状态',['全部状态','已启用','已停用'])]});}
  D.pages['content-tags'].kind='taxonomy';
  D.pages['content-tags'].tabs=[taxonomyView('role-tags','角色性格标签','角色',['Sweet 甜美','Playful 俏皮','Seductive 迷人','Dominant 强势']),taxonomyView('series-tags','剧集题材分类','剧集',['都市','旅行','剧情','喜剧'])];
  const home=D.pages['tool-settings'].tabs.find(t=>t.id==='home');
  home.sections[0].fields=home.sections[0].fields.filter(f=>!['templates','wizard','eraser','photo','video','mix'].includes(f.key));
  home.sections.splice(1,0,section('首页功能入口',[f('homeEntries','入口展示与顺序','home-entries',null)]));
  for(const tab of D.pages.store.tabs.filter(t=>t.id!=='settings')){
    tab.fields.push(...(tab.id==='coins'?[num('firstBonus','首次购买额外金币',0),toggle('popular','热门商品',false)]:[]));
    if(['members','firstbuy'].includes(tab.id))tab.fields.push(toggle('onceFirst','一次性首购礼包',false),toggle('memberCoinBonus','包含金币包会员加赠权益',false),sel('changePolicy','套餐变更规则',[['','待配置'],['immediate','即时生效'],['next-cycle','下周期生效']],''));
    tab.fields.push(f('giftContent','随单赠送的永久内容','gift-content',[]));
  }
  const oldOptionFields=C.optionFields;
  C.optionFields=(v,rows)=>[...oldOptionFields(v,rows),area('prompt','选项模型提示词',''),f('sourceImage','独立静态原图','static-image','')];
  const oldFields=C.fieldsFor;
  C.fieldsFor=(v,r,id,db)=>{
    const fields=oldFields(v,r,id,db);
    if(id==='providers'&&v.id==='models')return [...fields,f('inputConstraints','模型输入约束','key-values',[])];
    if(id==='providers'&&v.id==='specs')return [...fields,f('generationParameters','生成参数','generation-parameters',[]),...[
      ['inputTextLimit','输入文字上限（字符）'],['outputTokenLimit','生成文字上限（Token）'],['inputVideoLimit','输入视频时长上限（秒）'],['inputImageLimit','输入图片上限（张）'],['responseSizeLimit','响应大小上限（MiB）']
    ].map(([key,label])=>num(key,label,null)),sel('textReturnMode','文本返回方式',[['','待配置'],['complete','生成完一次返回']],'' )];
    return fields;
  };
  const oldRowError=C.rowError;
  C.rowError=(r,id,db)=>{
    const err=oldRowError(r,id,db);if(err)return err;
    if(id==='content-tags'){
      if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(r.slug||''))return '唯一标识只能包含字母、数字、下划线或短横线。';
      if(api.rowsFor().some(x=>x.id!==r.id&&x.slug===r.slug))return '当前分类目录已有相同的唯一标识。';
    }
    for(const key of ['inputConstraints','generationParameters']){
      const list=r[key]||[];if(list.some(x=>!String(x.key||'').trim()))return '请填写每项参数的名称，或移除空白项。';
      if(new Set(list.map(x=>x.key.trim())).size!==list.length)return '同一组参数名称不能重复。';
      if(list.some(x=>x.type==='number'&&(x.value===''||!Number.isFinite(Number(x.value)))))return '数字参数须填写有效数值。';
    }
    if(id==='providers'&&r.parameters){let raw;try{raw=JSON.parse(r.parameters);}catch{}if(raw&&typeof raw==='object'&&(r.generationParameters||[]).some(x=>Object.hasOwn(raw,x.key.trim())))return '生成参数与参数定义 JSON 存在同名项，请只保留一个配置入口中的值。';}
    return '';
  };
  function channels(db=api.db()){return db.navigationChannels||builtins;}
  function sync(db){const names=channels(db).map(x=>x.name);D.pages.discovery.tabs[0].subtabs=names;}
  function key(s,db){return s.id==='discovery'&&s.tab==='categories'?`discovery:categories:channel-${channels(db)[s.sub]?.id||'live'}`:`${s.id}:${s.tab}:${s.sub}`;}
  function migrate(db){
    if(db.restorationRevision===1){sync(db);return db;}
    const next=copy(db);next.navigationChannels=copy(builtins);
    for(const part of ['rows','configs'])for(let i=0;i<builtins.length;i++){const from='discovery:categories:'+i,to='discovery:categories:channel-'+builtins[i].id;if(Object.hasOwn(next[part],from)&&!Object.hasOwn(next[part],to))next[part][to]=copy(next[part][from]);}
    next.restorationRevision=1;sync(next);return next;
  }
  function homeEntries(config){if(Array.isArray(config.homeEntries))return config.homeEntries;return homeDefaults.map(x=>({...x,enabled:x.id==='face'||x.id==='couple'?config.templates!==false:x.id==='custom'?config.photo!==false||config.video!==false:config[x.id]!==false}));}
  function homeControls(config){return block('前台入口',`<div class="rest-order-list">${homeEntries(config).map((x,i)=>`<div><label><input type="checkbox" data-rest-home="${e(x.id)}" ${x.enabled?'checked':''}>${e(x.name)}</label><div class="actions">${btn('↑','home-move',`data-index="${i}" data-direction="-1" aria-label="上移${e(x.name)}" ${i===0?'disabled':''}`)}${btn('↓','home-move',`data-index="${i}" data-direction="1" aria-label="下移${e(x.name)}" ${i===5?'disabled':''}`)}</div></div>`).join('')}</div>`);}
  function field(def,value,prefix){
    const attr=`data-ws-field="${def.key}" data-ws-scope="${prefix}"`;
    if(def.type==='home-entries')return homeControls(api.state().config);
    if(def.type==='static-image')return block(def.label,`<div class="rest-inline">${select(attr,assets,value)}<label class="button small">替换原图<input type="file" data-rest-image="${def.key}" accept="image/png,image/jpeg,image/webp" aria-label="替换静态原图"></label>${btn('预览','image-preview',`data-field="${def.key}"`)}${btn('移除','image-clear',`data-field="${def.key}"`)}</div><label class="rest-media-name">原图名称<input data-ws-field="sourceImageName" data-ws-scope="modal" value="${e(api.state().modal?.sourceImageName||'')}" maxlength="120" aria-label="静态原图名称"></label>`);
    if(def.type==='gift-content')return giftControls(value||[]);
    if(['key-values','generation-parameters'].includes(def.type))return parameterControls(def,value||[]);
    return null;
  }
  function parameterControls(def,list){return block(def.label,`<div class="rest-parameters">${list.map((x,i)=>`<div><label>参数名称<input data-rest-param="${def.key}" data-index="${i}" data-prop="key" value="${e(x.key)}" maxlength="100"></label><label>值类型${select(`data-rest-param="${def.key}" data-index="${i}" data-prop="type"`,['text','number','boolean'],x.type||'text')}</label><label>参数值${x.type==='boolean'?`<input type="checkbox" data-rest-param="${def.key}" data-index="${i}" data-prop="value" ${x.value?'checked':''}>`:`<input type="${x.type==='number'?'number':'text'}" data-rest-param="${def.key}" data-index="${i}" data-prop="value" value="${e(x.value)}">`}</label>${btn('移除','parameter-remove',`data-field="${def.key}" data-index="${i}"`)}</div>`).join('')}</div><div class="rest-inline">${def.type==='generation-parameters'?btn('添加深度思考','parameter-reasoning',`data-field="${def.key}"`):''}${btn(def.type==='key-values'?'添加自定义输入约束':'添加生成参数','parameter-add',`data-field="${def.key}"`)}</div>`);}
  function giftControls(list){return block('随单赠送的永久内容',`<div class="rest-gifts">${list.map((x,i)=>`<div>${select(`data-rest-gift="${i}" data-prop="kind"`,['相册','图片','视频'],x.kind)}<input aria-label="内容编号 ${i+1}" placeholder="内容编号" data-rest-gift="${i}" data-prop="contentId" value="${e(x.contentId)}"><input aria-label="内容名称 ${i+1}" placeholder="内容名称" data-rest-gift="${i}" data-prop="name" value="${e(x.name)}">${btn('移除','gift-remove',`data-index="${i}"`)}</div>`).join('')}</div>${btn('选择赠送内容','gift-add')}`);}
  function giftPicker(){const r=api.state().modal;if(!r)return;const box=document.querySelector('#rest-gift-picker');if(box){box.remove();return;}const el=document.createElement('div');el.id='rest-gift-picker';el.className='rest-block';el.innerHTML=`<div class="rest-inline">${[['相册','DEMO-ALBUM-01','示例相册'],['图片','DEMO-IMAGE-01','示例图片'],['视频','DEMO-VIDEO-01','示例视频']].map(([kind,id,name])=>btn(name,'gift-pick',`data-kind="${kind}" data-id="${id}" data-name="${name}"`)).join('')}${btn('取消选择','gift-add')}</div>`;document.querySelector('.rest-gifts')?.parentElement.append(el);}
  function legacyTaxonomy(s,db){const prior=db.configs[`${s.id}:${s.tab}:0`];return s.id==='content-tags'&&prior?.names?`<details class="rest-legacy"><summary>旧版文本配置（保留待核对）</summary><pre>${e(prior.names)}</pre><p>旧文本未自动转换为分类编号，请在目录中逐项核对。</p></details>`:'';}
  function taxonomyCatalog(db=api.db(),tab='role-tags'){return copy(db.rows[`content-tags:${tab}:0`]||D.pages['content-tags'].tabs.find(t=>t.id===tab).rows);}
  function openChannels(){
    channelDraft=copy(channels());channelOriginal=copy(channelDraft);drawChannels();document.querySelector('#rest-dialog').showModal();
  }
  function drawChannels(){
    const dialog=document.querySelector('#rest-dialog'),available=builtins.filter(b=>!channelDraft.some(x=>x.id===b.id)),tags=taxonomyCatalog().filter(x=>x.status==='已启用'&&!channelDraft.some(c=>c.taxonomyId===x.id));
    dialog.innerHTML=`<div class="modal-head"><h2>管理频道</h2>${btn('关闭','channels-close','aria-label="关闭频道管理"')}</div><div class="aux-body"><div class="rest-order-list">${channelDraft.map((x,i)=>`<div><b>${e(x.name)}</b><div class="actions">${btn('↑','channel-move',`data-index="${i}" data-direction="-1" ${i===0?'disabled':''} aria-label="上移${e(x.name)}"`)}${btn('↓','channel-move',`data-index="${i}" data-direction="1" ${i===channelDraft.length-1?'disabled':''} aria-label="下移${e(x.name)}"`)}${btn('移除','channel-remove',`data-index="${i}" ${channelDraft.length===1?'disabled':''}`)}</div></div>`).join('')}</div><div class="rest-inline"><label>恢复内置频道${select('id="rest-builtin"',available.map(x=>[x.id,x.name]),available[0]?.id)}</label>${btn('恢复频道','channel-restore',available.length?'':'disabled')}</div><div class="rest-inline"><label>角色分类${select('id="rest-taxonomy"',tags.map(x=>[x.id,x.name]),tags[0]?.id)}</label>${btn('加入性格频道','channel-taxonomy',tags.length?'':'disabled')}</div><p id="rest-error" role="alert"></p></div><div class="modal-foot"><span class="wf-save-scope">频道顺序与展示</span><div class="actions">${btn('取消','channels-close')}${btn('保存频道并生效','channels-save')}</div></div>`;
  }
  function closeChannels(){const done=()=>{channelDraft=null;channelOriginal=null;document.querySelector('#rest-dialog')?.close();};if(dirty())api.host.showConfirm('放弃频道调整？','频道调整尚未保存。',done,'放弃修改');else done();}
  function dirty(){return !!channelDraft&&!same(channelDraft,channelOriginal);}
  function discard(){channelDraft=null;channelOriginal=null;document.querySelector('#rest-dialog')?.close();}
  function init(context){api=context;const dialog=document.createElement('dialog');dialog.id='rest-dialog';dialog.className='aux-dialog rest-dialog';dialog.setAttribute('aria-label','频道管理');dialog.addEventListener('cancel',event=>{event.preventDefault();closeChannels();});document.body.append(dialog);}
  function input(event){const el=event.target,s=api.state();
    if(el.dataset.restImage&&s.modal){const file=el.files?.[0];if(!file)return true;if(!/\.(png|jpe?g|webp)$/i.test(file.name)){api.host.toast('请选择 PNG、JPG 或 WebP 图片。');el.value='';return true;}s.modal[el.dataset.restImage]='LOCAL-IMAGE-'+Date.now();s.modal.sourceImageName=file.name;s.modal.sourceImageFile={name:file.name,size:file.size,localOnly:true};api.renderModal();return true;}
    if(el.dataset.wsField==='sourceImage'&&s.modal){delete s.modal.sourceImageFile;s.modal.sourceImageName='';}
    if(el.dataset.restHome){s.config.homeEntries=copy(homeEntries(s.config));s.config.homeEntries.find(x=>x.id===el.dataset.restHome).enabled=el.checked;api.updateSaveState();return true;}
    if(el.dataset.restParam&&s.modal){const row=s.modal[el.dataset.restParam][Number(el.dataset.index)],prop=el.dataset.prop;row[prop]=el.type==='checkbox'?el.checked:prop==='value'&&row.type==='number'&&el.value!==''?Number(el.value):el.value;if(prop==='type'){row.value=el.value==='boolean'?false:'';api.renderModal();}return true;}
    if(el.dataset.restGift!==undefined&&s.modal){s.modal.giftContent[Number(el.dataset.restGift)][el.dataset.prop]=el.value;return true;}
    return false;
  }
  function click(event){const s=api.state(),preview=event.target.closest('[data-ws-action=extra]');if(preview&&s.id==='content-tags'){const row=api.rowsFor().find(x=>x.id===preview.dataset.id);if(row)api.host.showAux('分类预览',`<h3>${e(row.english||row.name)}</h3><p>${e(row.description)}</p><p>${e(row.kind)} · ${e(row.target)} · ${e(row.status)}</p>`);return true;}const el=event.target.closest('[data-rest-action]');if(!el)return false;const a=el.dataset.restAction,r=s.modal;
    if(a==='channels-open'){if(api.dirty())api.host.toast('请先保存或放弃当前频道规则。');else openChannels();}
    if(a==='channels-close')closeChannels();
    if(a==='channel-move'){const i=Number(el.dataset.index),j=i+Number(el.dataset.direction);if(j>=0&&j<channelDraft.length)[channelDraft[i],channelDraft[j]]=[channelDraft[j],channelDraft[i]];drawChannels();}
    if(a==='channel-remove'){if(channelDraft.length>1)channelDraft.splice(Number(el.dataset.index),1);drawChannels();}
    if(a==='channel-restore'){const b=builtins.find(x=>x.id===document.querySelector('#rest-builtin').value);if(b&&!channelDraft.some(x=>x.id===b.id))channelDraft.push(copy(b));drawChannels();}
    if(a==='channel-taxonomy'){const tag=taxonomyCatalog().find(x=>x.id===document.querySelector('#rest-taxonomy').value);if(tag&&!channelDraft.some(x=>x.taxonomyId===tag.id))channelDraft.push({id:'taxonomy-'+tag.id,taxonomyId:tag.id,name:tag.name,builtin:false});drawChannels();}
    if(a==='channels-save'){
      const before=copy(channels()),after=copy(channelDraft),active=channels()[s.sub]?.id;
      api.host.showConfirm('保存频道配置？','只修改频道顺序和展示，移除频道的角色与规则仍保留。',()=>{const next=copy(api.db());next.navigationChannels=after;api.audit(next,'更新频道','发现页频道',JSON.stringify(before),JSON.stringify(after));if(api.commit(next)){discard();sync(next);s.sub=Math.max(0,after.findIndex(x=>x.id===active));api.reloadConfig();api.host.setQuery({sub:s.sub,channel:after[s.sub]?.id});api.renderPage();}},'保存频道');
    }
    if(a==='home-move'){s.config.homeEntries=copy(homeEntries(s.config));const list=s.config.homeEntries,i=Number(el.dataset.index),j=i+Number(el.dataset.direction);if(j>=0&&j<list.length)[list[i],list[j]]=[list[j],list[i]];api.renderPage();}
    if(a==='parameter-add'||a==='parameter-reasoning'){r[el.dataset.field]=copy(r[el.dataset.field]||[]);if(a==='parameter-reasoning'&&r[el.dataset.field].some(x=>x.key==='enable_thinking')){api.host.toast('深度思考参数已添加。');return true;}r[el.dataset.field].push(a==='parameter-reasoning'?{key:'enable_thinking',type:'boolean',value:false}:{key:'',type:'text',value:''});api.renderModal();}
    if(a==='parameter-remove'){r[el.dataset.field].splice(Number(el.dataset.index),1);api.renderModal();}
    if(a==='image-clear'){r[el.dataset.field]='';delete r.sourceImageFile;r.sourceImageName='';api.renderModal();}
    if(a==='image-preview'){const value=r[el.dataset.field];if(!value)api.host.toast('请先选择静态原图。');else{let preview=document.querySelector('#rest-image-preview');if(!preview){preview=document.createElement('img');preview.id='rest-image-preview';preview.src='assets/media-placeholder.svg';preview.alt='静态原图预览占位';preview.className='rest-image-preview';el.closest('fieldset').append(preview);}}}
    if(a==='gift-add')giftPicker();
    if(a==='gift-pick'){r.giftContent=copy(r.giftContent||[]);if(!r.giftContent.some(x=>x.contentId===el.dataset.id))r.giftContent.push({kind:el.dataset.kind,contentId:el.dataset.id,name:el.dataset.name});api.renderModal();}
    if(a==='gift-remove'){r.giftContent.splice(Number(el.dataset.index),1);api.renderModal();}
    return true;
  }
  function valueText(value){if(Array.isArray(value))return JSON.stringify(value);return String(value??'');}
  function episodeFields(ep){return block('视频与播放',`${control('正片视频名称（可改名）',`<input data-episode-field="mediaName" value="${e(ep.mediaName)}" maxlength="120">`)}<div class="rest-inline"><button type="button" class="button small" data-rest-episode-action="video-preview">预览视频</button><button type="button" class="button small" data-rest-episode-action="video-remove">移除视频</button></div><label class="series-checkbox"><input type="checkbox" data-episode-field="unavailable" ${ep.unavailable?'checked':''}>暂不可播（仅展示，不可解锁）</label>`)+block('单集封面',`${control('封面素材',select('data-episode-field="cover"',assets,ep.cover||''))}${control('封面名称（可改名）',`<input data-episode-field="coverName" value="${e(ep.coverName||'')}" maxlength="120">`)}<div class="rest-inline"><label class="button small">替换封面<input type="file" data-rest-episode-cover accept="image/png,image/jpeg,image/webp" aria-label="替换单集封面"></label><button type="button" class="button small" data-rest-episode-action="cover-preview">预览封面</button><button type="button" class="button small" data-rest-episode-action="cover-remove">移除封面</button></div>`)+block('多语言字幕 · VTT',`<div class="rest-subtitles">${languages.map(([code,name])=>`<div><b>${name}</b><span>${e(ep.subtitles?.[code]?.name||'未选择')}</span><label class="button small">选择 VTT<input type="file" data-rest-subtitle="${code}" accept=".vtt,text/vtt" aria-label="${name}字幕 VTT"></label><button type="button" class="button small" data-rest-subtitle-clear="${code}" ${ep.subtitles?.[code]?'':'disabled'}>移除</button></div>`).join('')}</div>`);}
  async function episodeInput(event,ep,render,isCurrent){const el=event.target;if(!el.dataset.restSubtitle)return false;const file=el.files?.[0],code=el.dataset.restSubtitle;if(!file)return true;let error='';if(!/\.vtt$/i.test(file.name)||file.size>2*1024*1024)error='请选择不超过 2 MiB 的 VTT 字幕。';else{const text=await file.text();if(!/^\uFEFF?WEBVTT(?:[ \t\r\n]|$)/.test(text))error='VTT 文件缺少 WEBVTT 文件头。';}if(!isCurrent())return true;if(error){document.querySelector('#episode-error').textContent=error;el.value='';return true;}ep.subtitles={...ep.subtitles,[code]:{name:file.name,size:file.size,localOnly:true}};render();return true;}
  return {init,migrate,sync,key,field,input,click,dirty,discard,legacyTaxonomy,taxonomyCatalog,valueText,homeEntries,episodeFields,episodeInput,languages};
})();
