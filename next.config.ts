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
      turbopack: {
        resolveAlias: { "@/components/ConsultForm": "./src/components/ConsultFormStatic.tsx" },
      },
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
      env: { NEXT_PUBLIC_BASE_PATH: "", NEXT_PUBLIC_STATIC_MOCKUP: "" },
    };

export default nextConfig;
