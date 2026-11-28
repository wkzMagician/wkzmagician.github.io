import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

function run(cmd, args, { capture = false } = {}) {
  const res = spawnSync(cmd, args, {
    stdio: capture ? ["inherit", "pipe", "pipe"] : "inherit",
    shell: cmd === "npm" && process.platform === "win32",
    encoding: "utf8",
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    if (capture && res.stderr) process.stderr.write(res.stderr);
    throw new Error(`命令执行失败: ${cmd} ${args.join(" ")} (exit ${res.status})`);
  }
  return capture ? res.stdout.trim() : "";
}

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function main() {
  console.log("============================================");
  console.log("  个人网站一键构建与发布 (GitHub Pages)");
  console.log("============================================\n");

  if (!existsSync("node_modules")) {
    console.log("[1/4] 未检测到 node_modules，正在安装依赖...");
    run("npm", ["install"]);
  } else {
    console.log("[1/4] 依赖已就绪");
  }

  console.log("\n[2/4] 正在构建静态站点并校验双语文章...");
  run("npm", ["run", "build"]);

  console.log("\n[3/4] 检查 Git 变更...");
  const status = run("git", ["status", "--porcelain"], { capture: true });
  if (!status) {
    console.log("没有检测到任何改动，无需提交。");
    return;
  }

  run("git", ["status", "-s"]);
  console.log("");

  const rl = createInterface({ input, output });
  let commitMsg = "";
  try {
    commitMsg = (await rl.question("请输入提交说明 (直接回车将使用默认时间戳): ")).trim();
  } finally {
    rl.close();
  }

  if (!commitMsg) {
    commitMsg = `Update website (${formatTimestamp()})`;
  }

  console.log(`\n[4/4] 正在提交并推送到 origin main...`);
  run("git", ["add", "-A"]);
  run("git", ["commit", "-m", commitMsg]);
  run("git", ["push", "origin", "main"]);

  console.log("\n============================================");
  console.log("  发布成功！稍等 1-2 分钟即可在线访问：");
  console.log("  https://wkzmagician.github.io");
  console.log("============================================");
}

main().catch((err) => {
  console.error(`\n[错误] ${err.message}`);
  process.exitCode = 1;
});
