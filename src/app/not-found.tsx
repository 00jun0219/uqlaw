import Link from "next/link";
import FloatBar from "@/components/FloatBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { site } from "@/content/site";

export default function NotFound() {
  return (
    <>
      <Header />
      <FloatBar />
    <main className="sub-main">
      <div className="wrap">
        <div className="pg-head">
          <h1 className="pg-h1">페이지를 찾을 수 없습니다</h1>
        </div>
        <p style={{ marginTop: 28, color: "#4F534B" }}>
          주소가 바뀌었거나 없는 페이지입니다. 찾으시는 내용이 있으면 {site.tel}으로 문의해 주세요.
        </p>
        <p style={{ marginTop: 20 }}>
          <Link className="pg-link" href="/">
            처음으로 돌아가기
          </Link>
        </p>
      </div>
    </main>
      <Footer />
    </>
  );
}
