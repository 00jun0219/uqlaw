import type { Metadata } from "next";
import PostListPage from "@/components/admin/PostListPage";

export const metadata: Metadata = { title: "의뢰인 후기" };

export default function Page({ searchParams }: PageProps<"/admin/reviews">) {
  return <PostListPage kind="review" searchParams={searchParams} />;
}
