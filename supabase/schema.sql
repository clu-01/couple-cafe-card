-- ============================================================
-- Maison de Nous (Couple Cafe Stamp Card) - Phase 2 Supabase Schema
-- 請將以下 SQL 整段貼到 Supabase Dashboard -> SQL Editor 並點擊 Run
-- ============================================================

create table if not exists public.couple_notebooks (
  room_code text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- 啟用 Row Level Security (RLS)
alter table public.couple_notebooks enable row level security;

-- 允許知道私密房間代碼的雙人用戶讀寫自己的卡冊
-- (Phase 2 免註冊測試版；若未來升級正式帳號登入可再改為 auth.uid() 驗證)
drop policy if exists "Allow anon read couple_notebooks" on public.couple_notebooks;
create policy "Allow anon read couple_notebooks"
  on public.couple_notebooks
  for select
  using (true);

drop policy if exists "Allow anon insert couple_notebooks" on public.couple_notebooks;
create policy "Allow anon insert couple_notebooks"
  on public.couple_notebooks
  for insert
  with check (true);

drop policy if exists "Allow anon update couple_notebooks" on public.couple_notebooks;
create policy "Allow anon update couple_notebooks"
  on public.couple_notebooks
  for update
  using (true)
  with check (true);

-- 開啟 Supabase Realtime 即時推送
alter publication supabase_realtime add table public.couple_notebooks;
