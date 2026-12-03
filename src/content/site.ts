// 사무소 기본 정보. 전화번호·주소 등이 바뀌면 이 파일만 고치면 됩니다.

export const site = {
  name: "윤익 법률사무소",
  nameEn: "UNIQUE LAW",
  url: "https://unqlaw.com",
  description:
    "역량 있는 전문가들이 모여 차별화된 법률서비스를 제공합니다. 서울 송파구 문정동, 서울동부지방법원 맞은편.",
  tel: "02-6951-4100",
  fax: "02-6951-4400",
  email: "unq@unqlaw.com",
  address1: "서울 송파구 법원로 92, 6층 608호",
  address2: "(문정동, 파트너스1)",
  hours: "평일 09:30–18:00",
  representative: "대표변호사 · 광고책임변호사 경규연",
  bizNo: "522-32-00613",
  blog: "https://blog.naver.com/unqlaw",
  // 아직 주소를 받지 못했습니다. 값이 없으면 카톡상담은 상담 예약 양식으로 가고, 인스타 버튼은 숨깁니다.
  kakao: null as string | null,
  instagram: null as string | null,
  mapQuery: "윤익 법률사무소 서울 송파구 법원로 92",
} as const;

export const address = `${site.address1} ${site.address2}`;

export const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`;
export const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&z=17&hl=ko&output=embed`;

export const nav = [
  { href: "/about", label: "윤익 소개" },
  { href: "/lawyers", label: "구성원" },
  { href: "/practice", label: "업무분야" },
  { href: "/cases", label: "해결사례·후기" },
  { href: "/columns", label: "칼럼" },
  { href: "/location", label: "오시는 길" },
] as const;

export const consultFields = [
  "민사",
  "형사",
  "가사·상속",
  "학교폭력",
  "지재권·엔터",
  "기업·노무",
] as const;
