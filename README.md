# Kalia 运营后台 · 交互原型

围绕全站查看后确定的三个代表页面：角色分组编辑、交易详情与创作工具配置。

原型使用虚构演示数据，支持浏览器本地保存。页面不连接生产后台；分享链接不包含本地修改或上传图片。

## 在线查看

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

- `#/characters?edit=celia&tab=base`：角色编辑、四组配置、持续预览、变更核对与未保存提醒。
- `#/orders?order=DEMO-1024`：交易、外部实收、权益交付、用户上下文与事件时间线。
- `#/tools?tool=video&tab=generation`：六类工具导航、生成与价格、素材选项、局部保存。

## 分享与部署

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。路由采用 URL hash，可以直接分享具体页面。

无需第三方运行依赖或构建步骤。所有图片均为仓库内原创示意 SVG。演示数据保存在当前浏览器的 localStorage 中，可在评审指南中恢复初始数据。
