"use client";

import { useId, useState } from "react";

const SHOW = 6;

/** 주요 활동 목록. 6개까지만 보여 주고 나머지는 펼쳐서 봅니다. */
export default function LawyerActs({ acts }: { acts: string[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const extra = Math.max(0, acts.length - SHOW);
  const shown = open ? acts : acts.slice(0, SHOW);
  return (
    <>
      <ul className={`l-list l-acts${open ? " is-open" : ""}`} id={id} tabIndex={open ? 0 : undefined}>
        {shown.map((it) => (
          <li key={it}>
            <span aria-hidden="true">·</span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
      {extra > 0 && (
        <button className="l-more" type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          {open ? "접기" : `활동 전체 보기 (+${extra})`}
        </button>
      )}
    </>
  );
}
