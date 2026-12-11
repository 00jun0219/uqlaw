// GitHub Pages 목업(정적 사이트) 빌드.
// 관리자 화면(/admin)과 칼럼 본문(/columns/아이디)은 서버가 있어야 돌아가므로,
// 빌드하는 동안만 .pages-aside 폴더로 옮겨 두었다가 끝나면 되돌립니다.
// 목업의 칼럼은 모두 옛 홈페이지 주소로 연결되어 칼럼 본문 화면을 쓰지 않습니다.
//
//   macOS/Linux:  GITHUB_PAGES=true PAGES_BASE_PATH=/uqlaw npm run build:pages
//   PowerShell :  $env:GITHUB_PAGES='true'; $env:PAGES_BASE_PATH='/uqlaw'; npm run build:pages

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync } from "node:fs";

const aside = [
  ["src/app/admin", ".pages-aside/admin"],
  ["src/app/(site)/columns/[id]", ".pages-aside/column-id"],
];
process.env.GITHUB_PAGES = "true";

mkdirSync(".pages-aside", { recursive: true });
const moved = aside.filter(([from]) => existsSync(from));
for (const [from, to] of moved) renameSync(from, to);
let status = 1;
try {
  status = spawnSync("npx", ["next", "build"], { stdio: "inherit", shell: process.platform === "win32" }).status ?? 1;
} finally {
  for (const [from, to] of moved) renameSync(to, from);
}
process.exit(status);
