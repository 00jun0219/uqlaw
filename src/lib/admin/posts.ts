import "server-only";
import { db } from "@/lib/db";
import type { PostKind, PostRow, PostStatus } from "@/lib/posts";

// 관리자 화면에서 쓰는 글 목록·글 하나 읽기. (공개 화면은 src/lib/content.ts)

export const KIND_PATH: Record<PostKind, string> = { column: "columns", case: "cases", review: "reviews" };

export const KIND_LABEL: Record<PostKind, string> = { column: "칼럼", case: "해결사례", review: "의뢰인 후기" };

export const STATUS_LABEL: Record<PostStatus, string> = {
  published: "공개",
  pending: "확인 대기",
  draft: "임시저장",
  hidden: "숨김",
};

const COLS = `p.id, p.kind, p.status, p.field, p.author, p.title, p.summary, p.body, p.result, p.steps, p.href, p.image,
  p.home, p.home_title, p.home_summary, p.home_rank, to_char(p.date, 'YYYY-MM-DD') as date, p.updated_at,
  u.name as updated_by_name`;

export async function listPosts(kind: PostKind, status: PostStatus | "", q: string) {
  const sql = db();
  const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  return sql<PostRow[]>`
    select ${sql.unsafe(COLS)}
    from posts p left join accounts u on u.id = p.updated_by
    where p.kind = ${kind}
      ${status ? sql`and p.status = ${status}` : sql``}
      ${q ? sql`and (p.title ilike ${like} or p.summary ilike ${like})` : sql``}
    order by case p.status when 'pending' then 0 when 'draft' then 1 else 2 end, p.date desc, p.seq asc`;
}

export async function countPosts() {
  const rows = await db()<{ kind: PostKind; n: number; pending: number }[]>`
    select kind, count(*)::int as n, count(*) filter (where status = 'pending')::int as pending
    from posts group by kind`;
  const out: Record<PostKind, { n: number; pending: number }> = {
    column: { n: 0, pending: 0 },
    case: { n: 0, pending: 0 },
    review: { n: 0, pending: 0 },
  };
  for (const r of rows) out[r.kind] = { n: r.n, pending: r.pending };
  return out;
}

export async function getPost(id: string) {
  const sql = db();
  const rows = await sql<PostRow[]>`
    select ${sql.unsafe(COLS)} from posts p left join accounts u on u.id = p.updated_by where p.id = ${id}`;
  return rows[0] ?? null;
}
