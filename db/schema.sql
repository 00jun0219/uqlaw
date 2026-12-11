-- 윤익 법률사무소 홈페이지 데이터베이스 (Postgres / Neon)
-- 처음 한 번 `npm run db:setup` 으로 만듭니다. 여러 번 실행해도 안전합니다.

-- 관리자 계정. role: lawyer(변호사, 모든 권한) / staff(직원, 글은 변호사 확인 후 공개)
create table if not exists accounts (
  id serial primary key,
  username text not null unique,
  name text not null,
  role text not null check (role in ('lawyer', 'staff')),
  password_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 로그인 상태. 쿠키에는 무작위 값만 두고, 여기에는 그 값의 해시만 저장합니다.
create table if not exists sessions (
  token_hash text primary key,
  account_id integer not null references accounts(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_account on sessions(account_id);

-- 로그인 실패 횟수 (같은 곳에서 계속 틀리면 잠시 막습니다)
create table if not exists login_attempts (
  key text primary key,
  count integer not null,
  first_at timestamptz not null
);

-- 칼럼·해결사례·의뢰인 후기
--   status: published(공개) / pending(변호사 확인 대기) / draft(임시저장) / hidden(숨김)
--   후기: title = 한 줄 인용, summary = 어떤 사건이었는지 한 줄, steps = 덧붙임
--   해결사례: title = 사건 이름, body = 사건 요약, steps = 이렇게 해결했어요
create table if not exists posts (
  id text primary key,
  seq bigserial,
  kind text not null check (kind in ('column', 'case', 'review')),
  status text not null check (status in ('published', 'pending', 'draft', 'hidden')),
  field text not null default '',
  author text not null default '',
  title text not null default '',
  summary text not null default '',
  body text not null default '',
  result text not null default '',
  steps jsonb not null default '[]',
  href text not null default '',
  image text not null default '',
  home boolean not null default false,
  home_title text not null default '',
  home_summary text not null default '',
  home_rank integer not null default 0,
  date date not null default current_date,
  created_by integer references accounts(id) on delete set null,
  updated_by integer references accounts(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_kind_status on posts(kind, status);
