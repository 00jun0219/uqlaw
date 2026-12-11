import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, hasDb } from "@/lib/db";

// 관리자 로그인.
// 쿠키에는 무작위 값만 넣고, 데이터베이스에는 그 값의 해시를 저장합니다.
// 로그아웃하거나 계정을 끄면 데이터베이스에서 지워져 바로 막힙니다.

export type Admin = { id: number; username: string; name: string; role: "lawyer" | "staff" };

const COOKIE = "uq_admin";
const HOURS = 12;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function startSession(accountId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + HOURS * 3600 * 1000);
  const sql = db();
  await sql`delete from sessions where expires_at < now()`;
  await sql`insert into sessions (token_hash, account_id, expires_at) values (${sha256(token)}, ${accountId}, ${expires})`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token && hasDb()) await db()`delete from sessions where token_hash = ${sha256(token)}`;
  jar.delete({ name: COOKIE, path: "/admin" });
}

/** 지금 로그인한 사람. 없으면 null. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  if (!hasDb()) return null;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const rows = await db()<Admin[]>`
    select a.id, a.username, a.name, a.role
    from sessions s join accounts a on a.id = s.account_id
    where s.token_hash = ${sha256(token)} and s.expires_at > now() and a.active`;
  return rows[0] ?? null;
});

/** 로그인하지 않았으면 로그인 화면으로 보냅니다. 모든 관리자 화면과 저장 동작에서 부릅니다. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** 변호사 계정만 할 수 있는 일(바로 공개, 계정 관리 등) */
export async function requireLawyer(): Promise<Admin> {
  const admin = await requireAdmin();
  if (admin.role !== "lawyer") redirect("/admin");
  return admin;
}

// 로그인 실패 제한: 같은 곳(IP)에서 15분 안에 10번 틀리면 15분 동안 막습니다.
const WINDOW_MIN = 15;
const MAX_FAILS = 10;

async function attemptKey() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return `ip:${ip}`;
}

export async function loginBlocked() {
  const rows = await db()<{ count: number }[]>`
    select count from login_attempts
    where key = ${await attemptKey()} and first_at > now() - make_interval(mins => ${WINDOW_MIN})`;
  return (rows[0]?.count ?? 0) >= MAX_FAILS;
}

export async function recordLoginFailure() {
  const key = await attemptKey();
  await db()`
    insert into login_attempts (key, count, first_at) values (${key}, 1, now())
    on conflict (key) do update set
      count = case when login_attempts.first_at > now() - make_interval(mins => ${WINDOW_MIN}) then login_attempts.count + 1 else 1 end,
      first_at = case when login_attempts.first_at > now() - make_interval(mins => ${WINDOW_MIN}) then login_attempts.first_at else now() end`;
}

export async function clearLoginFailures() {
  await db()`delete from login_attempts where key = ${await attemptKey()}`;
}
