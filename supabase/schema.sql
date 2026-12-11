-- Review before running in the Supabase SQL editor. Additive only: does not drop existing tables.
-- NOTE: not yet compared with your existing schema; inspect it first.

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  artisan_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  status text not null default 'Submitted'
    check (status in ('Submitted', 'Processing', 'Processing complete', 'Failed')),
  length_cm numeric,
  width_cm numeric,
  depth_cm numeric,
  has_voice boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.submission_photos (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  angle text not null check (angle in ('front', 'left', 'back', 'right')),
  storage_path text not null,
  created_at timestamptz not null default now(),
  unique (submission_id, angle)
);

alter table public.submissions enable row level security;
alter table public.submission_photos enable row level security;

create policy "artisans read own submissions" on public.submissions
  for select to authenticated using (artisan_id = auth.uid());
create policy "artisans insert own submissions" on public.submissions
  for insert to authenticated with check (artisan_id = auth.uid());

create policy "artisans read own photos" on public.submission_photos
  for select to authenticated using (
    exists (select 1 from public.submissions s where s.id = submission_id and s.artisan_id = auth.uid()));
create policy "artisans insert own photos" on public.submission_photos
  for insert to authenticated with check (
    exists (select 1 from public.submissions s where s.id = submission_id and s.artisan_id = auth.uid()));

-- Storage: private bucket, files stored under <auth.uid()>/<submission_id>/<angle>.jpg
insert into storage.buckets (id, name, public) values ('submission-photos', 'submission-photos', false)
  on conflict (id) do nothing;

create policy "artisans upload own photos" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'submission-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "artisans read own photo files" on storage.objects
  for select to authenticated using (
    bucket_id = 'submission-photos' and (storage.foldername(name))[1] = auth.uid()::text);
alter table submissions add column if not exists model_status text;
