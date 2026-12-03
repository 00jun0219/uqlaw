"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { samePath } from "@/lib/asset";
import { lawyerHref, lawyers } from "@/content/lawyers";

/** 구성원 페이지 위쪽의 변호사 선택 칸. 페이지를 옮겨도 그대로 남아 있어 펼쳐지는 움직임이 이어집니다. */
export default function LawyerTabs() {
  const pathname = usePathname();
  return (
    <nav className="l-row" aria-label="변호사 선택">
      {lawyers.map((l) => {
        const href = lawyerHref(l);
        return (
          <Link key={l.slug} className="l-tile" href={href} scroll={false} aria-current={samePath(pathname, href) ? "page" : undefined}>
            <Image className="l-timg" src={l.photo} alt="" width={300} height={400} sizes="240px" />
            <span className="l-tn">{l.name}</span>
            <span className="l-tt">{l.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
