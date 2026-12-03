# Kalia 运营后台 · 交互原型

当前版本 **utilities1**：补齐退出登录/演示重新进入、刷新当前页、工作区全屏、打开前台和主题设置。工具入口位于顶栏，退出位于账号菜单；刷新与退出保护未保存修改。主题设置支持本地预览、取消回滚与保存，左侧菜单保持现有样式。退出为演示会话，不接入真实认证。实施及验证见 [UTILITIES-HANDOFF.json](UTILITIES-HANDOFF.json)。

[打开最新版原型](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=utilities1#/workspace?module=overview)。

上一轮 **clarity1**：按清晰后台参考调整内容区，保留现有左侧边栏。列表的创建动作回到页头，筛选与数据保持一个工作区域；角色、模板、商品、规格、剧集与工具详情划分主要编辑区和辅助设置区，窄屏顺序排列；规格档位表优先使用整行宽度。短配置采用 560px 右抽屉，连接设置直接可见，减少内部重复套框。经营指标按获客、付款、活跃创作分组。原字段、上传、权限、确认与独立保存范围不变，编辑/移除继续直接显示。实施与验证见 [CONTENT-LAYOUT-HANDOFF.json](CONTENT-LAYOUT-HANDOFF.json)。

[查看新版模板详情](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=clarity1#/workspace?module=templates&tab=face&detail=face-1) · [角色详情](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=clarity1#/characters?edit=celia&tab=base) · [剧集详情](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=clarity1#/series?edit=city&tab=base)。

上一轮 **direct1**：取消全站“更多”操作菜单，把原菜单中的按钮直接显示在所属卡片、列表行、素材、角色详情及批量工具栏中，包括移除、删除、访问凭据和账号重置。操作多时在原区域换行，保留原确认、权限、条件与保存流程；不改变媒体卡片尺寸。此规则取代旧版本把次要或危险操作收进“更多”的做法。详见 [DIRECT-OPERATIONS.json](DIRECT-OPERATIONS.json)。

[查看当前 direct1 原型](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=direct1#/workspace?module=discovery)。

上一轮 **align1**：全站视觉对齐。统一常规36px、紧凑32px和固定卡片28px动作规格；标题基线、图标文字、筛选控件、分页与工具栏对齐；页面24px、内容面板20px内边距，长详情正文/标签/保存栏共享边界；卡片边框、圆角、间距和交互状态归同一规范。移除旧页头链接样式覆盖，保留既有菜单、字段、保存流程及媒体卡片尺寸。见 [VISUAL-ALIGNMENT.json](VISUAL-ALIGNMENT.json)。

[查看当前 align1 原型](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=align1#/workspace?module=discovery)。

上一轮 **actions1**：常用操作在所属对象旁直接展示。频道上移置于图片右上角，模板卡片直接查看素材，服务商连接检测直接显示，素材改名及视频封面截帧就近可用。移除、凭据维护及账号安全重置仍放更多；原确认、权限与保存范围保持。窄屏频道卡片为操作区预留空间。见 [ACTION-VISIBILITY.json](ACTION-VISIBILITY.json)。

[查看当前 actions1 原型](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=actions1#/workspace?module=discovery)。

上一轮 **style2**：修复全站抽屉标题栏中附加动作挤开关闭按钮、固定尺寸卡片操作被裁切、角色详情贴边和邮件预览错行。统一标题与工具栏，调整模板档位优先级、轮播与兜底的主次、媒体预览、日志列宽及指标视觉层级。保留两级导航、原卡片尺寸、字段条件、上传及独立保存。具体规则见 [STYLE-LAYOUT-HANDOFF.json](STYLE-LAYOUT-HANDOFF.json)。

[查看当前 style2 原型](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=style2#/workspace?module=discovery)。

上一轮 **content1**：落实全站内容审查的 13 项精简与组合。权限合并“可访问/查看”，双人模板档位售价跟随规格只读，时长配置改为档位表；去除报表重复导出、素材双重选择及目录重复标签；统一角色备注记录入口，组合轮播兜底、邮件模板预览测试和三组商品字段。活跃报表可切换指标主题，导出与当前视图一致。业务字段、条件分支和独立保存边界保留，完整实施对应见 [CONTENT-SIMPLIFICATION.json](CONTENT-SIMPLIFICATION.json)。

[查看当前 content1 原型](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=content1#/workspace?module=overview)。

上一轮 **navpages1**：经营分析及运行日志各 5 个独立页面直接列在左侧二级菜单，移除原“分析中心”“流程日志”的重复顶部导航；页面标题、面包屑及菜单高亮对应实际页面。点击业务分区进入首个有权访问的页面；收起状态点击主图标也切页，同时可通过浮出菜单选择同组页面。保留未保存修改的离开确认、浏览器历史和原深链接。

[查看当前 navpages1 原型](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=navpages1#/workspace?module=activity)。

上一轮 **layout1**：统一列表、长详情、右抽屉、配置页、报表及专用工作区的布局。业务配置使用分组摘要表与逐项编辑；素材保留上传、素材库、预览，次要动作收进更多。修正账号及花费抽屉位置、模型参数宽度、指标文字和金额格式。保留两级侧栏、8 个主图标、原媒体卡片尺寸比例及独立保存边界。开发规则及本轮 17 项调整见 [LAYOUT-HANDOFF.json](LAYOUT-HANDOFF.json)。

[查看当前 layout1 原型](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=layout1#/workspace?module=overview)。修改样式源文件后运行 `npm run build:css` 生成运行时样式，再运行 `npm run check`。

上一轮 drawers1：各类业务表单和记录浮层统一为右侧全高抽屉，覆盖服务商、模型、支付通道、标签、角色子配置、素材选择、批量操作、频道管理、任务复核及测算设置。固定标题/底部操作，正文独立滚动；窄屏全宽。独立详情页继续保留，确认和图片预览维持原用途。范围见 [RIGHT-DRAWERS-HANDOFF.md](RIGHT-DRAWERS-HANDOFF.md)。

上一轮 detailpages1：角色、模板、商品、模型规格改为页内独立详情，剧集解除旧版弹窗覆盖；左侧保持 8 个主图标、最多两级。模板生成配置直接展开，售价来源显式选择，素材直接上传与预览。保留原字段、条件分支、草稿和独立保存范围。详情标签支持分享链接。变更及验证边界见 [DETAIL-PAGES-HANDOFF.md](DETAIL-PAGES-HANDOFF.md)。

上一轮 images3：补齐角色、相册、聊天背景、剧集/单集、AI 重拍肖像、轮播、模板、工具/向导素材、礼物图标、素材库和邮件 Logo 的图片上传入口。支持选择、更换、真实预览、移除、保存后重新打开及素材库复用；合并重复按钮，继续使用原有草稿与保存范围。覆盖位置和验证边界见 [IMAGE-UPLOAD-COVERAGE.json](IMAGE-UPLOAD-COVERAGE.json)。

上一轮 parity1：对照原后台补齐本次确认的 9 类重要差异，继续保留 21 个工作区、33 个主功能入口与独立保存范围。本次补齐不代表已验证生产后台的全部业务规则。

- AI 任务记录新增联调账号管理、有效期和异常任务复核。
- AI 业务设置区分配置草稿与已上线路线；模型改名维护两份引用。
- 多语言覆盖 16 类业务，按版本、字段、语言校对与锁定，补失败原因、单项和本页批量重试；恢复原六语种并保留历史额外语种。
- 模板补批量改分类、用途与删除，以及分类、前台口径和排序筛选。
- 对账补渠道、计入经营统计开关、最近 30 天；查询和导出同口径。
- 角色聊天补回复服务、模型规格就绪诊断。

字段结构、条件分支、保存范围与验证边界见 [本轮补齐清单](SOURCE-PARITY-COVERAGE.json)。

上一轮 details2 的处理结果见 [DETAILS-HANDOFF.md](DETAILS-HANDOFF.md)、[逐页结果](DETAIL-PAGE-OPTIMIZATION.json) 与 [字段位置映射](DETAIL-FIELD-MAPPING.json)。已有合理结构保留并验收；确认遗漏的测算入口、旧定价错链和其他对象的校对入口已修正。

上一轮工作区归并、保存边界与验证结果见 [CENTERS-HANDOFF.md](CENTERS-HANDOFF.md)，逐入口对应见 [CENTER-MAPPING.json](CENTER-MAPPING.json)。ops1、centers1 均已保存为独立可访问版本，使用隔离的浏览器存储。

原型使用虚构演示数据，支持浏览器本地保存。页面不连接生产后台；分享链接不包含本地修改或上传图片。

各入口已补充具体字段、示例记录、分组配置和适用的详情操作。当前版本按原后台截图对齐卡片与表单尺寸，清理占空间的说明文案，并使用空白媒体占位。开发尺寸与详细结构见 [REFERENCE-LAYOUT.md](REFERENCE-LAYOUT.md)，完整页面范围见 [PROTOTYPE-COVERAGE.md](PROTOTYPE-COVERAGE.md)。

本轮配置修复的字段归属、保存范围、显示条件与原后台采集记录索引见 [CONFIGURATION-MAPPING.json](CONFIGURATION-MAPPING.json)。模型、规格和价格的公共关系由 `docs/configuration.js` 维护。

本轮（details1）补齐角色直播九组子配置、相册增删改与批选、角色展示/解锁/背景字段、模板批量操作和素材维护、用户权益/账本与管理员批量操作。范围与仍待核对项见 [DETAIL-COMPLETION-COVERAGE.json](DETAIL-COMPLETION-COVERAGE.json)；不宣称原后台全部功能已完成验收。

本轮（workflow1）按十步方案整理配置来源、字段类型、保存范围与对象关联：模板素材合并、工具导航压缩、角色规则显式继承、模型目录改名同步引用、操作权限预览、支付依赖及语言邮件预览。交接清单见 [CONFIGURATION-WORKFLOW-HANDOFF.json](CONFIGURATION-WORKFLOW-HANDOFF.json)。

## 在线查看

- [本轮前 parity1](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/versions/parity1/index.html)

- [当前导航版 navpages1](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=navpages1)
- [本轮前 details2](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/versions/details2/index.html)


- [上一轮 details2 逐页处理清单](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/versions/details2/detail-review.html)

- [本轮前 centers1](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/versions/centers1/index.html)

- [整合前 ops1](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/versions/ops1/index.html#/workspace?module=overview)


- [经营概览](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=drawers1#/workspace?module=overview)
- [发现页详细配置](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=drawers1#/workspace?module=discovery)
- [模板目录](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=drawers1#/tools?tool=templates)
- [用户与客服](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=drawers1#/workspace?module=support)

- [剧集列表与分集管理](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=drawers1#/series)

- [完整功能分组与导航](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/?v=drawers1#/workspace?module=map)
- [角色编辑](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/#/characters?edit=celia&tab=base)
- [交易详情](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/#/orders?order=DEMO-1024)
- [创作工具配置](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/#/tools?tool=video&tab=generation)

## 本地体验

直接打开 `docs/index.html`，或使用 Node.js 运行：

```sh
npm run dev
```

默认地址为 `http://127.0.0.1:4186`。

## 主要入口

- `#/workspace?module=overview`：经营指标看板。`#/workspace?module=map`：完整功能地图。经营概览独立置顶，其余 28 个页面入口分为七组；原 33 个功能的权限编号与深链接继续保留。
- 左侧菜单最多两级：一级业务分区点击后进入该分区首个有权访问的页面，二级菜单直接切页。经营分析和运行日志各自直接展示 5 个二级页面，不再放置中间的“分析中心”或“流程日志”入口。
- 桌面侧栏右上角的小图标用于收起 / 展开。收起为 64 px 图标栏，只保留经营概览和七个业务分区共 8 个图标；悬停或点击分区显示浮动页面菜单，方向键和 Enter 也可操作。切换页面不自动展开，刷新保留偏好，Ctrl/Cmd K 可临时搜索。手机继续使用完整抽屉菜单。
- 经营概览默认隐藏二级菜单，只保留业务分区栏，为主区域释放空间；选择分区时显示对应菜单。Ctrl/Cmd K 可临时打开全站搜索，Esc 退出搜索后恢复简洁布局。
- 支持按名称/分组/业务关键词搜索、Ctrl/Cmd K 快捷搜索；直接打开页面时自动定位所属分区。手机使用带关闭按钮、Esc 关闭与键盘焦点保护的导航抽屉。
- 所有菜单已补充详细页面。新页面本地配置保存在 `kalia-workspaces-v1`，已有角色/工具/剧集的本地配置保留；本地操作审计可查看配置前后变更。
- `#/characters?edit=celia&tab=base`：角色编辑弹窗、顶部四组配置、按需预览、变更核对与未保存提醒。
- `#/orders?order=DEMO-1024`：交易、外部实收、权益交付、用户上下文与事件时间线。
- `#/tools?tool=video&tab=generation`：五个工具入口，自定义照片/视频两种模式，生成与价格、素材选项、局部保存。
- 工具详细配置统一保存到 `kalia-workspaces-v1` 的 `tool-settings:<工具>:0`。旧入口 `#/workspace?module=tool-settings&tab=photo` 等自动跳转到对应工具；`tab=home` 单独维护创作首页。
- 功能模型完整显示 13 个业务绑定；用途、模型、规格联动校验。不同模型按能力显示 System / 正向 / 负向提示词，纯视觉路线只显示协议说明。
- 模板根据媒体类型、人脸模式与执行方式显示字段；模板售价可继承规格或单独覆盖，双人视频档位检查所选规格与售价一致性。新增规格自动进入定价目录，未定价项显示未发布；空白成本不按零成本测算。
- 场景混剪保留逐段换角、本地合成、2—5 段阶梯价与独立片段素材入口。AI 擦除价格读取对应规格，并保留工具级提示词。
- 配置迁移前自动备份到 `kalia-configuration-backup-20261201`；原专用配置优先，旧素材名称、分组、停用状态与独立售价保留。未知旧模型、规格或错误固定规则以待校正状态展示，通过显式操作调整。

- `#/series?edit=city&tab=episodes`：资料与展示、分集管理、销售与发布三标签，单集在工作区内编辑；分集新增/编辑/移除、导入核对、整季价格、草稿与发布快照、发布检查及预览。旧入口 `#/workspace?module=series` 自动转入列表。
- 剧集的修改单独保存在 `kalia-series-prototype-v1`，不覆盖已有角色与工具配置；评审指南可以恢复所有演示数据。
- 批量导入仅核对本地文件名和集号，不上传媒体、不执行转码。前台预览使用示例视频占位。新建或修改的内容不会随分享链接传给其他浏览器。

详细方案、业务规则及接入生产后台的执行步骤见 [SERIES-IMPLEMENTATION.md](SERIES-IMPLEMENTATION.md)。

## 分享与部署

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。路由采用 URL hash，可以直接分享具体页面。

无需第三方运行依赖或构建步骤。所有图片均为仓库内原创示意 SVG。演示数据保存在当前浏览器的 localStorage 中，可在评审指南中恢复初始数据。


## 原后台深层页面恢复（restore1）

本轮恢复九类已确认遗漏：聊天开场与 Send Photo 照片池、单集封面与六语言 VTT、商品加赠与变更规则、模型/规格高级参数、角色与剧集分类目录、发现页频道管理、向导选项提示词与静态原图、三类气氛话术、创作首页原有六入口的展示和排序。详细入口、字段、保存范围及待核实项见 [RESTORATION-COVERAGE.json](RESTORATION-COVERAGE.json)。

频道数据改用固定编号，排序不交换内容；保留旧键和首次迁移备份。旧版开场视频、无分类话术、文本分类和首页开关保留供明确核对。原有导航、表格、卡片尺寸及已批准的配置优化继续保留。

已验证九类恢复流程、取消/重开、旧数据迁移、重复分类编号、无效 VTT、390px 窄屏，并回归 33 个主入口、50 个标签状态、190×330 模板卡和八主分区折叠导航。媒体只保存本地文件元数据，预览使用中性占位；不上传、不调用生产服务。服务商真实参数协议、权益叠加顺序、暂不可播与整季计价关系仍需开发对接核实；未采集的私密房深层规则不宣称完成。


## 详细字段与条件分支补齐（fields1）

本轮针对详细表单缺失，按原后台采集记录与当前实际加载的页面组件核对，新增 [FIELD-PARITY.json](FIELD-PARITY.json) 记录每组字段、显示条件、原型保存范围和验证边界。模板补齐会员条件、聊天内换脸目标、用途/仅预览、双人视频各时长生成与素材配置；工具补齐逐画幅规格、时长增删、姓名最短与循环视频；同时补齐商品、角色、私密房开启态、相册、剧集、模型约束/交付、用户记录、榜单、管理员与 USDT 设置字段。

上轮仅采集到关闭态的私密房，现已核实并恢复开启后的计费字段、主视频与私密礼物动作配置。新增字段继续只保存到当前浏览器；旧值、未知字段及关闭分支的值保留，不调用生产服务。子选项按钮明确为“应用到工具草稿”。原有八主分区图标导航、模板卡尺寸及清晰边界保留。

验收包含 18 组新增交互场景、5 组条件和校验场景，以及原有 33 主入口、50 标签状态回归。菜单/标签可达不再作为详细字段已全覆盖的单独证据。未核实实际入口的旧组件、真实业务接口与服务端规则继续列在实现边界之外。


## 运营任务简化（ops1）

按已审查的 38 个规划单元重组详细页面，逐项交接见 [OPERATIONS-SIMPLIFICATION.json](OPERATIONS-SIMPLIFICATION.json)。直播九子页归为五组、剧集改为三项任务并取消单集叠弹窗、自定义照片/视频共用入口、用户记录六标签归为三组。模板原视频只在素材页维护；商品字段按到账/有效期/购买条件分组；模型输出参数与参数表同步；权限访问和操作合并矩阵。首页六入口在一表设置展示、默认和顺序。

常用字段优先，高级和兼容配置可展开。普通备注/校对直接保存；金额、权限、发布、资产、删除继续核对。旧配置键、未知属性、关闭分支值、旧直播/剧集链接保留；已有 33 个入口、50 个标签状态回归通过，新增 19 组运营流程和 7 组兼容/条件/窄屏检查通过，无相关控制台错误。未确认的业务规则不在本轮推定，不能据此宣称原生产后台全部功能验收完成。
