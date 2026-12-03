import type { Metadata } from "next";
import { lawyers } from "@/content/lawyers";
import { practiceFields } from "@/content/practice";

// 변호사·업무분야 하위 페이지(예: /lawyers/han)가 공통으로 쓰는 도우미.

export function getLawyer(slug: string) {
  const l = lawyers.find((x) => x.slug === slug);
  if (!l) throw new Error(`변호사 정보를 찾을 수 없습니다: ${slug}`);
  return l;
}

export function lawyerMetadata(slug: string): Metadata {
  const l = getLawyer(slug);
  return { title: `${l.name} ${l.title}`, description: l.intro };
}

export function getPractice(slug: string) {
  const f = practiceFields.find((x) => x.slug === slug);
  if (!f) throw new Error(`업무분야 정보를 찾을 수 없습니다: ${slug}`);
  return f;
}

export function practiceMetadata(slug: string): Metadata {
  const f = getPractice(slug);
  return { title: f.name, description: `${f.lead.replace(/\n/g, " ")} ${f.keywords}` };
}
