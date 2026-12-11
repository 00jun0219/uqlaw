import CasesTabs from "@/components/CasesTabs";
import { getPublished } from "@/lib/content";

export default async function CasesLayout({ children }: LayoutProps<"/cases">) {
  const { cases, reviews } = await getPublished();
  return (
    <main className="sub-main">
      <div className="wrap">
        <div className="pg-head">
          <h1 className="pg-h1 c-h1">해결사례 · 후기</h1>
        </div>
        <p className="c-lead">윤익 법률사무소의 조력을 받은 의뢰인들의 사건과 후기입니다.</p>
        <CasesTabs caseCount={cases.length} reviewCount={reviews.length} />
        {children}
      </div>
    </main>
  );
}
