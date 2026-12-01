// Shared definitions for the local prototype. No production services are called.
window.KaliaConfiguration=(()=>{
  'use strict';
  const D=KaliaWorkspaceData,{f,sel,num,toggle,area,section}=D,clone=v=>JSON.parse(JSON.stringify(v));
  const specs=[
    ['persona','Demo Text','人设默认',0,.01],['reply','Demo Text','角色回复默认',1,.01],['live','Demo Text','主播接话默认',0,.01],['translation','Demo Text','翻译默认',0,.01],['translation-lite','Demo Text Lite','翻译默认',0,.005],
    ['portrait','Demo Image','肖像默认',200,.04],['camera','Demo Image','相机照片默认',50,.04],
    ['photo','Demo Image Edit','照片默认',50,.08],['face-photo','Demo Image Edit','照片换脸默认',50,.08],['eraser','Demo Image Edit','擦除竖屏',50,.08],
    ['face-video','Demo Face Swap','视频换脸默认',25,.1],
    ...[5,10,15].map((seconds,i)=>['video-'+seconds,'Demo Video','视频 '+seconds+' 秒',[100,200,300][i],[.4,.75,1.1][i]])
  ].map(([id,model,name,price,cost])=>({specId:id,model,name,price,cost,duration:Number(name.match(/(\d+) 秒/)?.[1]||0),status:'已启用'}));
  const purposes={
    '文本生成':['文本'],'角色人设':['文本'],'角色回复':['文本'],'主播回复':['文本'],'文案翻译':['文本'],
    '图片生成':['图片生成'],'角色肖像':['图片生成'],'编辑参考图片':['图片编辑'],'图片换脸':['图片编辑','换脸'],'图片擦除':['图片编辑'],
    '视频生成':['视频生成'],'从图片生成视频':['视频生成'],'视频参考生成':['视频生成'],'视频换脸':['换脸']
  };
  const baseModels=[['Demo Text','文本'],['Demo Text Lite','文本'],['Demo Image','图片生成'],['Demo Image Edit','图片编辑'],['Demo Video','视频生成'],['Demo Face Swap','换脸']];
  const provider=D.pages.providers.tabs.find(t=>t.id==='models');
  baseModels.forEach(([name,capability],i)=>{if(!provider.rows.some(r=>r.name===name))provider.rows.push({id:'model-shared-'+i,name,provider:'Demo Cloud',capability,modelId:'demo/'+i,status:'已启用'})});
  const definitions=D.pages.providers.tabs.find(t=>t.id==='specs');
  for(const spec of specs)if(!definitions.rows.some(r=>r.name===spec.name&&r.model===spec.model))definitions.rows.push({...spec,id:'definition-'+spec.specId,resolution:spec.duration?'720p':'默认',ratio:'9:16',parameters:'{}'});
  provider.fields.find(field=>field.key==='capability').options=['文本','图片生成','图片编辑','换脸','视频生成'];

  const bindings=D.pages.functions.tabs[0];
  bindings.rows.forEach(row=>{
    if(row.name.includes('人设'))row.purpose='角色人设';
    else if(row.name.includes('翻译'))row.purpose='文案翻译';
    else if(row.name.includes('肖像'))row.purpose='角色肖像';
    else if(row.name.includes('照片模板'))row.purpose='图片换脸';
    else if(row.name.includes('擦除'))row.purpose='图片擦除';
    else if(row.model==='Demo Image Edit')row.purpose='编辑参考图片';
    else if(row.name.includes('直播'))row.purpose='主播回复';
    else if(row.name.includes('角色回复'))row.purpose='角色回复';
    else if(row.model==='Demo Video')row.purpose='从图片生成视频';
    if(row.name.includes('视频模板')){row.purpose='视频换脸';row.model='Demo Face Swap';row.spec='视频换脸默认'}
    row.group=row.name.includes('模板')?'换脸与模板':row.name.startsWith('创作')?'创作工坊':row.group;
    row.purposes=row.name.includes('人设')?['角色人设','文本生成']:row.name.includes('肖像')?['角色肖像','图片生成']:row.name.includes('照片模板')?['图片换脸','编辑参考图片']:row.name.includes('视频模板')?['视频换脸','视频参考生成']:row.name.includes('自定义照片')?['编辑参考图片','图片生成']:[row.purpose];
    row.prompt=row.model==='Demo Text'?'围绕当前业务生成准确、符合角色设定的文本。':'保持主体一致，按当前业务生成内容。';
  });
  bindings.rows.splice(4,0,{id:'bindings-animation',name:'创作 · 动画',group:'创作工坊',purpose:'从图片生成视频',purposes:['从图片生成视频'],model:'Demo Video',spec:'视频 5 秒',prompt:'将参考图片生成自然连贯的动态片段。',negative:'模糊、主体变形',status:'已上线'});
  bindings.fields.find(field=>field.key==='purpose').options=Object.keys(purposes);
  bindings.fields=bindings.fields.filter(field=>field.key!=='publish');

  const pricing=D.pages.pricing.tabs[0];
  pricing.fields.splice(pricing.fields.findIndex(field=>field.key==='daily'),0,toggle('freeOnly','仅限免费额度',false));
  pricing.fields.find(field=>field.key==='memberOnly').label='免费额度仅限会员';
  pricing.rows.forEach((row,i)=>row.specId=['persona','photo','video-5','video-10'][i]);
  for(const spec of specs)if(!pricing.rows.some(row=>row.specId===spec.specId))pricing.rows.push({...spec,id:'price-'+spec.specId,name:spec.name,daily:0,memberOnly:false,freeOnly:['persona','live','translation'].includes(spec.specId),status:'在售'});
  pricing.rows[0].freeOnly=true;
  pricing.rows.find(row=>row.specId==='video-10').status='在售';

  const discovery=D.pages.discovery;
  discovery.tabs.forEach(tab=>{tab.cards=tab.id==='categories';if(tab.id!=='categories')tab.reorder=true});
  const banners=discovery.tabs.find(t=>t.id==='banners');
  banners.columns=[['cover','轮播图'],['name','标题'],['target','跳转目标'],['targetId','目标编号'],['device','展示端'],['sort','排序'],['updated','更新时间'],['status','状态']].map(([key,label])=>({key,label}));
  banners.fields.splice(4,0,sel('device','展示端',['全部设备','手机','桌面']));
  banners.fields.find(field=>field.key==='target').options=['直播大厅','创作首页','剧集首页','聊天列表','剧集详情','角色主页','商店'];
  banners.rows.forEach(row=>Object.assign(row,{device:'全部设备',updated:'2026-12-01 10:30'}));
  banners.sections=[section('无轮播时的兜底主推',[toggle('fallbackEnabled','启用兜底主推'),sel('fallbackRole','兜底主推角色',['Celia','Leo','Yuna']),num('fallbackSort','兜底展示顺序',10)])];
  const home=discovery.tabs.find(t=>t.id==='home');
  home.columns=[{key:'name',label:'推荐角色'},{key:'landing',label:'点击落点'},{key:'sort',label:'排序'},{key:'updated',label:'更新时间'},{key:'status',label:'状态'}];
  home.fields.push(sel('landing','点击落点',['沿用角色默认','角色主页','聊天页面','直播间']));home.rows.forEach(row=>{row.landing='沿用角色默认';row.updated='2026-12-01 10:30'});
  const translation=D.pages.translation.tabs[0];
  const translationModel=translation.sections[0].fields.find(field=>field.key==='model');translationModel.readonly=true;translationModel.label='翻译模型（统一绑定，只读）';translationModel.help='通过功能模型设置中的“内容 · 文案翻译”调整。';
  translation.filters.push(sel('language','目标语言',['全部语言','English','हिन्दी','Español','Português','日本語','한국어']),sel('translationStatus','翻译状态',['全部状态','已完成','待翻译','人工锁定']));
  translation.rows.forEach((row,i)=>{row.translationStatus=row.locked?'人工锁定':i===1?'待翻译':'已完成';row.translations={};const count=Number(row.progress.split('/')[0]);for(const language of translation.fields.find(f=>f.key==='language').options.slice(0,count))row.translations[language]={translated:language==='English'?row.translated:'译文占位 · '+language,description:row.description,locked:row.locked}});
  D.pages.acquisition.tabs[0].columns[0].label='分组';
  D.pages.acquisition.tabs[0].rows.forEach((row,i)=>Object.assign(row,{date:'2026-12-01',channel:i?'Instagram':'Facebook',device:i?'安卓':'iPhone / iPad'}));
  D.pages.acquisition.integration={title:'AdsTrace 网页归因与落地页',url:'https://adstrace.app/r/…',landing:'https://kilk.app/go',status:'待核验',metrics:'外部安装量、CPI、ROAS 需报表读取权限'};

  function panelSection(title,fields,panel){return {...section(title,fields),panel}}
  const toolPage=D.pages['tool-settings'];toolPage.kind='tool-settings';
  toolPage.tabs.forEach(tab=>{
    if(tab.id==='home')return;
    const existing=tab.sections,find=key=>existing.flatMap(s=>s.fields).find(field=>field.key===key);
    const name={wizard:'角色创建向导',eraser:'AI 擦除',photo:'自定义照片',video:'自定义视频',mix:'场景混剪'}[tab.id];
    const base=[f('name','工具名称','text',name,{required:true}),area('description','工具说明',tab.id==='mix'?'将选中的场景片段换角后按顺序合成。':''),toggle('enabled','启用工具'),sel('example','示例素材',['assets/city.svg','assets/coast.svg'])];
    const sections=[panelSection('基本信息',base,'basic')];
    if(tab.id==='mix'){
      sections.push(panelSection('阶段 1：逐段换角',[sel('singleSpec','单人换角规格（HE）',specs.filter(s=>['Demo Face Swap','Demo Video'].includes(s.model)).map(s=>s.name),'视频换脸默认'),sel('coupleSpec','双人换角规格（HE + SHE）',specs.filter(s=>['Demo Face Swap','Demo Video'].includes(s.model)).map(s=>s.name),'视频换脸默认'),toggle('reuseCache','同场景复用缓存')],'generation'));
      sections.push(panelSection('阶段 2：顺序合成',[num('segmentSeconds','每段取用时长（秒）',5,{readonly:true}),num('minSegments','最少片段数',2,{readonly:true}),num('maxSegments','最多片段数',5,{readonly:true}),num('sameSceneLimit','同场景最多重复次数',2,{readonly:true}),f('ratios','支持输出画幅','text','9:16,1:1,16:9'),num('basePrice','基础售价（金币）',25)],'generation'));
      sections.push(panelSection('按片段数定价',[2,3,4,5].map(n=>num('price'+n,n+' 段（'+n*5+' 秒）金币售价',n*25,{nullable:true,help:'留空时沿用原后台最近阶梯比例折算规则；全部留空时使用基础售价。'})),'generation'));
      sections.push(panelSection('混剪片段素材',[area('templates','允许使用的模板','城市漫步\n海边日落'),toggle('memberOnly','仅限会员使用',false)],'materials'));
    }else if(tab.id==='wizard'){
      sections.push(panelSection('姓名与年龄限制',existing[0].fields,'basic'));
      sections.push(panelSection('肖像与人设生成',[sel('portraitModel','肖像模型',['Demo Image','Demo Image Edit'],'Demo Image'),sel('portraitSpec','肖像规格',['肖像默认','照片默认'],'肖像默认'),sel('personaModel','人设模型',['Demo Text','Demo Text Lite'],'Demo Text'),sel('personaSpec','人设规格',['人设默认'],'人设默认'),num('price','肖像发布标价（金币）',200),toggle('memberOnly','仅限会员使用',false),toggle('firstFree','首个角色免费')],'generation'));
      existing.slice(2).forEach(s=>sections.push({...s,panel:'materials'}));
    }else{
      const photo=tab.id==='photo',eraser=tab.id==='eraser';
      sections.push(panelSection('生成模型与规格',[sel('method','生成方式',eraser?['编辑参考图片']:photo?['编辑参考图片','图片生成']:['从图片生成视频','视频参考生成']),sel('model','本工具模型',eraser?['Demo Image Edit']:photo?['Demo Image Edit','Demo Image']:['Demo Video']),sel('spec','本工具规格',eraser?['擦除竖屏']:photo?['照片默认','肖像默认']:['视频 5 秒','视频 10 秒','视频 15 秒']),f('ratios','可选输出画幅','text','9:16,1:1,16:9'),toggle('memberOnly','仅限会员使用',false)],'generation'));
      if(eraser)sections[0].fields.push(area('prompt','工具级默认擦除提示词（选填）','',{help:'留空沿用功能模型设置的业务提示词；此处保留原后台允许的工具级设置。'}));
      else if(photo)sections.push(panelSection('发布标价',[num('price','发布标价（金币）',50)],'generation'));
      else sections.push(panelSection('时长档位与发布标价',[5,10,15].flatMap((n,i)=>[toggle('duration'+n,'启用 '+n+' 秒档位'),sel('spec'+n,n+' 秒关联规格',['视频 '+n+' 秒']),num('price'+n,n+' 秒发布标价（金币）',(i+1)*100)]),'generation'));
      if(!eraser)existing.filter(s=>s.title.includes('选项与素材')).forEach(s=>sections.push({...s,panel:'materials'}));
    }
    tab.sections=sections;
  });

  const templates=D.pages.templates;
  templates.tabs.forEach((tab,i)=>{
    tab.fields=tab.fields.filter(field=>!['price5','price10','price15'].includes(field.key));
    tab.fields.find(field=>field.key==='model').options=['Demo Face Swap','Demo Image Edit','Demo Video'];
    tab.fields.find(field=>field.key==='model').value='Demo Face Swap';
    tab.fields.find(field=>field.key==='method').value='模板换脸';
    tab.fields.find(field=>field.key==='spec').options=specs.map(s=>s.name);tab.fields.find(field=>field.key==='spec').value='视频换脸默认';
    const p=tab.fields.findIndex(field=>field.key==='price');tab.fields.splice(p,0,toggle('overridePrice','覆盖此模板售价',false));
    for(const n of [5,10,15])tab.fields.push(toggle('duration'+n,'启用 '+n+' 秒档位'),sel('spec'+n,n+' 秒专用规格',['视频 '+n+' 秒']),num('price'+n,n+' 秒档位售价（金币）',n/5*100),sel('method'+n,n+' 秒生成方式',['视频参考生成']),sel('source'+n,n+' 秒对应原视频',['城市原片（示例）','海边素材（示例）']));
    tab.fields.forEach(field=>field.group=['cover','preview','source'].includes(field.key)?'素材与预览':['name','description','type','usage','category','sort','usageCount','character','showHot','showNew','hidden','status'].includes(field.key)?'基础资料':'生成与价格');
    tab.editorGroups=null;tab.dynamicGroups=true;
    tab.filters=[sel('type','媒体类型',['全部类型','视频','图片']),sel('faceMode','人脸模式',['全部模式','单人','双人']),sel('status','生效状态',['全部状态','已启用','已停用'])];
    tab.rows.forEach((row,j)=>{row.overridePrice=false;if(row.type==='图片'){row.model='Demo Image Edit';row.method='图片编辑';row.spec='照片换脸默认'}else if(i===1){row.model='Demo Video';row.method='视频参考生成';row.spec='视频 5 秒';row.faceMode='双人'}else{row.model='Demo Face Swap';row.method='模板换脸';row.spec='视频换脸默认';row.price=25}for(const n of [5,10,15]){row['duration'+n]=true;row['spec'+n]='视频 '+n+' 秒';row['method'+n]='视频参考生成';row['source'+n]='城市原片（示例）';row['price'+n]=n/5*100}if(i===2){row.type='视频';row.method='模板换脸';row.model='Demo Face Swap';row.spec='视频换脸默认'}});
  });
  function models(db){return clone(db.rows['providers:models:0']||provider.rows).map(row=>({...row,media:row.media||(row.capability==='文本'?'文本':row.capability==='视频生成'||row.name==='Demo Face Swap'?'视频':['图片生成','图片编辑'].includes(row.capability)?'图片':undefined)}))}
  function allSpecs(db){const rows=db.rows['providers:specs:0']||definitions.rows;return clone(rows).map(row=>({...row,specId:row.specId||specs.find(s=>s.name===row.name&&s.model===row.model)?.specId||row.id}))}
  function model(name,db){return models(db).find(item=>item.name===name)}
  function selectedSpec(name,modelName,db){return allSpecs(db).find(item=>item.name===name&&(!modelName||item.model===modelName))}
  function priceFor(name,modelName,db){const spec=selectedSpec(name,modelName,db),rows=db.rows['pricing:specs:0']||pricing.rows;return rows.find(row=>spec?.specId&&row.specId===spec.specId)||specs.find(row=>row.name===name&&row.model===modelName)}
  function promptMode(name,db){const capability=model(name,db)?.capability;return capability==='文本'?'system':capability==='视频生成'?'both':capability==='换脸'?'none':'positive'}
  function compatibleModels(purpose,db){return models(db).filter(item=>item.status!=='已停用'&&(purposes[purpose]||[]).includes(item.capability)).map(item=>item.name)}
  function bindingError(row,db){if(row.purposes&&!row.purposes.includes(row.purpose))return '当前业务不支持此调用用途，请重新选择。';const selected=model(row.model,db);if(!selected)return '当前模型不在模型目录中，请重新选择。';if(selected.status==='已停用')return '当前模型已停用，请选择可用模型。';if(!(purposes[row.purpose]||[]).includes(selected.capability))return '调用用途与模型能力不匹配，请重新选择。';const spec=selectedSpec(row.spec,row.model,db);if(!spec||spec.status==='已停用')return '当前规格与模型不匹配或已停用，请重新选择。';return ''}
  function optionsWithCurrent(values,current){return [...new Set([...(values||[]),current].filter(v=>v!==undefined&&v!==null&&v!==''))]}
  function fieldsFor(view,row,id,db){
    let fields=clone(view.fields||[]);
    if(id==='providers'&&view.id==='specs'||id==='pricing')fields.forEach(field=>{if(field.key==='model')field.options=optionsWithCurrent(models(db).map(model=>model.name),row.model)});
    if(id==='providers'&&view.id==='models')fields.forEach(field=>{if(field.key==='provider')field.options=optionsWithCurrent((db.rows['providers:providers:0']||D.pages.providers.tabs[0].rows).map(provider=>provider.name),row.provider)});
    if(id==='functions'){
      fields=fields.filter(field=>!['prompt','negative'].includes(field.key)||field.key==='prompt'&&promptMode(row.model,db)!=='none'||field.key==='negative'&&promptMode(row.model,db)==='both');
      fields.forEach(field=>{if(field.key==='purpose')field.options=optionsWithCurrent(row.purposes||Object.keys(purposes),row.purpose);if(field.key==='model')field.options=optionsWithCurrent(compatibleModels(row.purpose,db),row.model);if(field.key==='spec')field.options=optionsWithCurrent(allSpecs(db).filter(s=>s.model===row.model&&s.status!=='已停用').map(s=>s.name),row.spec);if(field.key==='prompt')field.label=promptMode(row.model,db)==='system'?'业务 System 提示词':'业务正向提示词'});
    }
    if(id==='templates'){
      const video=row.type==='视频',duration=video&&row.faceMode==='双人'&&row.usage!=='混剪';
      fields=fields.filter(field=>{const n=field.key.match(/^(?:duration|price|spec|method|source)(5|10|15)$/)?.[1];if(n)return duration&&(field.key.startsWith('duration')||row['duration'+n]!==false);return field.key!=='motion'||video&&row.method==='视频参考生成'});
      fields.forEach(field=>{if(['cover','preview','source'].includes(field.key)||/^source(5|10|15)$/.test(field.key)){field.options=[['','未选择'],...(field.options||[])];}if(field.key==='model')field.options=optionsWithCurrent(models(db).filter(m=>(video?['视频生成','换脸']:['图片编辑']).includes(m.capability)&&m.status!=='已停用').map(m=>m.name),row.model);if(field.key==='spec')field.options=optionsWithCurrent(allSpecs(db).filter(s=>s.model===row.model&&s.status!=='已停用').map(s=>s.name),row.spec);if(field.key==='method')field.options=optionsWithCurrent(video?['模板换脸','视频参考生成']:['图片编辑'],row.method)});
    }
    if(id==='discovery'&&view.id==='banners'&&!['剧集详情','角色主页'].includes(row.target))fields=fields.filter(field=>field.key!=='targetId');
    return fields;
  }
  function templatePrice(row,db){return row.overridePrice?row.price:priceFor(row.spec,row.model,db)?.price??'未配置'}
  function optionGroups(view){return (view.sections||[]).filter(s=>s.panel==='materials').map(s=>s.title.replace(/选项与素材$|选项$/,''))}
  function optionDefaults(view){
    const groups=optionGroups(view);if(!groups.length||view.id==='mix')return [];
    return view.sections.filter(s=>s.panel==='materials').flatMap((s,i)=>{const names=s.fields.find(f=>f.key.startsWith('options'))?.value||'';return names.split('\n').filter(Boolean).map((name,j)=>({id:view.id+'-option-'+i+'-'+j,name,group:groups[i],media:s.fields.find(f=>/^(image|media)/.test(f.key))?.value||'assets/city.svg',enabled:true}))});
  }
  function optionFields(view,values=[]){return [f('name','选项名称','text','',{required:true}),sel('group','所属分组',[...new Set([...optionGroups(view),...values.map(v=>v.group)])]),sel('media','示意素材',['assets/city.svg','assets/coast.svg','assets/celia.svg']),toggle('enabled','启用选项')]}
  function rowError(row,id,db){
    if(id==='functions')return bindingError(row,db);
    if(id==='pricing'&&row.status==='在售'&&(row.price===null||row.price===''||!Number.isFinite(Number(row.price))))return '在售规格须填写有效的金币售价。';
    if(id==='templates'){
      if(row.overridePrice&&(row.price===null||row.price===''||!Number.isFinite(Number(row.price))))return '请填写有效的模板覆盖售价。';
      const media=model(row.model,db)?.media;if(media&&media!==row.type)return '当前模型适用于'+media+'，请重新选择与模板媒体类型兼容的模型。';
      if(row.usage==='混剪'&&row.type!=='视频')return '混剪素材须为视频片段。';
      const error=bindingError({...row,purpose:row.type==='图片'?'图片换脸':row.method==='模板换脸'?'视频换脸':'视频参考生成'},db);if(error)return error;
      if(row.type==='视频'&&row.faceMode==='双人'&&row.usage!=='混剪')for(const n of [5,10,15])if(row['duration'+n]!==false){const spec=selectedSpec(row['spec'+n],row.model,db);if(!spec||Number(spec.duration)!==n)return n+' 秒档位与所选规格不匹配。';const pricing=priceFor(row['spec'+n],row.model,db),price=pricing?.price;if(row.status==='已启用'&&pricing?.status!=='在售')return n+' 秒规格当前不可售，请调整该档位或停用模板。';if(price===undefined||Number(row['price'+n])!==Number(price))return n+' 秒档位售价须与所选规格售价 '+(price??'未配置')+' 金币一致。'}
    }
    return '';
  }
  function toolError(config,tool,db){
    if(tool==='home')return '';
    if(tool==='mix'){if(config.segmentSeconds!==5||config.minSegments!==2||config.maxSegments!==5)return '混剪沿用每段 5 秒、每次 2 至 5 段的原有规则。';for(const key of ['singleSpec','coupleSpec'])if(!allSpecs(db).some(s=>s.name===config[key]&&['Demo Video','Demo Face Swap'].includes(s.model)&&s.status!=='已停用'))return '请选择可用的逐段换角规格。';return ''}
    if(tool==='wizard'){for(const prefix of ['persona','portrait']){const error=bindingError({purpose:prefix==='persona'?'文本生成':model(config.portraitModel,db)?.capability==='图片编辑'?'编辑参考图片':'图片生成',model:config[prefix+'Model'],spec:config[prefix+'Spec']},db);if(error)return error}return ''}
    const error=bindingError({purpose:config.method,model:config.model,spec:config.spec},db);if(error)return error;
    if(tool==='video')for(const n of [5,10,15])if(config['duration'+n]!==false){const spec=selectedSpec(config['spec'+n],config.model,db);if(!spec||Number(spec.duration)!==n)return n+' 秒关联规格与当前模型不匹配。'}
    return '';
  }
  function references(row,id,db){
    const result=[],isPrice=id==='pricing',specName=isPrice?(specs.find(s=>s.specId===row.specId)?.name||row.name):id==='providers'&&row.model?row.name:null,modelName=id==='providers'&&!row.model?row.name:row.model;
    const matches=value=>specName?value.spec===specName&&(!modelName||value.model===modelName)||[5,10,15].some(n=>value['spec'+n]===specName):value.model===modelName||value.portraitModel===modelName||value.personaModel===modelName;
    for(const value of db.rows['functions:bindings:0']||bindings.rows)if(matches(value))result.push('业务绑定：'+value.name);
    for(const tab of toolPage.tabs.filter(t=>t.id!=='home')){const value={...Object.fromEntries(tab.sections.flatMap(s=>s.fields.map(f=>[f.key,f.value]))),...db.configs['tool-settings:'+tab.id+':0']};if(matches(value))result.push('工具：'+tab.label)}
    for(const tab of templates.tabs)for(const value of db.rows['templates:'+tab.id+':0']||tab.rows)if(matches(value))result.push('模板：'+value.name);
    return [...new Set(result)];
  }
  function migrate(db,legacy){
    if(db.configurationRevision===2)return db;const next=clone(db);next.configurationRevision=2;
    const oldTools=legacy?.tools||[];
    for(const tab of toolPage.tabs.filter(t=>t.id!=='home')){
      const old=oldTools.find(t=>t.id===tab.id),saved=next.configs['tool-settings:'+tab.id+':0']||{};
      const values={};if(old){Object.assign(values,{name:old.name,description:old.description,enabled:old.enabled,memberOnly:old.members,ratios:old.ratio});if(tab.id!=='mix'){if(old.prices?.length===1)values.price=old.prices[0];else for(const [i,n] of [5,10,15].entries())values['price'+n]=old.prices[i]}}
      const baselineTool=KaliaData.tools.find(t=>t.id===tab.id);
      if(old&&old.model!==baselineTool?.model){if(tab.id==='wizard'){values.portraitModel=old.model;values.portraitSpec=old.spec}else if(tab.id!=='mix'){values.model=old.model;values.spec=old.spec}}
      Object.assign(values,saved);if(values.members!==undefined&&saved.memberOnly===undefined)values.memberOnly=values.members;
      if(typeof values.model==='string'&&values.model.includes(' · ')){const [name,spec]=values.model.split(' · ');values.model=name;if(!values.spec)values.spec=spec==='默认'?'照片默认':spec==='5 秒'?'视频 5 秒':spec==='10 秒'?'视频 10 秒':spec}
      if(tab.id==='mix'){if(saved.spec&&!values.singleSpec)values.singleSpec=saved.spec;if(saved.spec&&!values.coupleSpec)values.coupleSpec=saved.spec}
      if(tab.id==='wizard')for(const prefix of ['portrait','persona'])if(typeof saved[prefix]==='string'){const [name,spec]=saved[prefix].split(' · ');if(saved[prefix+'Model']===undefined)values[prefix+'Model']=name;if(saved[prefix+'Spec']===undefined)values[prefix+'Spec']=spec==='编辑默认'?'照片默认':spec}
      if(['photo','video','wizard'].includes(tab.id)&&!Array.isArray(values.options)){
        const baseline=KaliaData.tools.find(t=>t.id===tab.id)?.options;
        const importLegacy=old?.options?.length&&!(tab.id==='wizard'&&JSON.stringify(old.options)===JSON.stringify(baseline));
        values.options=importLegacy?old.options.map(row=>({...row,media:row.media||['assets/city.svg','assets/coast.svg'][row.scene%2]})):optionDefaults(tab);
        for(const [i,group] of optionGroups(tab).entries())if(saved['options'+i]!==undefined){const names=String(saved['options'+i]).split('\n').filter(Boolean),current=values.options.filter(row=>row.group===group);values.options=values.options.filter(row=>row.group!==group).concat(names.map((name,j)=>current.find(row=>row.name===name)||{id:tab.id+'-import-'+i+'-'+j,name,group,media:saved['image'+i]||'assets/city.svg',enabled:true}))}
      }
      next.configs['tool-settings:'+tab.id+':0']=values;
    }
    if(next.rows['functions:bindings:0']){if(!next.rows['functions:bindings:0'].some(r=>r.id==='bindings-animation'))next.rows['functions:bindings:0'].push(clone(bindings.rows.find(r=>r.id==='bindings-animation')));for(const row of next.rows['functions:bindings:0'])if(!row.purposes){const seed=bindings.rows.find(r=>r.id===row.id);if(seed)row.purposes=clone(seed.purposes)}}
    const savedModels=next.rows['providers:models:0'];if(savedModels)for(const row of provider.rows.filter(r=>r.id.startsWith('model-shared-')))if(!savedModels.some(r=>r.name===row.name))savedModels.push(clone(row));
    const savedSpecs=next.rows['providers:specs:0'];if(savedSpecs)for(const row of definitions.rows.filter(r=>r.id.startsWith('definition-')))if(!savedSpecs.some(r=>r.name===row.name&&r.model===row.model))savedSpecs.push(clone(row));
    const savedPrices=next.rows['pricing:specs:0'];if(savedPrices){for(const row of savedPrices){const seed=pricing.rows.find(r=>r.id===row.id);if(!row.specId&&seed)row.specId=seed.specId}for(const row of pricing.rows.filter(r=>r.id.startsWith('price-')))if(!savedPrices.some(r=>r.specId===row.specId))savedPrices.push(clone(row))}
    for(const [key,rows] of Object.entries(next.rows))if(key.startsWith('templates:'))for(const row of rows)if(row.overridePrice===undefined)row.overridePrice=true;
    return next;
  }
  return {specs,purposes,models,allSpecs,model,selectedSpec,priceFor,promptMode,compatibleModels,bindingError,fieldsFor,templatePrice,rowError,toolError,migrate,optionsWithCurrent,optionGroups,optionDefaults,optionFields,references};
})();
