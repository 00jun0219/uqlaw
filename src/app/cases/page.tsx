import type { Metadata } from "next";
import { caseItems } from "@/content/cases";

export const metadata: Metadata = {
  title: "해결사례",
  description: "윤익 법률사무소가 맡아 해결한 민사·형사·가사 사건을 소개합니다.",
};

export default function CasesPage() {
  return (
    <div className="c-grid">
      {caseItems.map((c) => (
        <article key={c.id} id={c.id} className="c-item">
          <div className="c-doc is-case">
            <div className="c-lab">결과</div>
            <div className="c-res">{c.result}</div>
            <p className="c-db">{c.body}</p>
            <div className="c-good">
              <mark>이렇게 해결했어요</mark>
            </div>
            <ul className="c-goodl">
              {c.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <h2 className="c-cap">{c.caption}</h2>
        </article>
      ))}
    </div>
  );
}
