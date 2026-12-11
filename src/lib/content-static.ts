import { caseItems, reviewItems } from "@/content/cases";
import { columns, type Column } from "@/content/columns";
import { byDateDesc, type Published } from "./posts";

// 데이터베이스 없이 src/content 파일만 읽습니다.
// GitHub Pages 목업 빌드에서는 next.config.ts 가 @/lib/content 를 이 파일로 바꿔 끼웁니다.

export async function getPublished(): Promise<Published> {
  return staticPublished();
}

export function staticPublished(): Published {
  return { cases: byDateDesc(caseItems), reviews: byDateDesc(reviewItems), columns: byDateDesc(columns) };
}

export async function getColumn(id: string): Promise<Column | undefined> {
  return staticPublished().columns.find((c) => c.id === id);
}
