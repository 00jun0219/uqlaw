import Link from "next/link";
import Faq from "@/components/Faq";
import type { PracticeField } from "@/content/practice";

export default function PracticeDetail({ field: p }: { field: PracticeField }) {
  return (
    <section className="d-detail" aria-label={p.name}>
      {/* 개요 */}
      <div className="d-ov">
        <div>
          <h2 className="d-name">{p.name}</h2>
          <p className="d-lead">{p.lead}</p>
          {p.paras.map((t) => (
            <p key={t} className="d-p">
              {t}
            </p>
          ))}
          <p className="d-strong">{p.strong}</p>
        </div>
        <div className="d-when">
          <h3>이럴 때 찾아오십니다</h3>
          <ul>
            {p.when.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 자주 묻는 질문 */}
      <div className="d-faq">
        <div className="d-faq-in">
          <h2 className="d-h2">{p.name} 자주 묻는 질문</h2>
          <p className="d-sub">{p.n1} 사건에서 상담하실 때 자주 묻는 내용을 정리했습니다.</p>
          <Faq key={p.slug} items={p.faq} />
        </div>
      </div>

      {/* 관련 사례: 사례가 있는 분야에만 보입니다 */}
      {p.related.length > 0 && (
        <div className="d-rel">
          <h2 className="d-h2">관련 사례</h2>
          <p className="d-sub">윤익 법률사무소가 함께한 {p.n1} 사건과 의뢰인의 이야기입니다.</p>
          <div className="d-track" tabIndex={0} role="group" aria-label={`${p.n1} 관련 사례`}>
            {p.related.map((c) => (
              <Link key={c.title} className="d-card" href={c.kind === "의뢰인 후기" ? "/cases/reviews" : "/cases"}>
                <div className="d-chips">
                  <span className="d-chip">{c.kind}</span>
                  {c.result && <span className="d-chip is-res">{c.result}</span>}
                </div>
                <div className="d-ct">{c.title}</div>
                <p className="d-cx">{c.summary}</p>
              </Link>
            ))}
          </div>
          <Link className="d-more" href="/cases">
            해결사례 · 후기 더 보기 <span aria-hidden="true">+</span>
          </Link>
        </div>
      )}
    </section>
  );
}
