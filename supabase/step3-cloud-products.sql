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
  status text not null default 'active' check (status in ('active','inactive','pending')),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.demo_products enable row level security;
drop policy if exists "demo products public read" on public.demo_products;
drop policy if exists "demo products public insert" on public.demo_products;
drop policy if exists "demo products public update" on public.demo_products;
drop policy if exists "demo products public delete" on public.demo_products;
create policy "demo products public read" on public.demo_products for select using (true);
create policy "demo products public insert" on public.demo_products for insert with check (true);
create policy "demo products public update" on public.demo_products for update using (true) with check (true);
create policy "demo products public delete" on public.demo_products for delete using (true);

insert into public.demo_products (name,category,brand,vendor,description,price,mrp,stock,image_url,rating,status,is_featured)
select * from (values
('Apple iPhone 15','Mobiles','Apple','ShopEasy Admin','Premium smartphone with powerful performance.',69999,74999,12,'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=900&q=85',5.0,'active',true),
('Samsung Galaxy S24','Mobiles','Samsung','ShopEasy Admin','Flagship Android smartphone.',64999,69999,15,'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=900&q=85',4.5,'active',true),
('HP Performance Laptop','Laptop','HP','ShopEasy Admin','Fast laptop for study and work.',55999,63999,8,'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85',4.8,'active',true),
('Boat Wireless Earbuds','Electronics','boAt','ShopEasy Admin','Wireless earbuds with clear sound.',1499,2499,24,'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85',4.2,'active',false)
) as v(name,category,brand,vendor,description,price,mrp,stock,image_url,rating,status,is_featured)
where not exists (select 1 from public.demo_products);
