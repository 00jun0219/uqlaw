import "server-only";
import postgres from "postgres";

// 데이터베이스 연결. Vercel 에서는 Neon(Postgres)을 연결하면 DATABASE_URL 이 자동으로 들어갑니다.

const g = globalThis as unknown as { __uqSql?: postgres.Sql };

export function hasDb() {
  return Boolean(process.env.DATABASE_URL);
}

export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL 이 설정되지 않았습니다.");
  // prepare: false — Neon 의 연결 풀(pgbouncer)과 함께 쓰기 위해 끕니다.
  g.__uqSql ??= postgres(url, { prepare: false, max: 5, idle_timeout: 20, connect_timeout: 10 });
  return g.__uqSql;
}
