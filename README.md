# 윤익 법률사무소 홈페이지

윤익 법률사무소(UNIQUE LAW) 홈페이지 리뉴얼 코드입니다. Claude Design으로 만든 시안을 Next.js로 옮겼습니다.

## 화면

| 주소 | 내용 |
| --- | --- |
| `/` | 메인 (히어로, 구성원, 업무분야, 해결사례·후기, 칼럼, 오시는 길·상담 예약) |
| `/about` | 윤익 소개 |
| `/lawyers`, `/lawyers/han` 등 | 구성원 (변호사별 약력) |
| `/practice`, `/practice/criminal` 등 | 업무분야 (분야별 소개, 자주 묻는 질문, 관련 사례) |
| `/cases`, `/cases/reviews` | 해결사례, 의뢰인 후기 |
| `/columns` | 칼럼 (분야 선택, 검색) |
| `/location` | 오시는 길 |

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # 배포용 빌드
npm run lint
```

## 목업 배포 (GitHub Pages)

지금은 확인용 목업을 GitHub Pages에 올려 둡니다: https://00jun0219.github.io/uqlaw/

- `main`에 올리면 `.github/workflows/pages.yml`이 자동으로 빌드해 배포합니다.
- 목업 빌드는 `GITHUB_PAGES=true`일 때만 정적 사이트 설정으로 바뀝니다(`next.config.ts`). 로컬과 Vercel 빌드에는 영향이 없습니다.
- 목업에서는 상담 예약 양식 대신 전화 안내가 나오고, 검색엔진에 나오지 않게 막혀 있습니다.

**Vercel로 옮길 때:** Vercel에 저장소를 연결하고 환경 변수(상담 양식)와 도메인을 넣은 뒤, GitHub 저장소 Settings → Pages를 끄고 `.github/workflows/pages.yml`을 지웁니다. 코드는 고치지 않아도 됩니다.

## 내용 고치기

글과 정보는 모두 `src/content/` 안에 있습니다. 화면 코드를 건드리지 않고 이 파일들만 고치면 됩니다.

| 파일 | 내용 |
| --- | --- |
| `site.ts` | 전화번호, 주소, 상담 시간, 블로그·카카오톡·인스타그램 주소, 메뉴 |
| `lawyers.ts` | 변호사 약력 |
| `practice.ts` | 업무분야 소개, 자주 묻는 질문, 관련 사례 |
| `cases.ts` | 해결사례, 의뢰인 후기 |
| `columns.ts` | 칼럼 목록 |

- 변호사나 업무분야를 새로 넣을 때는 내용 파일에 추가한 뒤, `src/app/lawyers/han/page.tsx`(또는 `src/app/practice/criminal/page.tsx`)처럼 같은 모양의 폴더를 하나 더 만듭니다.
- 사진은 `public/images/`에 있습니다. 같은 이름으로 바꿔 넣으면 그대로 반영됩니다.
- 스타일은 `src/styles/`에 화면별로 나뉘어 있습니다. 색·글꼴 같은 공통 값은 `base.css` 맨 위에 있습니다.

## 상담 예약 양식

메인 화면의 상담 예약 양식은 접수 내용을 이메일로 보냅니다. 메일 전송에는 [Resend](https://resend.com)를 쓰며, 아래 환경 변수를 넣어야 작동합니다. 값이 없으면 양식 대신 "전화로 예약해 주세요" 안내가 나옵니다.

| 환경 변수 | 설명 |
| --- | --- |
| `RESEND_API_KEY` | Resend API 키 |
| `CONSULT_TO_EMAIL` | 접수 메일을 받을 주소 (쉼표로 여러 개) |
| `CONSULT_FROM_EMAIL` | 보내는 주소. 도메인 인증 전에는 비워 두면 Resend 시험용 주소로 보냅니다 |

로컬에서는 `.env.local` 파일에, 배포 환경에서는 호스팅 서비스의 환경 변수 설정에 넣습니다.

## 아직 정해지지 않은 것

- 카카오톡 채널, 인스타그램 주소 (`site.ts`의 `kakao`, `instagram`). 비어 있는 동안 카톡상담 버튼은 상담 예약 양식으로 가고, 인스타 버튼은 숨겨집니다.
- 칼럼은 지금 옛 홈페이지 글 주소(`unqlaw.com/?p=…`)로 연결됩니다. 도메인을 새 사이트로 옮기기 전에 본문을 가져와야 합니다.
- 업무분야 소개 문구와 자주 묻는 질문 답변은 예시입니다. 게시 전 변호사 검토가 필요합니다.
- 개인정보 수집·이용 안내의 보유 기간 문구, 꼬리말의 이용약관·개인정보처리방침·면책공고 페이지.
- 브라우저 탭 아이콘(`src/app/icon.svg`)은 임시입니다.
- 관리자 화면(글 쓰기), 데이터베이스, 배포, 옛 주소에서 새 주소로 넘기기는 다음 단계입니다.
