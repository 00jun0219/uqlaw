import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond } from "next/font/google";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@/styles/base.css";
import "@/styles/home.css";
import "@/styles/about.css";
import "@/styles/lawyers.css";
import "@/styles/practice.css";
import "@/styles/cases.css";
import "@/styles/columns.css";
import "@/styles/location.css";
import FloatBar from "@/components/FloatBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { site } from "@/content/site";

// 윤익 소개 페이지의 영문 문구에만 쓰는 글꼴
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.nameEn}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: site.name,
    title: `${site.name} | ${site.nameEn}`,
    description: site.description,
    images: [{ url: "/images/hero/shelf.jpg" }],
  },
  formatDetection: { telephone: false, address: false, email: false },
  // GitHub Pages 목업은 검색엔진에 나오지 않게 합니다.
  ...(process.env.NEXT_PUBLIC_STATIC_MOCKUP ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#1B2420",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={cormorant.variable} data-scroll-behavior="smooth">
      <body>
        <Header />
        <FloatBar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
