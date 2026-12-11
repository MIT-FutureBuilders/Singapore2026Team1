-- Run ONCE in Supabase SQL Editor, after schema.sql.
-- Roles (set at sign-up only), investor access, messaging, model storage.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'designer' check (role in ('designer', 'investor')),
  display_name text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles readable by signed-in users" on public.profiles
  for select to authenticated using (true);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, display_name)
  values (new.id,
    case when new.raw_user_meta_data->>'role' = 'investor' then 'investor' else 'designer' end,
    new.raw_user_meta_data->>'display_name');
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_investor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'investor');
$$;

insert into storage.buckets (id, name, public) values ('product-models', 'product-models', false)
  on conflict (id) do nothing;

create policy "artisans read own model files" on storage.objects
  for select to authenticated using (
    bucket_id = 'product-models' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "investors read completed submissions" on public.submissions
  for select to authenticated using (status = 'Completed' and public.is_investor());
create policy "investors read completed photos" on public.submission_photos
  for select to authenticated using (public.is_investor() and exists (
    select 1 from public.submissions s where s.id = submission_id and s.status = 'Completed'));
create policy "investors read models" on storage.objects
  for select to authenticated using (bucket_id = 'product-models' and public.is_investor());
create policy "investors read photo files" on storage.objects
  for select to authenticated using (bucket_id = 'submission-photos' and public.is_investor());

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  investor_id uuid not null references auth.users(id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;

create or replace function public.owns_submission(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.submissions where id = sid and artisan_id = auth.uid());
$$;

create policy "thread participants read messages" on public.messages
  for select to authenticated using (investor_id = auth.uid() or public.owns_submission(submission_id));
create policy "thread participants send messages" on public.messages
  for insert to authenticated with check (
    sender_id = auth.uid() and (
      (investor_id = auth.uid() and public.is_investor())
      or public.owns_submission(submission_id)));
