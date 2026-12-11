import Link from "next/link";
import type { ReactNode } from "react";
import type { Column } from "@/content/columns";
import { columnHref } from "@/lib/posts";

/** 칼럼으로 가는 링크. 블로그 등 다른 곳의 글은 새 창으로, 홈페이지 안의 글은 그대로 엽니다. */
export default function ColumnLink({ column, className, children }: { column: Column; className?: string; children: ReactNode }) {
  if (column.href) {
    return (
      <a className={className} href={column.href} target="_blank" rel="noopener">
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={columnHref(column)}>
      {children}
    </Link>
  );
}
