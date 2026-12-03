"use client";

import { useState } from "react";
import { columnFields, columns } from "@/content/columns";
import { site } from "@/content/site";

const PER_PAGE = 10;

// 최근 글이 위로 오게. 날짜가 같으면 파일에 적힌 순서를 따릅니다.
const sorted = [...columns].sort((a, b) => b.date.localeCompare(a.date));

export default function ColumnList() {
  const [field, setField] = useState("전체");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const word = q.trim().toLowerCase();
  const items = sorted.filter(
    (c) => (field === "전체" || c.field === field) && (!word || `${c.title} ${c.summary}`.toLowerCase().includes(word)),
  );
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = items.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <>
      <div className="q-bar">
        <div className="tabs" role="group" aria-label="분야 선택">
          {columnFields.map((f) => (
            <button
              key={f}
              className="tab"
              type="button"
              aria-pressed={f === field}
              onClick={() => {
                setField(f);
                setPage(1);
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <form className="q-search" role="search" onSubmit={(e) => e.preventDefault()}>
          <input
            type="search"
            placeholder="궁금한 내용을 검색해 보세요"
            aria-label="칼럼 검색"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <button type="submit">검색</button>
        </form>
      </div>

      <div className="q-list" aria-live="polite">
        {shown.map((c) => (
          <a key={c.id} className="q-item" href={c.href} target="_blank" rel="noopener">
            <h2 className="q-t">{c.title}</h2>
            <div className="q-meta">
              <span>{c.field}</span>
              {c.author}
            </div>
            <p className="q-a">{c.summary}</p>
          </a>
        ))}
        {items.length === 0 && (
          <p className="q-empty">검색 결과가 없습니다. 다른 낱말로 찾아보시거나 {site.tel}으로 문의해 주세요.</p>
        )}
      </div>

      {pages > 1 && (
        <nav className="pager" aria-label="페이지">
          <button type="button" className="pager-pv" disabled={current === 1} onClick={() => setPage(current - 1)}>
            이전
          </button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" aria-current={n === current ? "page" : undefined} onClick={() => setPage(n)}>
              {n}
            </button>
          ))}
          <button type="button" className="pager-pv" disabled={current === pages} onClick={() => setPage(current + 1)}>
            다음
          </button>
        </nav>
      )}
    </>
  );
}
