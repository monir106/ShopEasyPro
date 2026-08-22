-- ShopEasy V5.8.11.1 — STEP 2: Owner + Manager role setup
-- IMPORTANT: Run STEP 1 first and wait for Success before running this file.

alter table public.profiles add column if not exists email text;

-- Backfill email from Supabase Auth for existing profiles.
update public.profiles p
set email = u.email,
    updated_at = now()
from auth.users u
where p.id = u.id
  and (p.email is distinct from u.email);

-- Keep new profiles supplied with email + phone metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name','ShopEasy User'),
    new.email,
    nullif(regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''), '\D', '', 'g'), ''),
    'customer'::public.app_role
  )
  on conflict (id) do update set
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    email = coalesce(excluded.email, public.profiles.email),
    phone = coalesce(excluded.phone, public.profiles.phone),
    updated_at = now();
  return new;
end;
$$;

-- Ensure the requested existing Auth account has a profile before promotion.
insert into public.profiles (id, full_name, email, phone, role)
select u.id,
       coalesce(u.raw_user_meta_data->>'full_name', split_part(coalesce(u.email,'ShopEasy Owner'),'@',1), 'ShopEasy Owner'),
       u.email,
       nullif(regexp_replace(coalesce(u.raw_user_meta_data->>'phone',''), '\D', '', 'g'), ''),
       'owner'::public.app_role
from auth.users u
where lower(coalesce(u.email,'')) = lower('mohitkumar6396105@gmail.com')
on conflict (id) do update set
  email = excluded.email,
  phone = coalesce(public.profiles.phone, excluded.phone),
  role = 'owner'::public.app_role,
  updated_at = now();

-- Promote by email or existing profile phone.
update public.profiles p
set role = 'owner'::public.app_role,
    email = coalesce(p.email, u.email),
    updated_at = now()
from auth.users u
where p.id = u.id
  and (
    lower(coalesce(u.email,'')) = lower('mohitkumar6396105@gmail.com')
    or regexp_replace(coalesce(p.phone,''), '\D', '', 'g') = '7599821960'
  );

update public.profiles
set role = 'owner'::public.app_role, updated_at = now()
where regexp_replace(coalesce(phone,''), '\D', '', 'g') = '7599821960';

-- Helper: current ShopEasy role as text for frontend/RPC checks.
create or replace function public.current_shopeasy_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role::text from public.profiles where id = auth.uid()), 'customer');
$$;

grant execute on function public.current_shopeasy_role() to authenticated;

-- Owner / Manager can view registered account directory.
create or replace function public.list_shopeasy_accounts()
returns table (
  id uuid,
  full_name text,
  email text,
  phone text,
  role text,
  avatar_url text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
declare caller_role text;
begin
  select p.role::text into caller_role from public.profiles p where p.id = auth.uid();
  if caller_role not in ('owner','manager','admin') then
    raise exception 'Staff access required';
  end if;

  return query
  select p.id, p.full_name, coalesce(p.email,u.email), p.phone, p.role::text,
         p.avatar_url, p.created_at, p.updated_at
  from public.profiles p
  left join auth.users u on u.id = p.id
  order by p.created_at desc;
end;
$$;

grant execute on function public.list_shopeasy_accounts() to authenticated;

-- Only Owner can promote/demote Managers.
create or replace function public.set_shopeasy_manager_role(p_user_id uuid, p_make_manager boolean)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare caller_role text; target_role text; new_role text;
begin
  select role::text into caller_role from public.profiles where id = auth.uid();
  if caller_role <> 'owner' then
    raise exception 'Only the ShopEasy Owner can manage Managers';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'Owner access cannot be changed here';
  end if;

  select role::text into target_role from public.profiles where id = p_user_id;
  if target_role is null then raise exception 'Account not found'; end if;
  if target_role = 'owner' then raise exception 'Owner role cannot be changed'; end if;

  new_role := case when p_make_manager then 'manager' else 'customer' end;
  update public.profiles
  set role = new_role::public.app_role, updated_at = now()
  where id = p_user_id;
  return new_role;
end;
$$;

grant execute on function public.set_shopeasy_manager_role(uuid, boolean) to authenticated;
