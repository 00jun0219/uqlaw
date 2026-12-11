import type { Metadata } from "next";
import ColumnList from "@/components/ColumnList";
import { site } from "@/content/site";
import { getPublished } from "@/lib/content";

export const metadata: Metadata = {
  title: "칼럼",
  description: "드라마와 웹툰 속 장면으로 풀어 보는 윤익 법률사무소 변호사들의 법률 칼럼.",
};

export default async function ColumnsPage() {
  const { columns } = await getPublished();
  return (
    <main className="sub-main">
      <div className="wrap">
        <div className="pg-head">
          <h1 className="pg-h1">칼럼</h1>
          <a className="pg-link" href={site.blog} target="_blank" rel="noopener">
            네이버 블로그에서 더 보기
          </a>
        </div>
        <ColumnList columns={columns} />
      </div>
    </main>
  );
}
