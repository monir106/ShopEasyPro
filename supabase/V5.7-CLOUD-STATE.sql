-- ShopEasy V5.7 Cloud State
-- Run ONCE in Supabase Dashboard > SQL Editor.
-- During the current demo-login stage this mirrors all browser state to Supabase.
create table if not exists public.demo_app_state (
  owner_key text not null,
  state_key text not null,
  value_text text not null default '',
  updated_at timestamptz not null default now(),
  primary key (owner_key, state_key)
);
create index if not exists demo_app_state_owner_idx on public.demo_app_state(owner_key, updated_at desc);
alter table public.demo_app_state enable row level security;
drop policy if exists "demo app state read" on public.demo_app_state;
drop policy if exists "demo app state insert" on public.demo_app_state;
drop policy if exists "demo app state update" on public.demo_app_state;
drop policy if exists "demo app state delete" on public.demo_app_state;
create policy "demo app state read" on public.demo_app_state for select to anon, authenticated using (true);
create policy "demo app state insert" on public.demo_app_state for insert to anon, authenticated with check (true);
create policy "demo app state update" on public.demo_app_state for update to anon, authenticated using (true) with check (true);
create policy "demo app state delete" on public.demo_app_state for delete to anon, authenticated using (true);
notify pgrst, 'reload schema';
