"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { samePath } from "@/lib/asset";
import { practiceFields, practiceHref } from "@/content/practice";

/** 업무분야 페이지 위쪽의 분야 선택 칸. */
export default function PracticeTabs() {
  const pathname = usePathname();
  return (
    <nav className="p-row" aria-label="업무분야 선택">
      {practiceFields.map((f) => {
        const href = practiceHref(f);
        return (
          <Link key={f.slug} className="p-tile" href={href} scroll={false} aria-current={samePath(pathname, href) ? "page" : undefined}>
            <span className="p-tn">
              {f.n1}
              {f.n2 && <span className="p-tn2">{f.n2}</span>}
            </span>
            <Image className="p-timg" src={f.image} alt="" fill sizes="(max-width: 1100px) 33vw, 420px" />
            <span className="p-tk">{f.keywords}</span>
          </Link>
        );
      })}
    </nav>
  );
}
