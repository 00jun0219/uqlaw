import type { Metadata } from "next";
import EditorPage from "@/components/admin/EditorPage";

export const metadata: Metadata = { title: "의뢰인 후기 고치기" };

export default async function Page({ params }: PageProps<"/admin/reviews/[id]">) {
  return <EditorPage kind="review" id={(await params).id} />;
}
