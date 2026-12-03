import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const appDir = path.join(root, "src", "app");
const stashDir = path.join(root, ".cf-pages-stash");

const dynamicDirs = ["api", "actions.json"];

function moveIfExists(from, to) {
  if (fs.existsSync(from)) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
    return true;
  }
  return false;
}

const moved = [];

try {
  // Stash Next.js dynamic API route handlers because Cloudflare Pages Functions (functions/) serve them at the edge
  for (const rel of dynamicDirs) {
    const src = path.join(appDir, rel);
    const dst = path.join(stashDir, rel);
    if (moveIfExists(src, dst)) {
      moved.push([dst, src]);
    }
  }

  execSync("npx next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      CF_PAGES_EXPORT: "1",
      NEXT_PUBLIC_APP_URL:
        process.env.NEXT_PUBLIC_APP_URL ||
        "https://coingecko-pocketvault.pages.dev",
    },
  });
} finally {
  for (const [dst, src] of moved) {
    moveIfExists(dst, src);
  }
  if (fs.existsSync(stashDir)) {
    fs.rmSync(stashDir, { recursive: true, force: true });
  }
}
