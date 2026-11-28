---
title: 用个人博客作为内容源，再同步到全网平台
date: 2026-11-29
description: 记录新的写作工作流：本地 Markdown 编写，先发布到个人博客，再通过 Wechatsync 分发到各内容平台。
tags:
  - 工作流
  - 博客
---

这是一篇示例文章，用来验证新的博客目录结构与页面排版。

## 工作流概述

1. 在本地 `src/posts/` 目录下新建 `.md` 文件并撰写内容。
2. 运行 `npm run build` 生成静态页面，推送到 GitHub Pages（`wkzmagician.github.io`）。
3. 使用 Wechatsync（浏览器插件提取网页，或 `@wechatsync/cli` 读取本地 `.md`）一键同步到公众号、知乎、掘金等平台草稿箱。

```bash
npm run dev
npm run build
```

确认效果满意后，就可以把这篇示例文章删除或替换成你的第一篇正式文章了。
