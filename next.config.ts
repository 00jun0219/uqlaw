import type { NextConfig } from "next";

// GitHub Pages(목업)용 빌드인지. GitHub Actions에서만 GITHUB_PAGES=true 로 빌드합니다.
// 이 값이 없으면(로컬, Vercel) 아래의 정적 내보내기 설정은 모두 꺼지고 평소처럼 빌드됩니다.
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? (process.env.PAGES_BASE_PATH ?? "") : "";

const nextConfig: NextConfig = isPages
  ? {
      // 서버 없이 파일만 올리는 방식. Cache Components 와 함께 쓸 수 없어 끕니다.
      output: "export",
      basePath,
      trailingSlash: true,
      env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_STATIC_MOCKUP: "true" },
      images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
      // 서버가 필요한 상담 예약 양식 대신, 전화 안내만 있는 양식을 씁니다.
      // 데이터베이스 대신 src/content 파일만 읽습니다. 관리자 화면(/admin)은 build:pages 가 빼고 빌드합니다.
      turbopack: {
        resolveAlias: {
          "@/components/ConsultForm": "./src/components/ConsultFormStatic.tsx",
          "@/lib/content": "./src/lib/content-static.ts",
        },
      },
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
      env: { NEXT_PUBLIC_BASE_PATH: "", NEXT_PUBLIC_STATIC_MOCKUP: "" },
      // 관리자 화면에서 올린 사진(Vercel Blob)
      images: { remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }] },
      // 관리자 화면은 다른 사이트 안에 끼워 넣지 못하게, 브라우저에 남지 않게 합니다.
      async headers() {
        return [
          {
            source: "/admin/:path*",
            headers: [
              { key: "X-Frame-Options", value: "DENY" },
              { key: "Cache-Control", value: "no-store" },
              { key: "Referrer-Policy", value: "same-origin" },
            ],
          },
        ];
      },
    };

export default nextConfig;
