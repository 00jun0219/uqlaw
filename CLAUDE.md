@AGENTS.md

# 윤익 법률사무소 홈페이지 — 작업 인계

윤익 법률사무소(UNIQUE LAW) 홈페이지 리뉴얼. Claude Design 시안을 Next.js로 옮긴 사이트입니다.
사용자는 한국어로 대화하고, 개발 용어보다 쉬운 말을 선호합니다. 답변·커밋 메시지·코드 주석은 한국어로 씁니다.

## 위치

| 무엇 | 어디 |
| --- | --- |
| 코드 (이 저장소) | `C:\Users\admin\uqlaw` |
| GitHub | https://github.com/00jun0219/uqlaw (공개, 기본 브랜치 `main`) |
| 목업 사이트 | https://00jun0219.github.io/uqlaw/ (GitHub Pages, `main`에 올리면 자동 배포) |
| 시안 원본 | `G:\내 드라이브\윤익홈페이지\홈페이지 리뉴얼 시안\시안 원본\*.dc.html` (Main-v3, About, Lawyers, Practice-C, Cases, Columns, Location, Admin, Admin-Write) |
| 시안 설명 | `G:\내 드라이브\윤익홈페이지\홈페이지 리뉴얼 시안\00 읽어보기.md` (디자인 기준, 확정 내용, 미정 사항) |
| 시안 Claude Design 아티팩트 | slug `ab02f786-f48f-4f92-8cd3-dd465586298a` |
| 사진 원본 | `G:\내 드라이브\윤익홈페이지\` (공간사진·프로필 사진 zip 등, 약 1.5GB) |

드라이브 폴더는 동기화 폴더라 코드를 두지 않습니다. 코드는 항상 `C:\Users\admin\uqlaw`에서 고칩니다.

## 구조

- Next.js 16.5 App Router, TypeScript, Tailwind 없음, 일반 CSS. `next.config.ts`의 `cacheComponents`·`partialPrefetching`은 켜 둡니다.
- **내용은 `src/content/`에 있습니다.** `site.ts`(연락처·메뉴·지도), `lawyers.ts`, `practice.ts`, `cases.ts`, `columns.ts`. 글을 고칠 때는 화면 코드를 건드리지 않습니다.
  - 해결사례·후기·칼럼은 `DATABASE_URL`이 있으면 데이터베이스(관리자 화면에서 쓴 글)를, 없으면 `cases.ts`·`columns.ts`를 읽습니다. 읽는 곳은 `src/lib/content.ts`(`getPublished()`, `"use cache"` + `cacheTag("posts")`, 저장 시 `updateTag`). 목업 빌드는 이것을 `content-static.ts`로 바꿔 끼웁니다.
- 홈페이지 화면은 `src/app/(site)/` 안(공통 머리말·꼬리말은 `(site)/layout.tsx`), 관리자 화면은 `src/app/admin/`(머리말 없음).
- 화면: `/`, `/about`, `/lawyers`(+ `/lawyers/han`, `kwak`, `choi`, `kim`), `/practice`(+ `criminal`, `family`, `school`, `ip`, `corporate`), `/cases`, `/cases/reviews`, `/columns`(+ `/columns/[id]` 홈페이지 안에서 쓴 칼럼 본문), `/location`, `/admin`.
  - 변호사·업무분야 하위 페이지는 `[slug]` 동적 경로가 아니라 **고정 폴더**입니다(동적 경로는 cacheComponents에서 이동이 느려진다는 경고가 나서 바꿨습니다). 새로 추가할 때는 `src/app/(site)/lawyers/kim/page.tsx`처럼 폴더를 복사하고 slug만 바꿉니다.
  - 첫 번째 변호사(경규연)와 첫 번째 분야(민사)는 `/lawyers`, `/practice` 자체가 그 페이지입니다.
- 공통 부품: `src/components/` (Header, FloatBar, Footer, ConsultForm, 탭들, LawyerProfile, PracticeDetail, Faq, ColumnList). 관리자 부품은 `src/components/admin/`.
- 관리자: `src/lib/admin/`(auth 로그인·세션, actions 저장 동작, posts 목록 조회), DB 표는 `db/schema.sql`, 준비는 `npm run db:setup`(`scripts/db-setup.mjs`). Postgres 드라이버는 `postgres`(prepare:false), 사진은 `@vercel/blob` 클라이언트 업로드(`/admin/upload`). 자세한 건 README "관리자 화면".
- 스타일: `src/styles/` 화면별 파일. 클래스 접두어로 구분: 메인 `v-`, 소개 `ab-`, 구성원 `l-`, 업무분야 탭 `p-`·본문 `d-`, 사례 `c-`, 칼럼 `q-`, 오시는 길 `lo-`, 관리자 `ad-`·미리보기 `pv-`. 공통 값은 `base.css` 맨 위.
- 글꼴: 제목 "Unq Serif"(고운바탕 + 한자용 Noto Serif KR, `src/fonts/`), 본문 Pretendard(npm), 소개 페이지 영문 Cormorant Garamond(next/font).
- 사진: `public/images/` (hero, lawyers 900×1200, office).

## 빌드 두 가지

- **일반(로컬·나중의 Vercel)**: `npm run dev`, `npm run build`. 서버 기능(상담 양식) 포함.
- **목업(GitHub Pages)**: `npm run build:pages`(관리자 화면·칼럼 본문 폴더를 잠시 `.pages-aside/`로 빼고 빌드). `GITHUB_PAGES=true`일 때만 `next.config.ts`가 정적 내보내기로 바뀝니다. `/uqlaw` 하위 경로, 이미지 로더 `src/lib/image-loader.ts`, 상담 양식 대신 `ConsultFormStatic.tsx`(Turbopack 별칭), 검색 차단(noindex + 배포 단계에서 robots.txt). 워크플로: `.github/workflows/pages.yml`.
- public 파일을 인라인 스타일 등에서 직접 쓸 때는 `asset()`(`src/lib/asset.ts`)으로 감싸야 목업에서 경로가 맞습니다. 주소 비교는 `samePath()`(목업은 주소 끝에 `/`가 붙음).

작업 후 확인 순서: `npx eslint` → `npx tsc --noEmit` → `npm run build`. 목업 빌드까지 확인하려면 PowerShell에서
`$env:PAGES_BASE_PATH='/uqlaw'; npm run build:pages` (끝나면 `out` 폴더 삭제). 그 뒤 `npx tsc`가 경로 타입 오류를 내면 `npx next typegen`을 한 번 돌립니다.

## 이 PC에서 주의할 점

- `gh` CLI가 없습니다. 배포 상태는 `curl https://api.github.com/repos/00jun0219/uqlaw/actions/runs?per_page=1`로 봅니다(공개 저장소라 로그인 없이 됨).
- `git push`는 Git Credential Manager 로그인이 저장되어 있어 바로 됩니다. 막히면 로그인 창이 뜬 것이니 사용자에게 로그인을 부탁합니다.
- Git Bash는 `/uqlaw` 같은 값을 Windows 경로로 바꿔 버립니다. 목업 빌드는 PowerShell로 합니다.
- Windows에서 목업 빌드하면 `__next.*.txt` 파일이 하위 폴더로 잘못 저장됩니다(Next.js 경로 구분자 문제). GitHub Actions(Linux)에서는 정상이라 무시해도 됩니다.
- 미리보기 서버 설정은 `G:\내 드라이브\윤익홈페이지\.claude\launch.json`의 `uqlaw`(포트 3210)입니다.
- 사진 편집은 힉스필드(Higgsfield) 연결을 씁니다. 배경만 바꿀 때는 `seedream_5_5` 모델, 결과는 sharp로 900×1200에 맞춰 자릅니다(김웅수 변호사 사진을 이렇게 만들었습니다).

## 지금까지 한 것

- 시안 7개 화면 구현, PC·모바일 확인, 공통 머리말·상담 바·꼬리말·모바일 메뉴.
- 구글 지도 실제 삽입(검색어 "윤익 법률사무소 서울 송파구 법원로 92").
- 시안 메모 반영: 관련 사례 없는 분야는 그 칸 숨김, 후기 2개면 2열, 실제 데이터만, 쪽 번호는 2쪽 이상일 때만.
- 상담 예약 양식: 입력 검증 + Resend 메일 전송. 환경 변수(`RESEND_API_KEY`, `CONSULT_TO_EMAIL`, `CONSULT_FROM_EMAIL`)가 없으면 버튼이 꺼지고 전화 안내가 나옵니다. **실제 메일 전송은 아직 시험 안 함.**
- GitHub Pages 목업 배포.
- 김웅수 파트너 변호사 추가(5번째). 메인 구성원 칸은 넓은 화면 5명, 중간 3명, 모바일 2명씩. "변호사 N인" 문구는 인원수 자동 반영. 세 번째 목록 제목은 `actsLabel`로 바꿀 수 있음(김웅수: "주요 업무").

- 관리자 화면(시안 Admin·Admin-Write): 로그인(변호사/직원 계정), 칼럼·해결사례·후기 글쓰기·미리보기·사진·공개 설정, 계정 관리. 사용자 결정으로 Vercel + Neon + Vercel Blob 방식. 로컬 Postgres로 로그인→게시→홈페이지 반영, 직원 글 확인 대기→승인, 계정 끄기까지 시험함. **실제 Neon·Blob 연결과 사진 업로드는 Vercel 이전 후 시험 필요.** 상담 신청은 DB에 저장하지 않음(메일만).

## 사용자가 정해 줘야 하는 것

- 카카오톡 채널·인스타그램 주소 (`site.ts`의 `kakao`, `instagram`; 비어 있으면 카톡은 상담 양식으로, 인스타 버튼은 숨김)
- 상담 접수 메일을 받을 주소, 개인정보 보유 기간 문구(지금은 임시 문구)
- 업무분야 소개·자주 묻는 질문 문구는 시안 예시 그대로 → 변호사 검토 필요
- 김웅수 변호사 소개 첫 문단(프로필 PDF를 이어 붙여 씀) 본인 확인, "現 김웅수 법률사무소 대표변호사" 표기 여부(지금은 뺌)
- 칼럼이 옛 홈페이지 주소(`unqlaw.com/?p=…`)로 연결됨 → 도메인 옮기기 전에 본문을 새 사이트로 가져와야 함
- 꼬리말 이용약관·개인정보처리방침·면책공고 페이지 없음, 브라우저 탭 아이콘(`src/app/icon.svg`) 임시
- 최우준 변호사는 시안대로 메인(`choi.jpg`)과 구성원 페이지(`choi-front.jpg`) 사진이 다름
- 해결사례 카드는 상세 화면이 없어 아직 눌리지 않음

## 다음 단계 후보

1. **Vercel로 옮기기** (사용자 결정: 목업은 GitHub Pages, 나중에 Vercel). 상업용이라 Vercel 유료 요금제가 필요하다고 안내함. 순서는 README "목업 배포" 절 참고: Vercel 연결 → 환경 변수 → 도메인(unqlaw.com) → GitHub Pages 끄고 `pages.yml` 삭제.
2. Vercel 이전 후 관리자 화면 준비: Neon·Blob 연결 → `npm run db:setup` → 첫 계정 로그인(README "관리자 화면 준비").
3. 옛 주소 → 새 주소 넘기기(redirect), sitemap, 정책 페이지.
