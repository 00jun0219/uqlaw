import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import type { Column } from "@/content/columns";
import { staticPublished } from "./content-static";
import { db, hasDb } from "./db";
import { rowsToPublished, rowToItem, type PostRow, type Published } from "./posts";

/** 관리자 화면에서 글을 바꾸면 이 표시가 붙은 캐시를 지웁니다. */
export const POSTS_TAG = "posts";

/**
 * 홈페이지에 공개된 해결사례·후기·칼럼.
 * 데이터베이스(DATABASE_URL)가 있으면 거기서, 없으면 src/content 파일에서 읽습니다.
 */
export async function getPublished(): Promise<Published> {
  if (!hasDb()) return staticPublished();
  return publishedFromDb();
}

async function publishedFromDb(): Promise<Published> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");
  const rows = await db()<PostRow[]>`
    select id, kind, status, field, author, title, summary, body, result, steps, href, image,
           home, home_title, home_summary, home_rank, to_char(date, 'YYYY-MM-DD') as date
    from posts
    where status = 'published'
    order by date desc, seq asc`;
  return rowsToPublished(rows);
}

/**
 * 칼럼 하나. 방금 올린 글도 바로 보이도록 캐시 없이 데이터베이스에서 바로 읽습니다.
 * (칼럼 본문 화면은 <Suspense> 안에서 요청마다 그립니다)
 */
export async function getColumn(id: string): Promise<Column | undefined> {
  if (!hasDb()) return staticPublished().columns.find((c) => c.id === id);
  await connection();
  const rows = await db()<PostRow[]>`
    select id, kind, status, field, author, title, summary, body, result, steps, href, image,
           home, home_title, home_summary, home_rank, to_char(date, 'YYYY-MM-DD') as date
    from posts
    where id = ${id} and kind = 'column' and status = 'published'`;
  return rows[0] ? (rowToItem(rows[0]) as Column) : undefined;
}
