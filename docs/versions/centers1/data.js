window.KaliaData = (() => {
  const characters = [
    { id:'celia', name:'Celia', subtitle:'把日常拍成一场旅行', category:'旅行与生活', age:26, sort:10, landing:'角色主页', enabled:true, chat:true, live:false, hidden:false, cover:'assets/celia.svg', bio:'一位热爱城市漫步的摄影师，随身带着相机，记录街角、光线和路上遇见的人。', opening:'今天的光线很好。想和我一起去城市里走走吗？', personality:'温和、好奇、善于倾听。用简洁自然的语言交流，分享摄影与旅行的见闻。', voice:'自然亲切，偶尔带一点幽默', roomTitle:'Celia 的城市漫步', heat:120, series:'城市里的光', updated:'2026-12-01 09:20' },
    { id:'leo', name:'Leo', subtitle:'山野与咖啡的收藏家', category:'户外与运动', age:28, sort:20, landing:'角色主页', enabled:true, chat:true, live:true, hidden:false, cover:'assets/celia.svg', bio:'喜欢山地徒步与手冲咖啡，分享轻松的户外日常。',opening:'最近想去哪里走走？',personality:'开朗、耐心、热爱自然。',voice:'轻松直接',roomTitle:'周末去山里',heat:80,series:'周末计划',updated:'2026-11-30 18:45' },
    { id:'yuna', name:'Yuna', subtitle:'关于色彩的好奇心', category:'艺术与创作', age:25, sort:30, landing:'聊天页面', enabled:true, chat:true, live:false, hidden:false, cover:'assets/celia.svg', bio:'插画与音乐爱好者，喜欢收集生活中有趣的颜色。',opening:'你今天的心情是什么颜色？',personality:'细腻、富有想象力。',voice:'明快、柔和',roomTitle:'今天画点什么',heat:60,series:'灵感笔记',updated:'2026-11-30 15:10' },
    { id:'noah', name:'Noah', subtitle:'慢一点，也很好', category:'旅行与生活', age:27, sort:40, landing:'角色主页', enabled:false, chat:false, live:false, hidden:true, cover:'assets/celia.svg', bio:'喜欢慢节奏生活与独立书店。',opening:'最近读到什么好故事了吗？',personality:'沉静、有耐心。',voice:'平和自然',roomTitle:'晚间读书会',heat:0,series:'城市里的光',updated:'2026-11-29 11:30' }
  ];
  const orders=[
    {id:'DEMO-1024',user:'Maya',uid:'DEMO-U024',product:'会员套餐 · 90 天',type:'会员订阅',total:1200,received:1200,coins:3600,channel:'UPI · 示例通道',status:'completed',created:'2026-12-01 10:24:18',paid:'2026-12-01 10:24:36',fulfilled:'2026-12-01 10:24:37',gateway:'DEMO-PAY-8024'},
    {id:'DEMO-1023',user:'Evan',uid:'DEMO-U023',product:'600 金币',type:'金币充值',total:500,received:0,coins:600,channel:'UPI · 示例通道',status:'pending',created:'2026-12-01 10:18:42',paid:'—',fulfilled:'—',gateway:'DEMO-PAY-8023'},
    {id:'DEMO-1022',user:'Aria',uid:'DEMO-U022',product:'会员套餐 · 30 天',type:'会员订阅',total:499,received:499,coins:1000,channel:'银行卡 · 示例通道',status:'processing',created:'2026-12-01 09:56:10',paid:'2026-12-01 09:56:28',fulfilled:'处理中',gateway:'DEMO-PAY-8022'},
    {id:'DEMO-1021',user:'Liam',uid:'DEMO-U021',product:'200 金币',type:'金币充值',total:200,received:0,coins:200,channel:'UPI · 示例通道',status:'closed',created:'2026-11-30 21:15:12',paid:'—',fulfilled:'—',gateway:'DEMO-PAY-8021'},
    {id:'DEMO-1020',user:'Mila',uid:'DEMO-U020',product:'城市里的光 · 剧集通行证',type:'剧集通行证',total:299,received:299,coins:0,channel:'银行卡 · 示例通道',status:'completed',created:'2026-11-30 20:09:38',paid:'2026-11-30 20:10:02',fulfilled:'2026-11-30 20:10:03',gateway:'DEMO-PAY-8020'}
  ];
  const options=[{id:'o1',name:'城市漫步',group:'动作',scene:1,enabled:true},{id:'o2',name:'回头微笑',group:'动作',scene:2,enabled:true},{id:'o3',name:'海边日落',group:'场景',scene:3,enabled:true},{id:'o4',name:'城市夜景',group:'场景',scene:4,enabled:true},{id:'o5',name:'旅行休闲',group:'服饰',scene:1,enabled:true},{id:'o6',name:'轻量运动',group:'服饰',scene:2,enabled:false}];
  const tools=[
    {id:'video',name:'自定义视频',short:'自定义视频',description:'维护生成规格、时长档位与用户可选素材。',model:'Motion Studio V1',spec:'标准 · 5 / 10 / 15 秒',basePrice:100,prices:[100,200,300],ratio:'9:16',members:false,enabled:true,options},
    {id:'photo',name:'自定义照片',short:'自定义照片',description:'维护照片生成规格与场景、动作、服饰选项。',model:'Image Studio V1',spec:'标准 · 照片',basePrice:50,prices:[50],ratio:'3:4',members:false,enabled:true,options},
    {id:'templates',name:'换脸与情侣模板',short:'换脸与模板',description:'维护模板展示、关联素材与生成档位。',model:'Motion Studio V1',spec:'标准 · 模板',basePrice:25,prices:[25,50,75],ratio:'9:16',members:false,enabled:true,options},
    {id:'wizard',name:'角色创建向导',short:'角色创建向导',description:'维护创建步骤、肖像生成与素材选项。',model:'Image Studio V1',spec:'标准 · 角色肖像',basePrice:200,prices:[200],ratio:'3:4',members:false,enabled:true,options},
    {id:'eraser',name:'AI 擦除',short:'AI 擦除',description:'维护工具说明、默认生成规格与画幅。',model:'Image Edit V1',spec:'标准 · 图像编辑',basePrice:50,prices:[50],ratio:'9:16',members:false,enabled:true,options:[]},
    {id:'mix',name:'场景混剪',short:'场景混剪',description:'维护片段生成规格、输出画幅与混剪素材。',model:'Motion Studio V1',spec:'标准 · 混剪片段',basePrice:25,prices:[25,50,75],ratio:'9:16',members:true,enabled:true,options}
  ];
  return {characters,orders,tools};
})();
