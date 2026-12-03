import type { Metadata } from "next";
import { reviewItems } from "@/content/cases";

export const metadata: Metadata = {
  title: "의뢰인 후기",
  description: "윤익 법률사무소 의뢰인들이 보내온 감사 편지와 후기입니다.",
};

export default function ReviewsPage() {
  return (
    <div className={`c-grid${reviewItems.length === 2 ? " is-two" : ""}`}>
      {reviewItems.map((c) => (
        <article key={c.id} id={c.id} className="c-item">
          <div className="c-doc">
            <div className="c-dt">{c.quote}</div>
            <p className="c-db">{c.body}</p>
            <div className="c-good">
              <mark>의뢰인이 보내온 감사 편지</mark>
            </div>
            <ul className="c-goodl">
              {c.notes.map((s) => (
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
