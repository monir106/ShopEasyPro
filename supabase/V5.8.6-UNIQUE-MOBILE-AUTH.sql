-- ShopEasy V5.8.6 — unique mobile number registration
-- Run AFTER V5.8.5-SUPABASE-AUTH.sql

-- Normalize any existing phone values before adding uniqueness.
update public.profiles
set phone = regexp_replace(coalesce(phone,''), '\\D', '', 'g')
where phone is not null;

-- Empty strings should be NULL so multiple old blank values are allowed.
update public.profiles set phone = null where phone = '';

-- One mobile number = one ShopEasy profile/account.
create unique index if not exists profiles_phone_unique
on public.profiles (phone)
where phone is not null;

-- Safe availability check for the signup screen.
create or replace function public.is_phone_available(p_phone text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select not exists (
    select 1 from public.profiles
    where phone = regexp_replace(coalesce(p_phone,''), '\\D', '', 'g')
  );
$$;

grant execute on function public.is_phone_available(text) to anon, authenticated;

-- Store full name + mobile from Supabase Auth metadata when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text;
begin
  v_phone := regexp_replace(coalesce(new.raw_user_meta_data->>'phone',''), '\\D', '', 'g');
  if v_phone = '' then v_phone := null; end if;

  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name','ShopEasy User'),
    v_phone,
    'customer'
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        phone = coalesce(public.profiles.phone, excluded.phone),
        updated_at = now();
  return new;
exception
  when unique_violation then
    raise exception 'This mobile number is already registered. Please use another number.';
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
