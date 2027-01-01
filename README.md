# 오늘의 고전

오늘의 기분과 공기에 맞는 외국 고전소설 한 권을 추천해주는 모바일 우선 웹앱입니다. 8개의 짧은 질문에 답하면 메인 추천 1권과 함께 어울리는 책 2권을 보여줍니다.

## 로컬 실행 방법

```bash
npm install
npm run dev
```

빌드 확인:

```bash
npm run build
npm run preview
```

## 환경변수 설정

`.env.example`을 참고해 `.env`를 만듭니다.

```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
VITE_ADMIN_USER_ID=00000000-0000-0000-0000-000000000000
```

Supabase를 아직 연결하지 않아도 추천 기능은 동작합니다. 이 경우 독후감 저장과 관리자 로그인만 비활성 상태로 보입니다.

## Supabase 테이블 생성 SQL

Supabase SQL Editor에서 실행합니다.

```sql
create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  book_id text not null unique,
  review_text text,
  is_locked boolean default true,
  updated_at timestamp with time zone default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create or replace function public.set_reviews_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_reviews_updated_at on public.reviews;

create trigger set_reviews_updated_at
before update on public.reviews
for each row
execute function public.set_reviews_updated_at();
```

## RLS 정책 설정 SQL

관리자는 Supabase Auth 사용자의 UID로 판별합니다. 아래 SQL의 `YOUR_ADMIN_USER_ID`를 실제 관리자 UID로 바꿔 실행하세요.

```sql
alter table public.reviews enable row level security;

drop policy if exists "Anyone can read reviews" on public.reviews;
drop policy if exists "Only admin can insert reviews" on public.reviews;
drop policy if exists "Only admin can update reviews" on public.reviews;
drop policy if exists "Only admin can delete reviews" on public.reviews;

create policy "Anyone can read reviews"
on public.reviews
for select
using (true);

create policy "Only admin can insert reviews"
on public.reviews
for insert
with check (
  auth.uid() = 'YOUR_ADMIN_USER_ID'::uuid
  and updated_by = auth.uid()
);

create policy "Only admin can update reviews"
on public.reviews
for update
using (auth.uid() = 'YOUR_ADMIN_USER_ID'::uuid)
with check (
  auth.uid() = 'YOUR_ADMIN_USER_ID'::uuid
  and updated_by = auth.uid()
);

create policy "Only admin can delete reviews"
on public.reviews
for delete
using (auth.uid() = 'YOUR_ADMIN_USER_ID'::uuid);
```

## 관리자 계정 설정 방법

1. Supabase Dashboard에서 Authentication을 엽니다.
2. 관리자 계정을 생성하거나 초대합니다.
3. 해당 계정에 비밀번호를 설정합니다.
4. Users 화면에서 해당 계정의 UID를 확인합니다.
5. 앱의 `.env`에 `VITE_ADMIN_USER_ID=관리자_UID`를 둡니다.

클라이언트 UI에서도 관리자 UID를 확인하지만, 실제 작성·수정·삭제 권한은 위 RLS 정책이 통제합니다.

### 관리자 로그인이 안 될 때

- 보기용 비밀번호 `2325`는 독후감 열람에만 사용합니다. 작성하려면 Supabase Authentication에 등록한 계정의 이메일과 해당 계정의 비밀번호가 필요합니다.
- `이메일 또는 비밀번호가 올바르지 않습니다`: Authentication > Users에서 계정 존재 여부를 확인합니다. 비밀번호를 모르면 해당 사용자의 비밀번호 재설정 절차를 진행합니다.
- `이메일 인증이 완료되지 않았습니다`: 가입/초대 메일의 인증을 완료합니다. 초대 계정은 비밀번호도 설정해야 합니다.
- `로그인은 성공했지만 독후감 작성 계정이 아닙니다`: Authentication > Users의 작성 계정 UID와 GitHub 저장소 Secret `VITE_ADMIN_USER_ID`를 비교합니다. 이전 `VITE_ADMIN_EMAIL` 설정은 사용하지 않습니다.
- `작성 계정 설정이 완료되지 않았습니다`: `VITE_ADMIN_USER_ID`에 예시 값이 아닌 실제 작성 계정 UID를 넣습니다.
- GitHub Pages에서는 로컬 `.env` 변경이 반영되지 않습니다. GitHub Secret을 변경한 뒤 Actions의 `Deploy to GitHub Pages`를 다시 실행해야 합니다. 로컬에서는 `.env` 변경 후 개발 서버를 재시작합니다.
- 로그인 후 작성 화면은 보이는데 저장이 실패하면 위 RLS 정책의 UID도 같은 작성 계정 UID인지 확인합니다.

### 비밀번호 재설정

1. Supabase Authentication > URL Configuration에서 Site URL을 `https://seoheyseo-afk.github.io/today-classic/`로 설정합니다.
2. Redirect URLs에 `https://seoheyseo-afk.github.io/today-classic/?reset-password=1`을 추가합니다. 로컬 테스트 시에는 개발 서버의 같은 경로도 허용합니다.
3. 앱 첫 화면의 `작성 계정 비밀번호 재설정` 또는 관리자 로그인 아래의 `비밀번호를 잊으셨나요?`를 누릅니다.
4. 작성 계정 이메일을 입력하고 재설정 메일을 요청합니다. 가장 최근 메일의 링크를 열어 새 비밀번호를 두 번 입력한 뒤 저장합니다.

재설정 메일을 받은 브라우저에서 바로 새 비밀번호를 입력할 수 있습니다. 추천 질문에 먼저 답할 필요는 없습니다. 유효한 작성 계정 세션이 있어야 비밀번호를 바꿀 수 있으며, 관리자 UID와 독후감 RLS 정책은 바꾸지 않습니다.

등록되지 않은 이메일도 요청 성공으로 표시될 수 있습니다. 메일이 오지 않으면 주소와 스팸함을 확인하세요. 발송 제한이나 발송 권한 오류가 표시되면 Authentication의 메일/SMTP 설정을 확인합니다. `localhost` 또는 다른 사이트가 열리면 URL Configuration과 재설정 메일 템플릿의 링크를 확인한 뒤 새 메일을 요청합니다.

구현 참고: [Supabase 비밀번호 재설정](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail), [리디렉션 URL 설정](https://supabase.com/docs/guides/auth/redirect-urls).

## GitHub Pages 배포 방법

이 프로젝트는 GitHub Pages 배포를 위해 `vite.config.ts`에 `base: "./"`가 설정되어 있습니다. `.github/workflows/deploy.yml`도 포함되어 있습니다.

1. 이 폴더 내용을 GitHub 저장소 루트로 올립니다.
2. GitHub 저장소 Settings > Pages에서 Source를 `GitHub Actions`로 설정합니다.
3. 저장소 Secrets에 Supabase 환경변수를 등록합니다.
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_USER_ID`
4. Secrets를 추가한 뒤 Actions에서 workflow를 다시 실행하면 독후감 기능이 연결된 빌드가 배포됩니다.

## 독후감 기능

- 독후감은 `reviews` 테이블에 책마다 하나씩 저장됩니다.
- 결과 화면에는 독후감 카드가 항상 표시됩니다.
- 독후감이 없으면 `아직 작성하지 않았습니다.`를 표시합니다.
- 독후감이 있으면 기본적으로 잠긴 상태이며, 보기용 비밀번호는 `2325`입니다.
- 힌트는 `힌트 보기`를 눌렀을 때만 표시됩니다.
- 보기용 비밀번호는 형식적 잠금입니다. 실제 작성·수정·삭제 권한은 Supabase Auth와 RLS가 통제합니다.
- 관리자 로그인 상태에서만 textarea 작성 UI와 저장/삭제 버튼이 표시됩니다.

## 추천 로직

- 질문 답변은 현재 화면을 이용하는 동안만 유지하며, 다시 접속하거나 새로고침하면 빈 답변으로 시작합니다. 이전 버전이 저장한 답변도 접속 시 삭제합니다.
- 브라우저 뒤로가기로 캐시된 페이지에 돌아와도 처음 화면부터 새로 시작합니다. 이용 중 `답변 수정`과 질문의 이전/다음 이동에서는 현재 답변을 유지합니다.
- `src/data/questions.ts`의 답변 태그와 `src/data/books.ts`의 책 태그를 비교해 점수를 계산합니다.
- 독서 밀도, 로맨스 선호, 관계 선호는 책의 난이도·속도·로맨스 수치에도 반영합니다.
- 같은 답변이어도 날짜 기반 시드로 상위 후보 안에서 조금씩 다르게 고릅니다.
- 최근 추천 기록은 localStorage에 저장합니다.
- 최근 3일 안 추천된 책은 크게, 7일 안 추천된 책은 중간, 30일 안 추천된 책은 약하게 감점합니다.

## 주요 파일

- `src/data/books.ts`: 100권 책 데이터
- `src/data/questions.ts`: 8개 질문과 선택지 태그
- `src/lib/recommend.ts`: 추천 점수 계산과 최근 추천 기록
- `src/lib/supabase.ts`: Supabase 클라이언트와 관리자 판별
- `src/components`: 시작, 질문, 결과, 독후감 화면 컴포넌트
