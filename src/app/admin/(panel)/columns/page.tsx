import type { Metadata } from "next";
import PostListPage from "@/components/admin/PostListPage";

export const metadata: Metadata = { title: "칼럼" };

export default function Page({ searchParams }: PageProps<"/admin/columns">) {
  return <PostListPage kind="column" searchParams={searchParams} />;
}
