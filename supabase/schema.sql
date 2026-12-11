-- ============================================================
-- RAMAN INSTITUTE OF TECHNOLOGIES — Supabase schema (v1)
-- ------------------------------------------------------------
-- Run this once in your Supabase project's SQL editor:
-- Dashboard -> SQL Editor -> New query -> paste all -> Run
--
-- This creates ONE generic table that stores every "collection"
-- (students, attendance, gallery, alumni, courses, news,
-- enquiries, exam results, settings) as JSON under a key.
-- The website's js/db.js already knows how to read/write it.
--
-- This is intentionally simple so a non-technical admin can set
-- it up in five minutes. It can be normalised into separate
-- relational tables later if the institute wants stricter
-- reporting/queries (ask your developer for "schema v2").
-- ============================================================

create table if not exists rit_data (
  key         text primary key,
  value       jsonb not null default '[]'::jsonb,
  updated_at  timestamptz not null default now()
);

alter table rit_data enable row level security;

-- Public read: anyone visiting the site can see courses, gallery,
-- attendance %, alumni, news etc. (this matches what the current
-- site already shows to the public).
drop policy if exists "rit_data public read" on rit_data;
create policy "rit_data public read"
  on rit_data for select
  using (true);

-- Public write via the anon key: needed because this site has no
-- separate backend server — the admin dashboard writes directly
-- from the browser. Anyone with your Supabase URL + anon key can
-- technically write too (same trust model as before, when data
-- lived only in localStorage). For real access control, add
-- Supabase Auth and swap these policies for `using (auth.role() =
-- 'authenticated')` — ask your developer to enable this later.
drop policy if exists "rit_data public upsert" on rit_data;
create policy "rit_data public upsert"
  on rit_data for insert
  with check (true);

drop policy if exists "rit_data public update" on rit_data;
create policy "rit_data public update"
  on rit_data for update
  using (true);

-- Keep updated_at fresh automatically
create or replace function rit_touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists rit_data_touch on rit_data;
create trigger rit_data_touch
  before update on rit_data
  for each row execute function rit_touch_updated_at();

-- ============================================================
-- EXAM RESULTS — dedicated per-row table (v2)
-- ------------------------------------------------------------
-- Every other table above is stored as ONE JSON blob per key,
-- which is fine for things one admin edits at a time (settings,
-- theme, course list). Exam results are different: many students
-- can submit within seconds of each other, and overwriting one
-- shared blob on every submit risks losing someone's score if two
-- submissions land at nearly the same moment ("last write wins").
--
-- This table gives each submission its OWN row via INSERT, so
-- concurrent submissions from different students never collide —
-- a whole class can finish an exam in the same minute safely.
-- ============================================================

create table if not exists exam_results (
  id            bigint primary key,
  roll          text not null,
  name          text,
  course_id     text not null,
  course_name   text,
  set_id        text,
  correct       int not null default 0,
  total         int not null default 0,
  percent       int not null default 0,
  submitted_at  timestamptz not null default now(),
  time_taken_sec int
);

create index if not exists idx_exam_results_roll_course on exam_results (roll, course_id);

alter table exam_results enable row level security;

drop policy if exists "exam_results public read" on exam_results;
create policy "exam_results public read"
  on exam_results for select
  using (true);

-- Submissions are INSERT-only from the browser — students never need to
-- update or delete a result (admins manage retakes via the "unlock" flag
-- in the existing rit_data table, not by editing this table).
drop policy if exists "exam_results public insert" on exam_results;
create policy "exam_results public insert"
  on exam_results for insert
  with check (true);

-- ============================================================
-- STORAGE (do this in the Dashboard, not SQL):
--   Storage -> Create bucket -> name it exactly:  photos
--   Toggle "Public bucket" ON, then Save.
-- That's it — the admin dashboard will now upload real,
-- permanent image URLs instead of storing photos as text.
-- ============================================================

-- Optional: seed the known keys so the dashboard's first load is instant
insert into rit_data (key, value) values
  ('students', '[]'), ('attendance', '[]'), ('gallery', '[]'),
  ('alumni', '[]'), ('courses', '[]'), ('news', '[]'),
  ('enquiries', '[]'), ('examresults', '[]'), ('settings', '{}'),
  ('theme', '{"type":"preset","id":"default"}'), ('examQuestions', '{}')
on conflict (key) do nothing;
