import type { Metadata } from "next";
import PracticeDetail from "@/components/PracticeDetail";
import { practiceFields } from "@/content/practice";

const first = practiceFields[0];

export const metadata: Metadata = {
  title: "업무분야",
  description: `윤익 법률사무소가 맡는 분야: ${practiceFields.map((f) => f.name).join(", ")}.`,
};

export default function PracticePage() {
  return <PracticeDetail field={first} />;
}
