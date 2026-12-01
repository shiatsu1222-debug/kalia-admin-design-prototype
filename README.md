# Kalia 运营后台 · 交互原型

覆盖全站 33 个功能入口，并提供角色分组编辑、交易详情与创作工具配置三个交互代表页。

原型使用虚构演示数据，支持浏览器本地保存。页面不连接生产后台；分享链接不包含本地修改或上传图片。

## 在线查看

- [完整功能分组与导航](https://shiatsu1222-debug.github.io/kalia-admin-design-prototype/#/workspace?module=overview)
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

- `#/workspace?module=overview`：完整功能地图。经营概览独立置顶，32 个业务入口分为内容管理、创作与 AI、商品与交易、用户与客服、经营分析、运行日志、系统设置七组。
- 侧栏采用两栏导航：左栏始终展示七个业务分区，右栏显示所选分区的功能。切换分区不会离开当前编辑页，选择功能时才进入对应页面。
- 支持按名称/分组/业务关键词搜索、Ctrl/Cmd K 快捷搜索；直接打开页面时自动定位所属分区。手机使用带关闭按钮、Esc 关闭与键盘焦点保护的导航抽屉。
- 除下方三个交互代表页外，其余入口用于评审功能归属、工作任务与导航路径，尚未实现对应业务操作。
- `#/characters?edit=celia&tab=base`：角色编辑、四组配置、持续预览、变更核对与未保存提醒。
- `#/orders?order=DEMO-1024`：交易、外部实收、权益交付、用户上下文与事件时间线。
- `#/tools?tool=video&tab=generation`：六类工具导航、生成与价格、素材选项、局部保存。

## 分享与部署

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。路由采用 URL hash，可以直接分享具体页面。

无需第三方运行依赖或构建步骤。所有图片均为仓库内原创示意 SVG。演示数据保存在当前浏览器的 localStorage 中，可在评审指南中恢复初始数据。
