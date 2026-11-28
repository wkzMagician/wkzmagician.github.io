/*
 * ============================================================================
 * 网站内容统一维护文件（只需编辑这一个文件即可管理全部项目、游戏与研究）
 * ============================================================================
 * 常用命令：
 *   npm run dev   -> 启动本地实时预览，保存本文件后自动刷新
 *   npm run build -> 生成最终静态页面 index.html（用于推送到 GitHub Pages）
 *
 * 条目格式说明（projects / games / researchs 通用，每个板块默认展示前 3 项，超过 3 项自动出现「更多 / More」按钮）：
 *   {
 *     title: "中文标题（或通用标题）",
 *     titleEn: "English Title（可选，不填则英文模式下复用 title）",
 *     description: "中文简介",
 *     descriptionEn: "English description（可选）",
 *     image: "", // 留空则自动生成黑白五线谱几何封面；也可填 "assets/images/xxx.jpg"
 *     links: [
 *       { label: "GitHub", labelEn: "GitHub", url: "https://..." },
 *     ],
 *   }
 */
module.exports = {
  nameWebsite: "鱼鱼的摸猫小站", // 浏览器标签标题
  nameWebsiteEn: "Kunzhen's Piano & Code Atelier",
  nameDisplay: "wkzmagician", // 首页大字
  nameEnglish: "Kunzhen Wu",
  tagline: "爱摸鱼的开发者",
  taglineEn: "A developer who daydreams at the piano",
  portrait: "", // 例如 "assets/images/portrait.jpg"

  links: [
    { label: "GitHub", labelEn: "GitHub", url: "https://github.com/wkzMagician" },
    // { label: "博客", labelEn: "Blog", url: "https://example.com" },
  ],

  projects: [
    {
      title: "slay-the-model",
      titleEn: "slay-the-model",
      description: "纯终端的一代杀戮尖塔全量1：1复刻！你可以在终端玩尖塔了！支持接入agent进行游玩。",
      descriptionEn: "A full, 1:1 recreation of *Slay the Spire* that runs entirely in the terminal! You can now play *Slay the Spire* right from your command line. It also supports integration with AI agents for automated gameplay.",
      image: "",
      links: [
        { label: "GitHub", labelEn: "GitHub", url: "https://github.com/wkzMagician/slay-the-model" },
      ],
    },
    {
      title: "AttnWall",
      titleEn: "AttnWall",
      description: "把 Codex、DeepSeek、ChatGPT 等多个平台的 AI 对话汇集到一个私人收件箱中；支持专注计时器（专注期间暂缓通知）、网页端直接回复以及手机端 PWA 推送通知，由你掌控自己的注意力。",
      descriptionEn: "Your attention, your rules. AttnWall brings AI conversations from Codex, DeepSeek, and ChatGPT into one private inbox—featuring a focus timer to hold notifications until focus ends, direct web replies, and mobile PWA push notifications.",
      image: "",
      links: [
        { label: "GitHub", labelEn: "GitHub", url: "https://github.com/wkzMagician/AttnWall" },
      ],
    },
    {
      title: "re0-roadmap",
      titleEn: "re0-roadmap",
      description: "把研究资料整理为可编辑的阅读路线图：用节点归纳主题、用箭头表达前置关系，并记录阅读进度。",
      descriptionEn: "Organize research materials into an editable reading roadmap: group topics as nodes, express prerequisites with arrows, and track reading progress.",
      image: "",
      links: [
        { label: "GitHub", labelEn: "GitHub", url: "https://github.com/wkzMagician/re0-roadmap" },
      ],
    },
    // 复制上面的 { ... } 即可添加下一个项目。
  ],

  games: [
    // 这里与 projects 使用相同格式。
    {
      title: "杀戮尖塔2建筑师模组",
      titleEn: "TheArchitect mod for sts2",
      description: "《杀戮尖塔 2》可玩角色模组「建筑师（TheArchitect）」，将建筑师带入可游玩体验，可在 Steam 创意工坊搜索 TheArchitect / 建筑师 订阅游玩。",
      descriptionEn: "A playable character mod for Slay the Spire 2 featuring The Architect. Search TheArchitect on the Steam Workshop to subscribe and play.",
      image: "assets/images/the-architect-mod.jpg",
      links: [
        { label: "Bilibili 视频", labelEn: "Bilibili Video", url: "https://www.bilibili.com/video/BV15ia66XEtv" },
        { label: "Steam 创意工坊", labelEn: "Steam Workshop", url: "https://steamcommunity.com/sharedfiles/filedetails/?id=3810793277" },
      ],
    },
  ],

  researchs: [
    // 这里与 projects 使用相同格式。
  ],
};
