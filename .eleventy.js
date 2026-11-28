module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ assets: "assets" });
  eleventyConfig.addWatchTarget("./site-content.js");

  eleventyConfig.addFilter("dateDisplay", function (value) {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toISOString().slice(0, 10);
  });

  eleventyConfig.addCollection("posts", function (collectionApi) {
    const fs = require("node:fs");
    const path = require("node:path");
    const postsDir = path.resolve("src/posts");
    if (fs.existsSync(postsDir)) {
      for (const file of fs.readdirSync(postsDir)) {
        if (file.endsWith(".en.md")) {
          const zhSibling = path.join(postsDir, file.replace(/\.en\.md$/i, ".md"));
          if (!fs.existsSync(zhSibling)) {
            throw new Error(
              `[bilingual-posts] Orphan English post "src/posts/${file}" is missing its Chinese counterpart "${file.replace(/\.en\.md$/i, ".md")}".`
            );
          }
        }
      }
    }

    return collectionApi
      .getFilteredByGlob("src/posts/*.md")
      .filter((item) => !item.inputPath.endsWith(".en.md") && !item.data.draft)
      .sort((a, b) => b.date - a.date);
  });

  return {
    dir: {
      input: "src",
      output: "dist",
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: false,
  };
};
