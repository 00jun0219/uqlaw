// GitHub Pages(목업) 빌드에서만 쓰는 이미지 로더.
// 이미지 변환 서버가 없으므로 원본 파일을 그대로 쓰고, /uqlaw 같은 하위 경로만 앞에 붙입니다.
export default function pagesImageLoader({ src, width }: { src: string; width: number }) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${src}?w=${width}`;
}
