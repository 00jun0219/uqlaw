import Link from "next/link";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { changePostStatus } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { KIND_LABEL, KIND_PATH, listPosts, STATUS_LABEL } from "@/lib/admin/posts";
import type { PostKind, PostStatus } from "@/lib/posts";

// 글 목록 (시안 Admin). 칼럼·해결사례·후기가 같은 모양을 씁니다.

const DESC: Record<PostKind, string> = {
  column: "홈페이지 칼럼 목록에 올라가는 글입니다.",
  case: "홈페이지 해결사례 카드로 올라가는 글입니다.",
  review: "의뢰인이 보내온 감사 편지와 후기입니다.",
};
const FILTERS: (PostStatus | "")[] = ["", "published", "pending", "draft", "hidden"];

function one(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default async function PostListPage({
  kind,
  searchParams,
}: {
  kind: PostKind;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const status = (FILTERS.includes(one(sp.status) as PostStatus) ? one(sp.status) : "") as PostStatus | "";
  const q = one(sp.q).slice(0, 50);
  const saved = one(sp.saved).slice(0, 120);
  const rows = await listPosts(kind, status, q);
  const base = `/admin/${KIND_PATH[kind]}`;
  const lawyer = admin.role === "lawyer";
  const filterHref = (s: string) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    const qs = p.toString();
    return qs ? `${base}?${qs}` : base;
  };

  return (
    <div>
      <div className="ad-top">
        <div>
          <h1>{KIND_LABEL[kind]}</h1>
          <p>
            {DESC[kind]} {status || q ? `찾은 글 ${rows.length}건` : `지금 ${rows.length}건이 있습니다.`}
          </p>
        </div>
        <Link className="ad-btn ad-btn-dark" href={`${base}/new`}>
          새 글 쓰기
        </Link>
      </div>
      {saved && (
        <p className="ad-toast" role="status">
          {saved}
        </p>
      )}
      <div className="ad-bar">
        <div className="ad-seg" role="group" aria-label="상태로 걸러 보기">
          {FILTERS.map((s) => (
            <Link key={s || "all"} href={filterHref(s)} aria-current={s === status ? "page" : undefined}>
              {s ? STATUS_LABEL[s] : "전체"}
            </Link>
          ))}
        </div>
        <form className="ad-find" role="search" action={base}>
          {status && <input type="hidden" name="status" value={status} />}
          <input type="search" name="q" defaultValue={q} placeholder="제목으로 찾기" aria-label="제목으로 찾기" />
          <button type="submit">찾기</button>
        </form>
      </div>
      <table className="ad-table">
        <thead>
          <tr>
            <th>제목</th>
            <th>분야</th>
            <th>{kind === "column" ? "글쓴이" : "담당 변호사"}</th>
            <th>상태</th>
            <th>올린 날</th>
            <th>
              <span className="sr-only">할 일</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td className="ad-empty" colSpan={6}>
                {status || q ? "조건에 맞는 글이 없습니다." : "아직 글이 없습니다. '새 글 쓰기'로 첫 글을 올려 보세요."}
              </td>
            </tr>
          )}
          {rows.map((r) => {
            const title = kind === "review" ? `“${r.title}”` : r.title || "(제목 없음)";
            const sub =
              kind === "column" ? (r.href ? "블로그 글로 연결" : "직접 쓴 글") : kind === "case" ? r.result : r.summary;
            const canDelete = lawyer || r.status === "draft" || r.status === "pending";
            return (
              <tr key={r.id}>
                <td>
                  <Link className="ad-tt" href={`${base}/${r.id}`}>
                    {title}
                  </Link>
                  <span className="ad-ts">{sub}</span>
                </td>
                <td>{r.field || "—"}</td>
                <td>{r.author || "—"}</td>
                <td>
                  <span className={`ad-st ad-st-${r.status}`}>{STATUS_LABEL[r.status]}</span>
                </td>
                <td className="ad-date">{r.date.replace(/-/g, ".")}</td>
                <td>
                  <div className="ad-act">
                    <Link href={`${base}/${r.id}`}>{lawyer || r.status === "draft" || r.status === "pending" ? "수정" : "보기"}</Link>
                    {lawyer && r.status === "published" && (
                      <form action={changePostStatus}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="to" value="hidden" />
                        <button type="submit">숨기기</button>
                      </form>
                    )}
                    {lawyer && r.status !== "published" && (
                      <form action={changePostStatus}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="to" value="published" />
                        <button type="submit">{r.status === "pending" ? "확인·공개" : "공개"}</button>
                      </form>
                    )}
                    {canDelete && r.status !== "published" && (
                      <form action={changePostStatus}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="to" value="delete" />
                        <ConfirmButton className="is-danger" message="이 글을 지울까요? 지운 글은 되살릴 수 없습니다.">
                          삭제
                        </ConfirmButton>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
