import FloatBar from "@/components/FloatBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

// 홈페이지 화면 공통 틀: 머리말, 상담 바, 꼬리말. 관리자 화면(/admin)에는 쓰지 않습니다.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <FloatBar />
      {children}
      <Footer />
    </>
  );
}
