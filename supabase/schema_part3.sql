-- Run ONCE in Supabase SQL Editor. Adds columns the app uses and fixes the status values.
alter table public.submissions add column if not exists product_name text;
alter table public.submissions add column if not exists description text;
alter table public.submissions add column if not exists materials text;
alter table public.submissions add column if not exists model_storage_path text;
alter table public.submissions add column if not exists neural4d_task_id text;
alter table public.submissions add column if not exists error_message text;
alter table public.submissions add column if not exists is_draft boolean not null default true;

alter table public.submissions drop constraint if exists submissions_status_check;
alter table public.submissions add constraint submissions_status_check
  check (status in ('Submitted', 'Processing', 'Processing complete', 'Completed', 'Failed'));

-- Investors can only see published (non-draft) completed submissions
drop policy if exists "investors read completed submissions" on public.submissions;
create policy "investors read completed submissions" on public.submissions
  for select to authenticated using (status = 'Completed' and is_draft = false and public.is_investor());

-- Neural4D child model UUIDs (batch id is stored in neural4d_task_id)
alter table public.submissions add column if not exists neural4d_child_uuids jsonb;
