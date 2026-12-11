"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; n: number; pending: number };

/** 왼쪽 메뉴. 지금 보고 있는 메뉴를 표시합니다. */
export default function AdminNav({ items, showAccounts }: { items: Item[]; showAccounts: boolean }) {
  const path = usePathname();
  const on = (href: string) => path === href || path.startsWith(`${href}/`);
  return (
    <>
      <nav className="ad-menu" aria-label="글 종류">
        {items.map((m) => (
          <Link key={m.href} href={m.href} aria-current={on(m.href) ? "page" : undefined}>
            <span>{m.label}</span>
            <small>
              {m.pending > 0 && <b title="확인 대기">{m.pending}</b>}
              {m.n}
            </small>
          </Link>
        ))}
      </nav>
      <div className="ad-sub">
        <Link href="/admin/accounts" aria-current={on("/admin/accounts") ? "page" : undefined}>
          {showAccounts ? "계정 관리" : "내 비밀번호"}
        </Link>
        <a href="/" target="_blank" rel="noopener">
          홈페이지 보기
        </a>
      </div>
    </>
  );
}
