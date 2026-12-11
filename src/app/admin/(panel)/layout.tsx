import Image from "next/image";
import { Suspense } from "react";
import AdminNav from "@/components/admin/AdminNav";
import { logout } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { countPosts } from "@/lib/admin/posts";

// 로그인한 사람만 보는 관리자 화면의 틀: 왼쪽 메뉴 + 본문.
// 로그인 확인은 요청마다 해야 해서 <Suspense> 안에서 합니다.

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="ad" aria-busy="true" />}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}

async function Panel({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const counts = await countPosts();
  const items = [
    { href: "/admin/columns", label: "칼럼", ...counts.column },
    { href: "/admin/cases", label: "해결사례", ...counts.case },
    { href: "/admin/reviews", label: "의뢰인 후기", ...counts.review },
  ];
  return (
    <div className="ad">
      <aside className="ad-side">
        <div className="ad-logo">
          <Image src="/images/logo.png" alt="UNIQUE LAW 윤익 법률사무소" width={600} height={71} />
          <span>홈페이지 관리</span>
        </div>
        <AdminNav items={items} showAccounts={admin.role === "lawyer"} />
        <div className="ad-me">
          <b>{admin.name}</b>
          {admin.role === "lawyer" ? "변호사 계정" : "직원 계정"}
          <form action={logout}>
            <button type="submit">로그아웃</button>
          </form>
        </div>
      </aside>
      <main className="ad-main">{children}</main>
    </div>
  );
}
