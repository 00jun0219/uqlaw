import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getColumn, getPublished } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

// 홈페이지 안에서 쓴 칼럼 본문. (블로그 등 다른 곳의 글은 목록에서 그 주소로 바로 갑니다)
// GitHub Pages 목업에는 본문 있는 칼럼이 없어, build:pages 가 이 화면을 빼고 빌드합니다.

async function findColumn(id: string) {
  const c = await getColumn(id);
  return c && !c.href && c.body ? c : undefined;
}

// 지금 있는 칼럼은 미리 만들어 둡니다. 새로 올린 칼럼은 처음 열 때 만듭니다.
export async function generateStaticParams() {
  const { columns } = await getPublished();
  const ids = columns.filter((c) => !c.href && c.body).map((c) => ({ id: c.id }));
  // 본문이 있는 칼럼이 하나도 없어도 빌드가 되도록 자리만 하나 둡니다(열면 '찾을 수 없음').
  return ids.length ? ids : [{ id: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/columns/[id]">): Promise<Metadata> {
  const c = await findColumn((await params).id);
  return c ? { title: c.title, description: c.summary } : {};
}

// 새로 올린 칼럼도 바로 열리도록, 주소에 따라 달라지는 본문은 <Suspense> 안에서 그립니다.
export default function ColumnPage({ params }: PageProps<"/columns/[id]">) {
  return (
    <main className="sub-main">
      <div className="wrap q-art-wrap">
        <Link className="q-back" href="/columns">
          ← 칼럼 목록
        </Link>
        <Suspense fallback={<div className="q-art" aria-busy="true" />}>
          <Article params={params} />
        </Suspense>
      </div>
    </main>
  );
}

async function Article({ params }: { params: PageProps<"/columns/[id]">["params"] }) {
  const c = await findColumn((await params).id);
  if (!c) notFound();
  return (
    <article className="q-art">
      <h1>{c.title}</h1>
      <div className="q-by">
        {c.field} · {c.author}
      </div>
      {c.image && (
        // eslint-disable-next-line @next/next/no-img-element -- 관리자 화면에서 올린 사진이라 크기를 미리 알 수 없습니다
        <img className="q-cover" src={c.image} alt="" />
      )}
      <div className="q-body">
        <Markdown text={c.body ?? ""} />
      </div>
    </article>
  );
}
