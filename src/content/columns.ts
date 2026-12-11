// 칼럼. 기존 홈페이지에 올라온 경규연 변호사 칼럼 5편입니다.
// 지금은 기존 홈페이지 글 주소로 연결합니다. 도메인을 새 사이트로 옮기기 전에 본문을 새 사이트로 가져와야 합니다.
// 데이터베이스(DATABASE_URL)가 연결되면 이 파일 대신 관리자 화면에서 쓴 글을 읽습니다.

export type Column = {
  id: string;
  field: string;
  author: string;
  /** 정렬에만 쓰고 화면에는 표시하지 않습니다. (YYYY-MM-DD) */
  date: string;
  /** 블로그 등 다른 곳에 있는 글이면 그 주소. 없으면 /columns/아이디 에서 본문을 보여 줍니다. */
  href?: string;
  title: string;
  summary: string;
  /** 본문 (간단한 표시: ## 제목, **굵게**, > 인용, - 목록, [글자](주소), ![설명](사진 주소)) */
  body?: string;
  /** 대표 사진 주소 */
  image?: string;
  /** 메인 페이지 칼럼 자리. 1 = 큰 카드, 2·3 = 작은 카드 */
  home?: 1 | 2 | 3;
};

export const columns: Column[] = [
  {
    id: "glory-drugs",
    field: "형사",
    author: "경규연 변호사",
    date: "2023-04-11",
    href: "http://unqlaw.com/?p=1572",
    title: "더 글로리 이사라의 시간을 돌릴 수 있다면",
    summary:
      "드라마 속 이사라는 마약 중독자입니다. 마약류가 무엇이고 왜 중독에서 벗어나기 어려운지, 의존성·내성·금단증상을 중심으로 살펴봅니다.",
  },
  {
    id: "crash-course",
    field: "아동",
    home: 2,
    author: "경규연 변호사",
    date: "2023-02-14",
    href: "http://unqlaw.com/?p=1560",
    title: "일타 스캔들 선재네 집이 위험한 이유",
    summary:
      "입시에 집착하는 엄마와 그 뜻대로 공부하는 선재. 아동의 복지를 보장하는 아동복지법의 눈으로 선재네 집을 들여다봅니다.",
  },
  {
    id: "speech",
    field: "학교폭력",
    author: "경규연 변호사",
    date: "2023-02-14",
    href: "http://unqlaw.com/?p=1554",
    title: "양아치의 스피치 학교폭력 해결법 3가지",
    summary:
      "웹툰 〈양아치의 스피치〉에서 찾은, 학교폭력을 포함한 갈등을 푸는 데 도움이 되는 방법 3가지를 나눕니다.",
  },
  {
    id: "interest-of-love",
    field: "기업",
    home: 3,
    author: "경규연 변호사",
    date: "2023-01-18",
    href: "http://unqlaw.com/?p=1549",
    title: "사랑의 이해 은행 회장님이 위기를 기회로 만드는 방법",
    summary:
      "드라마 속 KCU 은행 영포점에서 벌어진 성희롱과 괴롭힘. ESG 경영을 내건 회장님께 드리는 조언입니다.",
  },
  {
    id: "glory-school",
    field: "학교폭력",
    home: 1,
    author: "경규연 변호사",
    date: "2023-01-04",
    href: "http://unqlaw.com/?p=1544",
    title: "더 글로리 송혜교에게 필요한 3가지",
    summary:
      "문동은은 학교에 알리고 경찰에 신고했지만 아무도 돕지 않았습니다. 주변 학생들의 도움을 비롯해 문동은에게 필요했던 3가지를 짚어 봅니다.",
  },
];
