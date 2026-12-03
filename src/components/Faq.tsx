"use client";

import { useId, useState } from "react";

/** 자주 묻는 질문. 한 번에 하나만 펼치고, 처음에는 첫 질문이 펼쳐져 있습니다. */
export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  const base = useId();
  const [open, setOpen] = useState(0);
  return (
    <div className="d-qs">
      {items.map((item, i) => {
        const isOpen = i === open;
        return (
          <div key={item.q} className="d-q" data-open={isOpen}>
            <button type="button" aria-expanded={isOpen} aria-controls={`${base}-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
              <span className="d-qt">Q. {item.q}</span>
              <span className="d-pl" aria-hidden="true">
                +
              </span>
            </button>
            <p className="d-a" id={`${base}-${i}`} hidden={!isOpen}>
              {item.a}
            </p>
          </div>
        );
      })}
    </div>
  );
}
