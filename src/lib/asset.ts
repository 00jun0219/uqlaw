/** public 폴더 파일 주소. GitHub Pages 목업에서는 /uqlaw 같은 하위 경로를 앞에 붙입니다. */
export function asset(path: string) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}

/** 주소 끝의 / 를 떼고 비교합니다. (목업 빌드는 주소 끝에 / 가 붙습니다) */
export function samePath(a: string, b: string) {
  const strip = (s: string) => (s.length > 1 ? s.replace(/\/+$/, "") : s);
  return strip(a) === strip(b);
}
