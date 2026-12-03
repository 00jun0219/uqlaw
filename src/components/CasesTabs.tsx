"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { samePath } from "@/lib/asset";

export default function CasesTabs({ caseCount, reviewCount }: { caseCount: number; reviewCount: number }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/cases", label: "해결사례", n: caseCount },
    { href: "/cases/reviews", label: "의뢰인 후기", n: reviewCount },
  ];
  return (
    <nav className="c-sw" aria-label="해결사례와 후기 선택">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} scroll={false} aria-current={samePath(pathname, t.href) ? "page" : undefined}>
          {t.label}
          <small>{t.n}</small>
        </Link>
      ))}
    </nav>
  );
}
