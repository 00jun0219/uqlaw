import type { Metadata } from "next";
import EditorPage from "@/components/admin/EditorPage";

export const metadata: Metadata = { title: "해결사례 고치기" };

export default async function Page({ params }: PageProps<"/admin/cases/[id]">) {
  return <EditorPage kind="case" id={(await params).id} />;
}
