import type { Metadata } from "next";
import { caption } from "@/content/cases";
import { getPublished } from "@/lib/content";

export const metadata: Metadata = {
  title: "의뢰인 후기",
  description: "윤익 법률사무소 의뢰인들이 보내온 감사 편지와 후기입니다.",
};

export default async function ReviewsPage() {
  const { reviews } = await getPublished();
  return (
    <div className={`c-grid${reviews.length === 2 ? " is-two" : ""}`}>
      {reviews.map((c) => (
        <article key={c.id} id={c.id} className="c-item">
          <div className="c-doc">
            <div className="c-dt">“{c.quote}”</div>
            <p className="c-db">{c.body}</p>
            <div className="c-good">
              <mark>의뢰인이 보내온 감사 편지</mark>
            </div>
            <ul className="c-goodl">
              {c.notes.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            {c.image && (
              <a className="c-photo" href={c.image} target="_blank" rel="noopener">
                편지 사진 보기
              </a>
            )}
          </div>
          <h2 className="c-cap">{caption(c)}</h2>
        </article>
      ))}
    </div>
  );
}
