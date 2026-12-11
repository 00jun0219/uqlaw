import type { CaseItem, Item, ReviewItem } from "@/content/cases";
import type { Column } from "@/content/columns";

// 해결사례·후기·칼럼을 화면에 맞게 고르고 정렬하는 도우미. 데이터베이스와 파일 양쪽에서 같이 씁니다.

export type Published = {
  cases: CaseItem[];
  reviews: ReviewItem[];
  columns: Column[];
};

export type PostKind = "column" | "case" | "review";
export type PostStatus = "published" | "pending" | "draft" | "hidden";

/** 데이터베이스 posts 표의 한 줄 */
export type PostRow = {
  id: string;
  kind: PostKind;
  status: PostStatus;
  field: string;
  author: string;
  title: string;
  summary: string;
  body: string;
  result: string;
  steps: string[];
  href: string;
  image: string;
  home: boolean;
  home_title: string;
  home_summary: string;
  home_rank: number;
  date: string;
  updated_at?: Date | string;
  updated_by_name?: string | null;
};

/** 최근 글이 앞으로. 날짜가 같으면 원래 순서를 지킵니다. */
export function byDateDesc<T extends { date: string }>(list: T[]) {
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}

export function rowToItem(r: PostRow): Item | Column {
  const image = r.image || undefined;
  if (r.kind === "case") {
    return {
      id: r.id,
      type: "case",
      field: r.field,
      title: r.title,
      result: r.result,
      body: r.body,
      steps: r.steps.filter(Boolean),
      date: r.date,
      home: r.home ? { title: r.home_title || r.title, summary: r.home_summary || r.body } : undefined,
      image,
    } satisfies CaseItem;
  }
  if (r.kind === "review") {
    return {
      id: r.id,
      type: "review",
      field: r.field,
      quote: r.title,
      title: r.summary,
      body: r.body,
      notes: r.steps.filter(Boolean),
      author: r.author,
      date: r.date,
      home: r.home,
      image,
    } satisfies ReviewItem;
  }
  return {
    id: r.id,
    field: r.field,
    author: r.author,
    date: r.date,
    href: r.href || undefined,
    title: r.title,
    summary: r.summary,
    body: r.body || undefined,
    image,
    home: r.home_rank >= 1 && r.home_rank <= 3 ? (r.home_rank as 1 | 2 | 3) : undefined,
  } satisfies Column;
}

export function rowsToPublished(rows: PostRow[]): Published {
  const out: Published = { cases: [], reviews: [], columns: [] };
  for (const r of rows) {
    const item = rowToItem(r);
    if (r.kind === "case") out.cases.push(item as CaseItem);
    else if (r.kind === "review") out.reviews.push(item as ReviewItem);
    else out.columns.push(item as Column);
  }
  return { cases: byDateDesc(out.cases), reviews: byDateDesc(out.reviews), columns: byDateDesc(out.columns) };
}

/** 메인 흐름 카드: 해결사례 2개, 후기 1개 순서로 번갈아 놓습니다. */
export function homeFlow(p: Published): Item[] {
  const cases = p.cases.filter((c) => c.home);
  const reviews = p.reviews.filter((r) => r.home);
  const out: Item[] = [];
  let ci = 0;
  let ri = 0;
  while (ci < cases.length || ri < reviews.length) {
    for (let k = 0; k < 2 && ci < cases.length; k++) out.push(cases[ci++]);
    if (ri < reviews.length) out.push(reviews[ri++]);
  }
  return out;
}

/** 메인 칼럼 세 자리. 자리를 정하지 않은 칸은 최근 글로 채웁니다. */
export function homeColumns(p: Published): (Column | undefined)[] {
  const slots: (Column | undefined)[] = [1, 2, 3].map((n) => p.columns.find((c) => c.home === n));
  const rest = p.columns.filter((c) => !slots.includes(c));
  return slots.map((c) => c ?? rest.shift());
}

/** 칼럼 목록의 분야 단추 */
export function columnFields(columns: Column[]) {
  return ["전체", ...Array.from(new Set(columns.map((c) => c.field)))];
}

/** 칼럼 글 주소: 다른 곳에 있는 글이면 그 주소, 아니면 새 홈페이지 안의 주소 */
export function columnHref(c: Column) {
  return c.href || `/columns/${c.id}`;
}
