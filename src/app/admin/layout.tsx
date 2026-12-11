import type { Metadata } from "next";
import "@/styles/admin.css";

// 관리자 화면 (/admin). 홈페이지 머리말·꼬리말 없이 따로 그립니다. 검색엔진에는 나오지 않게 합니다.
export const metadata: Metadata = {
  title: { default: "홈페이지 관리", template: "%s | 홈페이지 관리" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
