import { notFound } from "next/navigation";
import PostEditor from "@/components/admin/PostEditor";
import { lawyers } from "@/content/lawyers";
import { requireAdmin } from "@/lib/admin/auth";
import { getPost } from "@/lib/admin/posts";
import { db } from "@/lib/db";
import type { PostKind } from "@/lib/posts";

// 새 글 쓰기 / 고치기 화면. 글 내용은 PostEditor(브라우저 쪽)가 그립니다.

const BASE_FIELDS = ["민사", "형사", "가사", "학교폭력", "아동", "기업", "부동산", "행정", "지재권·엔터", "노무"];

export default async function EditorPage({ kind, id }: { kind: PostKind; id?: string }) {
  const admin = await requireAdmin();
  const post = id ? await getPost(decodeURIComponent(id)) : null;
  if (id && (!post || post.kind !== kind)) notFound();

  const used = await db()<{ field: string }[]>`select distinct field from posts where field <> '' order by field`;
  const fields = Array.from(new Set([...BASE_FIELDS, ...used.map((r) => r.field)]));
  const authors = lawyers.map((l) => `${l.name} 변호사`);
  const readOnly = admin.role === "staff" && !!post && (post.status === "published" || post.status === "hidden");

  return (
    <PostEditor
      // 다른 글로 옮겨 가면 입력값을 새로 채웁니다.
      key={post?.id ?? `new-${kind}`}
      kind={kind}
      post={post}
      role={admin.role}
      authors={authors}
      fields={fields}
      uploadEnabled={Boolean(process.env.BLOB_READ_WRITE_TOKEN)}
      readOnly={readOnly}
    />
  );
}
