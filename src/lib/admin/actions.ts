"use server";

import { randomBytes } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { POSTS_TAG } from "@/lib/content";
import { db, hasDb } from "@/lib/db";
import type { PostKind, PostStatus } from "@/lib/posts";
import {
  clearLoginFailures,
  endSession,
  loginBlocked,
  recordLoginFailure,
  requireAdmin,
  requireLawyer,
  startSession,
} from "./auth";
import { hashPassword, passwordProblem, verifyPassword } from "./password";
import { getPost, KIND_PATH } from "./posts";

// 관리자 화면의 모든 저장 동작. 하나하나 맨 앞에서 로그인과 권한을 다시 확인합니다
// (화면에서 단추를 숨기는 것만으로는 막을 수 없기 때문입니다).

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string>; values?: Record<string, string> };

function str(fd: FormData, key: string, max = 200) {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/* ───────── 로그인 ───────── */

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  if (!hasDb()) return { message: "데이터베이스가 아직 연결되지 않았습니다. README의 '관리자 화면 준비'를 따라 설정해 주세요." };
  if (await loginBlocked()) return { message: "로그인을 여러 번 잘못 시도해 잠시 막혔습니다. 15분 뒤에 다시 시도해 주세요." };

  const username = str(fd, "username", 40).toLowerCase();
  const password = typeof fd.get("password") === "string" ? (fd.get("password") as string) : "";
  const rows = await db()<{ id: number; password_hash: string }[]>`
    select id, password_hash from accounts where username = ${username} and active`;
  const ok = rows[0] ? await verifyPassword(password, rows[0].password_hash) : false;
  if (!ok || !rows[0]) {
    await recordLoginFailure();
    return { message: "아이디 또는 비밀번호가 맞지 않습니다." };
  }
  await clearLoginFailures();
  await startSession(rows[0].id);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ───────── 글 저장 ───────── */

const KINDS: PostKind[] = ["column", "case", "review"];

function savedRedirect(kind: PostKind, msg: string): never {
  redirect(`/admin/${KIND_PATH[kind]}?saved=${encodeURIComponent(msg)}`);
}

export async function savePost(_prev: FormState, fd: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const kind = str(fd, "kind") as PostKind;
  if (!KINDS.includes(kind)) return { message: "글 종류를 알 수 없습니다." };

  const id = str(fd, "id", 80);
  const existing = id ? await getPost(id) : null;
  if (id && !existing) return { message: "고치려는 글을 찾을 수 없습니다. 목록에서 다시 열어 주세요." };
  if (existing && existing.kind !== kind) return { message: "글 종류는 바꿀 수 없습니다." };
  if (existing && admin.role === "staff" && (existing.status === "published" || existing.status === "hidden")) {
    return { message: "이미 공개했거나 숨긴 글은 변호사 계정으로만 고칠 수 있습니다." };
  }

  const intent = str(fd, "intent");
  let status: PostStatus;
  if (intent === "draft") status = "draft";
  else if (admin.role === "staff") status = "pending";
  else status = str(fd, "visibility") === "hidden" ? "hidden" : "published";

  const steps = [str(fd, "step1"), str(fd, "step2"), str(fd, "step3")].filter(Boolean);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(str(fd, "date")) ? str(fd, "date") : new Date().toISOString().slice(0, 10);
  const href = str(fd, "href", 500);
  const image = str(fd, "image", 500);
  const v = {
    kind,
    status,
    field: str(fd, "field", 30),
    author: str(fd, "author", 40),
    title: str(fd, "title", 200),
    summary: str(fd, "summary", 400),
    body: str(fd, "body", 60000),
    result: str(fd, "result", 60),
    steps,
    href,
    image,
    home: fd.get("home") === "on",
    home_title: str(fd, "home_title", 200),
    home_summary: str(fd, "home_summary", 300),
    home_rank: Math.max(0, Math.min(3, Number(str(fd, "home_rank")) || 0)),
    date,
  };

  // 임시저장은 빈칸이 있어도 됩니다. 게시할 때만 꼭 필요한 칸을 확인합니다.
  const errors: Record<string, string> = {};
  if (href && !/^https?:\/\//i.test(href)) errors.href = "http:// 또는 https:// 로 시작하는 주소를 넣어 주세요.";
  if (image && !/^https:\/\//i.test(image)) errors.image = "사진 주소가 올바르지 않습니다.";
  if (!v.title) errors.title = kind === "review" ? "한 줄 인용을 적어 주세요." : kind === "case" ? "사건 이름을 적어 주세요." : "제목을 적어 주세요.";
  if (intent !== "draft") {
    if (!v.field) errors.field = "분야를 골라 주세요.";
    if (kind === "column") {
      if (!v.summary) errors.summary = "요약 한 줄을 적어 주세요.";
      if (!v.body && !href) errors.body = "본문을 쓰거나 블로그 글 주소를 넣어 주세요.";
      if (!v.author) errors.author = "글쓴이를 골라 주세요.";
    }
    if (kind === "case") {
      if (!v.result) errors.result = "결과를 적어 주세요.";
      if (!v.body) errors.body = "사건 요약을 적어 주세요.";
      if (steps.length === 0) errors.steps = "해결 과정을 하나 이상 적어 주세요.";
    }
    if (kind === "review") {
      if (!v.body) errors.body = "편지 내용을 적어 주세요.";
      if (!v.summary) errors.summary = "어떤 사건이었는지 한 줄로 적어 주세요.";
    }
  }
  if (Object.keys(errors).length) return { errors, message: "빨간 글씨로 표시한 칸을 확인해 주세요." };

  const sql = db();
  const newId = existing?.id ?? `${kind === "column" ? "col" : kind}-${randomBytes(5).toString("hex")}`;
  await sql.begin(async (tx) => {
    // 메인 칼럼 자리는 한 글만 차지합니다.
    if (kind === "column" && v.home_rank > 0) {
      await tx`update posts set home_rank = 0 where kind = 'column' and home_rank = ${v.home_rank} and id <> ${newId}`;
    }
    const row = { ...v, steps: sql.json(v.steps), updated_by: admin.id };
    if (existing) {
      await tx`update posts set ${sql(row)}, updated_at = now() where id = ${newId}`;
    } else {
      await tx`insert into posts ${sql({ ...row, id: newId, created_by: admin.id })}`;
    }
  });
  updateTag(POSTS_TAG);

  const msg =
    status === "draft"
      ? "임시저장했습니다. 홈페이지에는 아직 보이지 않습니다."
      : status === "pending"
        ? "저장했습니다. 변호사가 확인하면 홈페이지에 공개됩니다."
        : status === "hidden"
          ? "저장했습니다. 숨김 상태라 홈페이지에는 보이지 않습니다."
          : "게시했습니다. 홈페이지에 바로 반영되었습니다.";
  savedRedirect(kind, msg);
}

/** 목록의 숨기기·다시 공개·공개 승인·삭제 */
export async function changePostStatus(fd: FormData) {
  const admin = await requireAdmin();
  const id = str(fd, "id", 80);
  const to = str(fd, "to");
  const post = await getPost(id);
  if (!post) redirect("/admin");

  const own = admin.role === "lawyer" || post.status === "draft" || post.status === "pending";
  if (to === "delete") {
    if (!own) savedRedirect(post.kind, "공개했던 글은 변호사 계정으로만 지울 수 있습니다.");
    await db()`delete from posts where id = ${id}`;
    updateTag(POSTS_TAG);
    savedRedirect(post.kind, "글을 지웠습니다.");
  }
  if (to !== "published" && to !== "hidden") redirect(`/admin/${KIND_PATH[post.kind]}`);
  if (admin.role !== "lawyer") savedRedirect(post.kind, "공개·숨김은 변호사 계정으로만 바꿀 수 있습니다.");
  await db()`update posts set status = ${to}, updated_by = ${admin.id}, updated_at = now() where id = ${id}`;
  updateTag(POSTS_TAG);
  savedRedirect(post.kind, to === "published" ? "공개했습니다." : "숨겼습니다. 홈페이지에서 보이지 않습니다.");
}

/* ───────── 블로그 글 가져오기 ───────── */

export type BlogInfo = { ok: boolean; message?: string; title?: string; summary?: string; image?: string; href?: string };

function decode(s: string) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&")
    .trim();
}

function meta(html: string, prop: string) {
  const re = new RegExp(`<meta[^>]+property=["']${prop}["'][^>]*content=["']([^"']*)["']`, "i");
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*property=["']${prop}["']`, "i");
  const m = html.match(re) ?? html.match(re2);
  return m ? decode(m[1]) : "";
}

/** 네이버 블로그 글 주소에서 제목·요약·대표 사진을 읽어 옵니다. 다른 사이트 주소는 받지 않습니다. */
export async function importBlog(address: string): Promise<BlogInfo> {
  await requireAdmin();
  let u: URL;
  try {
    u = new URL(address.trim());
  } catch {
    return { ok: false, message: "주소를 다시 확인해 주세요." };
  }
  if (!["blog.naver.com", "m.blog.naver.com"].includes(u.hostname)) {
    return { ok: false, message: "네이버 블로그(blog.naver.com) 글 주소만 가져올 수 있습니다." };
  }
  const parts = u.pathname.split("/").filter(Boolean);
  const blogId = u.searchParams.get("blogId") ?? parts[0];
  const logNo = u.searchParams.get("logNo") ?? parts[1];
  if (!blogId || !logNo || !/^[\w-]+$/.test(blogId) || !/^\d+$/.test(logNo)) {
    return { ok: false, message: "글 하나의 주소를 넣어 주세요. (예: https://blog.naver.com/아이디/123456789)" };
  }
  const href = `https://blog.naver.com/${blogId}/${logNo}`;
  try {
    const res = await fetch(`https://m.blog.naver.com/${blogId}/${logNo}`, {
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; homepage-admin)" },
      redirect: "follow",
    });
    if (!res.ok) throw new Error(String(res.status));
    const html = (await res.text()).slice(0, 400_000);
    const title = meta(html, "og:title");
    const summary = meta(html, "og:description").slice(0, 200);
    const image = meta(html, "og:image");
    if (!title) throw new Error("제목 없음");
    return { ok: true, title, summary, image: image.startsWith("https://") ? image : "", href };
  } catch {
    return { ok: false, href, message: "글 내용을 읽어 오지 못했습니다. 주소는 넣어 두었으니 제목과 요약을 직접 적어 주세요." };
  }
}

/* ───────── 계정 ───────── */

export async function createAccount(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireLawyer();
  const username = str(fd, "username", 40).toLowerCase();
  const name = str(fd, "name", 40);
  const role = str(fd, "role") === "lawyer" ? "lawyer" : "staff";
  const password = String(fd.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) errors.username = "아이디는 영문 소문자·숫자 3~32자로 정해 주세요.";
  if (!name) errors.name = "이름을 적어 주세요.";
  const pw = passwordProblem(password);
  if (pw) errors.password = pw;
  const values = { name, username, role };
  if (Object.keys(errors).length) return { errors, values };
  const taken = await db()`select 1 from accounts where username = ${username}`;
  if (taken.length) return { errors: { username: "이미 있는 아이디입니다." }, values };
  await db()`insert into accounts (username, name, role, password_hash) values (${username}, ${name}, ${role}, ${await hashPassword(password)})`;
  refresh(); // 왼쪽 계정 목록에 바로 보이게
  return { ok: true, message: `'${name}' 계정을 만들었습니다. 아이디와 비밀번호를 본인에게 직접 전해 주세요.` };
}

export async function setAccountActive(fd: FormData) {
  const me = await requireLawyer();
  const id = Number(str(fd, "id"));
  const active = str(fd, "active") === "true";
  if (id === me.id) redirect("/admin/accounts");
  await db()`update accounts set active = ${active} where id = ${id}`;
  if (!active) await db()`delete from sessions where account_id = ${id}`;
  redirect("/admin/accounts");
}

export async function resetPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireLawyer();
  const id = Number(str(fd, "id"));
  const password = String(fd.get("password") ?? "");
  const pw = passwordProblem(password);
  if (pw) return { message: pw };
  await db()`update accounts set password_hash = ${await hashPassword(password)} where id = ${id}`;
  await db()`delete from sessions where account_id = ${id}`;
  return { ok: true, message: "비밀번호를 바꿨습니다. 그 계정은 다시 로그인해야 합니다." };
}

export async function changeMyPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const [row] = await db()<{ password_hash: string }[]>`select password_hash from accounts where id = ${me.id}`;
  if (!row || !(await verifyPassword(current, row.password_hash))) return { errors: { current: "지금 비밀번호가 맞지 않습니다." } };
  const pw = passwordProblem(next);
  if (pw) return { errors: { next: pw } };
  await db()`update accounts set password_hash = ${await hashPassword(next)} where id = ${me.id}`;
  return { ok: true, message: "비밀번호를 바꿨습니다." };
}
