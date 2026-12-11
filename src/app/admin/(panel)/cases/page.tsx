import type { Metadata } from "next";
import PostListPage from "@/components/admin/PostListPage";

export const metadata: Metadata = { title: "해결사례" };

export default function Page({ searchParams }: PageProps<"/admin/cases">) {
  return <PostListPage kind="case" searchParams={searchParams} />;
}
