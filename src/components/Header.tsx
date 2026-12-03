"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/content/site";
import { samePath } from "@/lib/asset";

function isCurrent(pathname: string, href: string) {
  return samePath(pathname, href) || pathname.startsWith(href + "/");
}

export default function Header() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // 메인에서는 히어로 위에서 투명, 스크롤하면 어두운 색으로 바뀝니다.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const cls = ["hd-bar", home ? "is-home" : "", scrolled ? "is-scrolled" : ""].filter(Boolean).join(" ");

  return (
    <header className={cls}>
      <div className="wrap hd">
        <Link className="hd-logo" href="/" aria-label="윤익 법률사무소 처음으로" onClick={() => setOpen(false)}>
          <Image src="/images/logo.png" alt="UNIQUE LAW 윤익 법률사무소" width={600} height={71} preload />
        </Link>
        <nav className="nav" aria-label="주 메뉴">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isCurrent(pathname, n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hd-cta">
          <Link className="cta" href="/#contact">
            상담 예약
          </Link>
        </div>
        <div className="hb">
          <button
            type="button"
            className="hb-btn"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? (
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
          {open && (
            <nav className="hb-panel" id="mobile-menu" aria-label="모바일 메뉴">
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={isCurrent(pathname, n.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {n.label}
                </Link>
              ))}
              <Link href="/#contact" onClick={() => setOpen(false)}>
                상담 예약
              </Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
