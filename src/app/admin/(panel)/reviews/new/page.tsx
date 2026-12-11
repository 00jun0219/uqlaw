import type { Metadata } from "next";
import EditorPage from "@/components/admin/EditorPage";

export const metadata: Metadata = { title: "의뢰인 후기 글쓰기" };

export default function Page() {
  return <EditorPage kind="review" />;
}
