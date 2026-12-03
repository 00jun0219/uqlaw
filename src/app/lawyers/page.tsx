import type { Metadata } from "next";
import LawyerProfile from "@/components/LawyerProfile";
import { lawyers } from "@/content/lawyers";

const first = lawyers[0];

export const metadata: Metadata = {
  title: "구성원",
  description: `윤익 법률사무소 변호사 ${lawyers.map((l) => l.name).join(", ")}의 학력과 경력, 주요 활동을 소개합니다.`,
};

export default function LawyersPage() {
  return <LawyerProfile lawyer={first} />;
}
