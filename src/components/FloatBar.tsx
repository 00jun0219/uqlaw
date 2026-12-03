"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { site } from "@/content/site";

const icon = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** 화면을 따라다니는 상담 바. PC에서는 스크롤할 때 살짝 늦게 따라오는 움직임이 있습니다. */
export default function FloatBar() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    const s = { off: 0, lastY: window.scrollY, raf: 0 };
    const tick = () => {
      s.off *= 0.9;
      if (Math.abs(s.off) < 0.4) s.off = 0;
      if (el) el.style.transform = s.off ? `translate3d(0,${s.off.toFixed(1)}px,0)` : "";
      s.raf = s.off ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (window.innerWidth > 860) s.off = Math.max(-180, Math.min(180, s.off - (y - s.lastY)));
      s.lastY = y;
      if (!s.raf && s.off) s.raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (s.raf) cancelAnimationFrame(s.raf);
    };
  }, []);

  const kakao = (
    <>
      <svg {...icon}>
        <path d="M12 4c4.97 0 9 3.13 9 7s-4.03 7-9 7c-.9 0-1.77-.1-2.6-.3L5 20l1.2-3.6C4.2 15.1 3 13.2 3 11c0-3.87 4.03-7 9-7z" />
      </svg>
      카톡상담
    </>
  );

  return (
    <nav className="float" ref={ref} aria-label="빠른 상담">
      <a href={`tel:${site.tel}`}>
        <svg {...icon}>
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
        </svg>
        전화상담
      </a>
      {site.kakao ? (
        <a href={site.kakao} target="_blank" rel="noopener">
          {kakao}
        </a>
      ) : (
        <Link href="/#contact">{kakao}</Link>
      )}
      <a href={site.blog} target="_blank" rel="noopener">
        <svg {...icon}>
          <rect x="5" y="3" width="14" height="18" rx="1.5" />
          <path d="M9 8h6M9 12h6M9 16h4" />
        </svg>
        블로그
      </a>
      {site.instagram && (
        <a href={site.instagram} target="_blank" rel="noopener">
          <svg {...icon}>
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
          </svg>
          인스타
        </a>
      )}
    </nav>
  );
}
