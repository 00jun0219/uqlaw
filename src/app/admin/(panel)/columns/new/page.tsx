import type { Metadata } from "next";
import EditorPage from "@/components/admin/EditorPage";

export const metadata: Metadata = { title: "칼럼 글쓰기" };

export default function Page() {
  return <EditorPage kind="column" />;
}
