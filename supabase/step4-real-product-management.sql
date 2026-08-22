-- ShopEasy V5.2 Part 2: run once in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.demo_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Electronics',
  brand text default 'ShopEasy',
  vendor text default 'ShopEasy Admin',
  description text,
  price numeric(12,2) not null default 0,
  mrp numeric(12,2),
  stock integer not null default 0,
  image_url text,
  rating numeric(2,1) not null default 4.0,
  status text not null default 'active',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.demo_products add column if not exists image_urls jsonb not null default '[]'::jsonb;
alter table public.demo_products add column if not exists discount_percent integer not null default 0;

alter table public.demo_products enable row level security;
drop policy if exists "demo products public read" on public.demo_products;
drop policy if exists "demo products public insert" on public.demo_products;
drop policy if exists "demo products public update" on public.demo_products;
drop policy if exists "demo products public delete" on public.demo_products;
create policy "demo products public read" on public.demo_products for select using (true);
create policy "demo products public insert" on public.demo_products for insert with check (true);
create policy "demo products public update" on public.demo_products for update using (true) with check (true);
create policy "demo products public delete" on public.demo_products for delete using (true);

-- Demo-stage policies above allow browser CRUD. Before a public production launch,
-- replace them with authenticated admin-only policies.
