-- ShopEasy V5.8.8 — per-user profile fields + isolated cloud state
-- Run AFTER V5.8.5 and V5.8.6 SQL files.

alter table public.profiles add column if not exists dob date;
alter table public.profiles add column if not exists gender text;
alter table public.profiles add column if not exists address text;
alter table public.profiles add column if not exists city text;
alter table public.profiles add column if not exists state text;
alter table public.profiles add column if not exists pin_code text;
alter table public.profiles add column if not exists landmark text;

grant update (full_name, phone, avatar_url, dob, gender, address, city, state, pin_code, landmark, updated_at) on public.profiles to authenticated;

-- Replace old demo-open policies with authenticated per-owner policies.
drop policy if exists "demo app state read" on public.demo_app_state;
drop policy if exists "demo app state insert" on public.demo_app_state;
drop policy if exists "demo app state update" on public.demo_app_state;
drop policy if exists "demo app state delete" on public.demo_app_state;
drop policy if exists "user state read own" on public.demo_app_state;
drop policy if exists "user state insert own" on public.demo_app_state;
drop policy if exists "user state update own" on public.demo_app_state;
drop policy if exists "user state delete own" on public.demo_app_state;

create policy "user state read own" on public.demo_app_state
for select to authenticated using (
  owner_key = auth.uid()::text OR exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')
);
create policy "user state insert own" on public.demo_app_state
for insert to authenticated with check (owner_key = auth.uid()::text);
create policy "user state update own" on public.demo_app_state
for update to authenticated using (owner_key = auth.uid()::text) with check (owner_key = auth.uid()::text);
create policy "user state delete own" on public.demo_app_state
for delete to authenticated using (owner_key = auth.uid()::text);

notify pgrst, 'reload schema';
