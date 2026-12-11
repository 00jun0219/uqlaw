import type { Metadata } from "next";
import EditorPage from "@/components/admin/EditorPage";

export const metadata: Metadata = { title: "해결사례 글쓰기" };

export default function Page() {
  return <EditorPage kind="case" />;
}
