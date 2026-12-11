// 데이터베이스 준비: 표 만들기 → (비어 있으면) 지금 홈페이지 글 옮겨 넣기 → 첫 관리자 계정 만들기.
//
//   DATABASE_URL=... npm run db:setup
//
// 여러 번 실행해도 안전합니다. 이미 글이 있으면 옮겨 넣지 않고, 계정이 있으면 새로 묻지 않습니다.
// (Node 22 이상. src/content 의 .ts 파일을 직접 읽기 위해 --experimental-strip-types 로 실행합니다)

import { randomBytes, scryptSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import postgres from "postgres";
import { items } from "../src/content/cases.ts";
import { columns } from "../src/content/columns.ts";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL 이 없습니다. Vercel 프로젝트의 환경 변수에서 복사해 넣어 주세요.");
  process.exit(1);
}
const sql = postgres(url, { prepare: false, onnotice: () => {} });

function hashPassword(pw) {
  const salt = randomBytes(16);
  const hash = scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

try {
  await sql.unsafe(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  console.log("✓ 표를 준비했습니다.");

  const [{ n }] = await sql`select count(*)::int as n from posts`;
  if (n === 0) {
    const rows = [
      ...items.map((i) =>
        i.type === "case"
          ? {
              id: i.id, kind: "case", field: i.field, author: "", title: i.title, summary: "", body: i.body,
              result: i.result, steps: i.steps, href: "", image: i.image ?? "", home: !!i.home,
              home_title: i.home?.title ?? "", home_summary: i.home?.summary ?? "", home_rank: 0, date: i.date,
            }
          : {
              id: i.id, kind: "review", field: i.field, author: i.author, title: i.quote, summary: i.title, body: i.body,
              result: "", steps: i.notes, href: "", image: i.image ?? "", home: !!i.home,
              home_title: "", home_summary: "", home_rank: 0, date: i.date,
            },
      ),
      ...columns.map((c) => ({
        id: c.id, kind: "column", field: c.field, author: c.author, title: c.title, summary: c.summary, body: c.body ?? "",
        result: "", steps: [], href: c.href ?? "", image: c.image ?? "", home: false,
        home_title: "", home_summary: "", home_rank: c.home ?? 0, date: c.date,
      })),
    ];
    for (const r of rows) {
      await sql`insert into posts ${sql({ ...r, status: "published", steps: sql.json(r.steps) })}`;
    }
    console.log(`✓ 지금 홈페이지의 글 ${rows.length}건을 옮겨 넣었습니다.`);
  } else {
    console.log(`· 글이 이미 ${n}건 있어 옮겨 넣지 않았습니다.`);
  }

  const [{ a }] = await sql`select count(*)::int as a from accounts`;
  if (a === 0) {
    const env = process.env;
    let username = env.ADMIN_USERNAME;
    let name = env.ADMIN_NAME;
    let password = env.ADMIN_PASSWORD;
    if (!username || !name || !password) {
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      console.log("첫 관리자(변호사) 계정을 만듭니다.");
      username ||= (await rl.question("아이디(영문·숫자): ")).trim();
      name ||= (await rl.question("이름 (예: 최우준 변호사): ")).trim();
      password ||= (await rl.question("비밀번호 (10자 이상): ")).trim();
      rl.close();
    }
    if (!/^[a-z0-9._-]{3,32}$/i.test(username ?? "") || !name || (password ?? "").length < 10) {
      throw new Error("아이디는 영문·숫자 3~32자, 비밀번호는 10자 이상이어야 합니다.");
    }
    await sql`insert into accounts (username, name, role, password_hash)
              values (${username.toLowerCase()}, ${name}, 'lawyer', ${hashPassword(password)})`;
    console.log(`✓ 관리자 계정(${username})을 만들었습니다. /admin 에서 로그인하세요.`);
  } else {
    console.log(`· 계정이 이미 ${a}개 있습니다.`);
  }
} catch (e) {
  console.error("✗", e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
