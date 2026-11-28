const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");
const MarkdownIt = require("markdown-it");

const md = new MarkdownIt({ html: true, linkify: true });

module.exports = {
  eleventyComputed: {
    layout: (data) => {
      const inputPath = data.page.inputPath || "";
      if (!inputPath.endsWith(".md") || inputPath.endsWith(".en.md") || data.draft) {
        return data.layout || "";
      }
      return "post.njk";
    },
    permalink: (data) => {
      const inputPath = data.page.inputPath || "";
      if (!inputPath.endsWith(".md")) {
        return data.permalink;
      }
      if (inputPath.endsWith(".en.md") || data.draft) {
        return false;
      }
      return `/posts/${data.page.fileSlug}/index.html`;
    },
    eleventyExcludeFromCollections: (data) => {
      const inputPath = data.page.inputPath || "";
      if (!inputPath.endsWith(".md")) {
        return Boolean(data.eleventyExcludeFromCollections);
      }
      return inputPath.endsWith(".en.md") || Boolean(data.draft);
    },
    enPost: (data) => {
      const inputPath = data.page.inputPath || "";
      if (!inputPath.endsWith(".md") || inputPath.endsWith(".en.md") || data.draft) {
        return null;
      }

      const absZhPath = path.resolve(inputPath);
      const absEnPath = absZhPath.replace(/\.md$/i, ".en.md");

      if (!fs.existsSync(absEnPath)) {
        throw new Error(
          `[bilingual-posts] Missing English version for "${inputPath}". Expected "${absEnPath}".`
        );
      }

      const raw = fs.readFileSync(absEnPath, "utf8");
      const parsed = matter(raw);
      if (!parsed.data || !parsed.data.title) {
        throw new Error(
          `[bilingual-posts] English post "${absEnPath}" is missing required "title" in front matter.`
        );
      }

      return {
        title: parsed.data.title,
        description: parsed.data.description || "",
        tags: Array.isArray(parsed.data.tags) ? parsed.data.tags : [],
        html: md.render(parsed.content || ""),
      };
    },
  },
};
