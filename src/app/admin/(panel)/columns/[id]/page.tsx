import type { Metadata } from "next";
import EditorPage from "@/components/admin/EditorPage";

export const metadata: Metadata = { title: "칼럼 고치기" };

export default async function Page({ params }: PageProps<"/admin/columns/[id]">) {
  return <EditorPage kind="column" id={(await params).id} />;
}
