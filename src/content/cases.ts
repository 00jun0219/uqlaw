// 해결사례와 의뢰인 후기.
// 기존 홈페이지(unqlaw.com) '윤익 소식'의 글을 요약한 것입니다. 요약 문구는 담당 변호사 확인이 필요합니다.
// 데이터베이스(DATABASE_URL)가 연결되면 이 파일 대신 관리자 화면에서 쓴 글을 읽습니다.
// 이 파일은 데이터베이스가 없을 때(GitHub Pages 목업, 로컬)와 처음 데이터베이스를 채울 때 씁니다.

export type CaseItem = {
  id: string;
  type: "case";
  field: string;
  /** 사건 이름. 카드 아래에 "분야 | 사건 이름"으로 보입니다. */
  title: string;
  result: string;
  /** 해결사례 페이지 본문 */
  body: string;
  steps: string[];
  /** 올린 날 (YYYY-MM-DD). 최근 글이 앞에 옵니다. */
  date: string;
  /** 메인 흐름 카드에 쓰는 제목과 한 줄 설명. 없으면 메인에 나오지 않습니다. */
  home?: { title: string; summary: string };
  /** 카드뉴스 사진 주소 */
  image?: string;
};

export type ReviewItem = {
  id: string;
  type: "review";
  field: string;
  /** 한 줄 인용. 따옴표 없이 적습니다(화면에서 붙입니다). */
  quote: string;
  body: string;
  /** 카드 아래 "분야 | 이 줄"로 보이는 사건 설명 */
  title: string;
  notes: string[];
  /** 담당 변호사 (예: "경규연 변호사") */
  author: string;
  date: string;
  /** 메인 흐름 카드에 보일지 */
  home?: boolean;
  /** 편지 사진 주소 */
  image?: string;
};

export type Item = CaseItem | ReviewItem;

/** 카드 아래 한 줄: "형사 | 스토킹처벌법 위반으로 기소된 사건" */
export function caption(item: Item) {
  return `${item.field} | ${item.title}`;
}

export const items: Item[] = [
  {
    id: "unjust-enrichment",
    type: "case",
    field: "민사",
    result: "추심금·이자 전액 회수",
    body: "파산 면책 뒤 누락된 채권자에게 강제집행을 당한 의뢰인. 청구이의 소송 1·2심에서 이긴 뒤에도 돌려받지 못한 돈을 부당이득반환 청구로 되찾았습니다.",
    steps: ["부당이득반환 청구 소장 접수", "이자까지 포함한 수정 합의안 제시", "합의금 지급 확인 후 소 취하"],
    title: "강제집행 채권자에 대한 부당이득반환청구 사건",
    date: "2022-09-21",
    home: {
      title: "강제집행 채권자를 상대로 한 부당이득반환청구 사건",
      summary: "1·2심 승소 뒤에도 돌려받지 못한 압류·추심금을 이자까지 합의금으로 돌려받았습니다.",
    },
  },
  {
    id: "stalking",
    type: "case",
    field: "형사",
    result: "공소기각 · 집행유예",
    body: "접근 금지 조치 뒤에도 피해자를 찾아가 스토킹처벌법 위반과 건조물침입으로 기소된 사건. 전과가 많아 구속될 위기였습니다.",
    steps: ["변호사가 대신 피해자와 합의 진행", "스토킹 부분 공소기각", "건조물침입 부분 집행유예"],
    title: "스토킹처벌법 위반으로 기소된 사건",
    date: "2022-09-19",
    home: {
      title: "스토킹처벌법 위반·건조물침입으로 기소된 사건",
      summary: "변호사가 의뢰인 대신 피해자와 합의를 진행해 스토킹 부분은 공소기각을 받았습니다.",
    },
  },
  {
    id: "appeal-damages",
    type: "case",
    field: "민사",
    result: "항소심에서 돈 지급받음",
    body: "서로 보험 가입과 물품 구입을 해 주기로 한 약속을 상대방이 지키지 않은 사건. 1심에서 증거 부족으로 패소한 뒤 항소심을 맡았습니다.",
    steps: ["패소한 1심 기록 재검토", "약속을 인정한 녹취록 강조", "화해권고결정으로 청구액 일부 지급"],
    title: "1심 패소 후 항소심에서 돈을 지급받은 손해배상 사건",
    date: "2022-09-19",
  },
  {
    id: "divorce-public-notice",
    type: "case",
    field: "가사",
    result: "공시송달 이혼 판결",
    body: "30여 년 전 미국 국적 배우자와 헤어졌지만 가족관계등록부에 혼인이 남아 있던 의뢰인. 혼인신고서도 배우자의 출입국 기록도 구할 수 없었습니다.",
    steps: ["공시송달 신청", "주변 지인 진술서 제출", "소재불명확인서 제출"],
    title: "미국 국적 배우자와의 공시송달 이혼 사건",
    date: "2022-09-19",
  },
  {
    id: "divorce-property",
    type: "case",
    field: "가사",
    result: "위자료·재산분할 6억 원",
    body: "폭언·폭행과 잦은 유흥업소 출입, 자녀에 대한 가정폭력으로 이혼을 결심한 의뢰인. 남편은 임대차보증금을 분할 대상에서 빼야 한다고 주장했습니다.",
    steps: ["청구액을 웃도는 6억 원 지급", "친권·양육권자 지정", "양육비 월 300만 원 조정"],
    title: "가정폭력 남편을 상대로 한 이혼·재산분할 사건",
    date: "2022-06-03",
    home: {
      title: "가정폭력 남편을 상대로 한 이혼·재산분할 조정 사건",
      summary: "청구액을 웃도는 6억 원을 지급받고 친권·양육권과 양육비 월 300만 원을 정했습니다.",
    },
  },
  {
    id: "deepfake",
    type: "case",
    field: "형사",
    result: "불송치(혐의없음)",
    body: "미성년자인 의뢰인이 편집 앱으로 친구들 사진을 합성했다가 삭제했지만, 휴지통에서 발견되어 경찰 조사를 받게 된 사건입니다.",
    steps: ["수사기관 조사 여러 차례 동석", "디지털포렌식 과정 참관", "유리한 정상 자료 확보"],
    title: "딥페이크 허위영상물 편집·반포 혐의 사건",
    date: "2022-03-16",
    home: {
      title: "딥페이크 허위영상물 편집·반포 혐의 사건",
      summary: "경찰 조사에 여러 차례 동석하고 디지털포렌식 과정도 참관했습니다.",
    },
  },
  {
    id: "letter-bail",
    type: "review",
    field: "형사",
    quote: "자기일처럼 밤낮 가리지 않고 뛰어 다니시는 그 열정",
    body: "솔직히 저는 이번 사건을 통하여 변호사님들에 대한 오해와 편견이 완전히 바뀌었습니다. (…) 변호사님께서는 정말 인간적으로 자기일처럼 밤낮 가리지 않고 뛰어 다니시는 그 열정때문에 좋은 결과가 나오게 된 것을 감사합니다.",
    notes: ["구속 중 보석 청구 인용", "불구속 상태에서 재판", "경규연 변호사 담당"],
    title: "구속 수감 중이던 의뢰인이 보내온 감사 편지",
    author: "경규연 변호사",
    date: "2022-06-03",
    home: true,
  },
  {
    id: "letter-prison",
    type: "review",
    field: "형사",
    quote: "공감해주시며 위로해주신게 너무 와닿고 힘이 되었습니다",
    body: "1년 정도 되는 시간동안 신경써주시고 적극적으로 임해주시고, 동생 같이 생각해주신 변호사님께 정말 감사할 따름입니다. (…) 남일 이야기하듯 말씀하시는게 아니라 공감해주시며 위로해주신게 너무 와닿고 힘이 되었습니다.",
    notes: ["교도소에서 온 편지", "약 1년간 변호", "한경희 변호사 담당"],
    title: "수감 중인 의뢰인이 교도소에서 보내온 감사 편지",
    author: "한경희 변호사",
    date: "2022-06-03",
    home: true,
  },
];

export const caseItems = items.filter((i): i is CaseItem => i.type === "case");
export const reviewItems = items.filter((i): i is ReviewItem => i.type === "review");
