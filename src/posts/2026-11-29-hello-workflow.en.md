---
title: Using My Personal Blog as the Single Source of Truth
date: 2026-11-29
description: A look at my new writing workflow — author in local Markdown, publish to my blog first, and syndicate across platforms via Wechatsync.
tags:
  - Workflow
  - Blog
---

This is a sample English post paired with the Chinese version to verify the bilingual blog setup.

## Workflow Overview

1. Write paired Markdown files in `src/posts/` (`YYYY-MM-DD-slug.md` for Chinese and `YYYY-MM-DD-slug.en.md` for English).
2. Run `npm run build` to generate static pages and push to GitHub Pages (`wkzmagician.github.io`).
3. Syndicate the article to external platforms using Wechatsync (browser extension or `@wechatsync/cli`).

```bash
npm run dev
npm run build
```

Once verified, feel free to replace or delete this sample post.
