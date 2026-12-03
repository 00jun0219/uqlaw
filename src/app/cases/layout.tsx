import CasesTabs from "@/components/CasesTabs";
import { caseItems, reviewItems } from "@/content/cases";

export default function CasesLayout({ children }: LayoutProps<"/cases">) {
  return (
    <main className="sub-main">
      <div className="wrap">
        <div className="pg-head">
          <h1 className="pg-h1 c-h1">해결사례 · 후기</h1>
        </div>
        <p className="c-lead">윤익 법률사무소의 조력을 받은 의뢰인들의 사건과 후기입니다.</p>
        <CasesTabs caseCount={caseItems.length} reviewCount={reviewItems.length} />
        {children}
      </div>
    </main>
  );
}
