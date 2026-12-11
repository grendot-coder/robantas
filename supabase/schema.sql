-- =============================================================================
-- Brantas Robotics (SMK Brantas Karangkates) — Supabase Schema, RLS & Seed
-- Project: https://xbirlyidmzaxlefyifdf.supabase.co
-- Run this in Supabase Dashboard -> SQL Editor
-- =============================================================================

-- 1. TABLES (Lowercase snake_case, bigint identity PKs, text & timestamptz)
create table if not exists public.site_settings (
  id bigint generated always as identity primary key,
  slug text not null unique default 'default',
  team_name text not null default 'Brantas Robotics',
  school_name text not null default 'Ekstrakurikuler Robotik SMK Brantas Karangkates',
  address text not null default 'Jl. Lolaras No. 14, Karangkates, Kec. Sumberpucung, Kab. Malang, Jawa Timur 65165',
  email text not null default 'smk.brantasmalang@gmail.com',
  hero_eyebrow text not null default 'EKSTRAKURIKULER ROBOTIK | SMK BRANTAS KARANGKATES',
  hero_title text not null default 'BRANTAS ROBOTICS',
  hero_brush text not null default 'NEKO × LEKO',
  hero_teaser text not null default 'TIM NEKO VS TIM LEKO : NEXT COMP MENYUSUL',
  next_comp_title text not null default 'Next Comp : Jadwal Resmi Menyusul',
  next_comp_status text not null default 'JADWAL MENYUSUL',
  next_comp_date timestamptz null,
  next_comp_venue text not null default '[LOKASI KOMPETISI MENYUSUL]',
  next_comp_division text not null default 'Tim Neko & Tim Leko (SMK Brantas Karangkates)',
  next_comp_note text not null default 'Detail nama ajang, tanggal tanding, dan peraturan resmi akan diperbarui di halaman ini setelah diumumkan oleh panitia lomba.',
  updated_at timestamptz not null default now()
);

create table if not exists public.roster_members (
  id bigint generated always as identity primary key,
  num text not null,
  squad text not null,
  squad_label text not null,
  first_name text not null,
  last_name text not null,
  role text not null,
  dept text not null,
  unit text not null,
  focus text not null,
  photo_url text null,
  avatar_variant text not null default 'visor',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'roster_members_squad_check'
    and conrelid = 'public.roster_members'::regclass
  ) then
    alter table public.roster_members
      add constraint roster_members_squad_check check (squad in ('pembina', 'neko', 'leko'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'roster_members_avatar_variant_check'
    and conrelid = 'public.roster_members'::regclass
  ) then
    alter table public.roster_members
      add constraint roster_members_avatar_variant_check check (avatar_variant in ('visor', 'goggles', 'coder', 'mentor'));
  end if;
end $$;

create table if not exists public.news_posts (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  category text not null,
  date_label text not null,
  excerpt text not null,
  body text null,
  image_url text null,
  visual text null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.comp_schedule (
  id bigint generated always as identity primary key,
  squad text not null default 'semua',
  date_label text not null,
  tag text not null,
  title text not null,
  meta text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'comp_schedule_squad_check'
    and conrelid = 'public.comp_schedule'::regclass
  ) then
    alter table public.comp_schedule
      add constraint comp_schedule_squad_check check (squad in ('semua', 'neko', 'leko'));
  end if;
end $$;

create table if not exists public.achievements (
  id bigint generated always as identity primary key,
  score integer not null default 0,
  max_score integer not null default 100,
  headline text not null,
  subtitle text not null,
  squads text not null,
  note text not null,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  achieved_at timestamptz null,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'achievements_score_check'
    and conrelid = 'public.achievements'::regclass
  ) then
    alter table public.achievements
      add constraint achievements_score_check check (score >= 0 and max_score > 0);
  end if;
end $$;

-- 2. INDEXES FOR COMMON FRONTEND FILTERS & SORTING
create index if not exists roster_members_active_sort_idx
  on public.roster_members (is_active, squad, sort_order, id);

create index if not exists news_posts_published_sort_idx
  on public.news_posts (is_published, sort_order, published_at desc);

create index if not exists comp_schedule_active_sort_idx
  on public.comp_schedule (is_active, squad, sort_order, id);

create index if not exists achievements_featured_sort_idx
  on public.achievements (is_featured, sort_order, id);

-- 3. DATA API GRANTS + STRICT ROW LEVEL SECURITY (RLS)
grant usage on schema public to anon, authenticated;

grant select on
  public.site_settings,
  public.roster_members,
  public.news_posts,
  public.comp_schedule,
  public.achievements
to anon, authenticated;

alter table public.site_settings enable row level security;
alter table public.roster_members enable row level security;
alter table public.news_posts enable row level security;
alter table public.comp_schedule enable row level security;
alter table public.achievements enable row level security;

-- Public read-only SELECT policies
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can read active roster members" on public.roster_members;
create policy "Public can read active roster members"
  on public.roster_members for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Public can read published news posts" on public.news_posts;
create policy "Public can read published news posts"
  on public.news_posts for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Public can read active comp schedule" on public.comp_schedule;
create policy "Public can read active comp schedule"
  on public.comp_schedule for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Public can read achievements" on public.achievements;
create policy "Public can read achievements"
  on public.achievements for select
  to anon, authenticated
  using (true);

-- Admin-only write policies (via app_metadata.role = 'admin'; dashboard service role bypasses RLS)
grant insert, update, delete on
  public.site_settings,
  public.roster_members,
  public.news_posts,
  public.comp_schedule,
  public.achievements
to authenticated;

drop policy if exists "Admin manages site settings" on public.site_settings;
create policy "Admin manages site settings"
  on public.site_settings for all
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin manages roster members" on public.roster_members;
create policy "Admin manages roster members"
  on public.roster_members for all
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin manages news posts" on public.news_posts;
create policy "Admin manages news posts"
  on public.news_posts for all
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin manages comp schedule" on public.comp_schedule;
create policy "Admin manages comp schedule"
  on public.comp_schedule for all
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admin manages achievements" on public.achievements;
create policy "Admin manages achievements"
  on public.achievements for all
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 4. STORAGE BUCKET FOR REAL TEAM & NEWS PHOTOS
insert into storage.buckets (id, name, public)
values ('team-media', 'team-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view team media" on storage.objects;
create policy "Public can view team media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'team-media');

drop policy if exists "Admin can upload and update team media" on storage.objects;
create policy "Admin can upload and update team media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'team-media'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin can replace team media" on storage.objects;
create policy "Admin can replace team media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'team-media'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'team-media'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admin can delete team media" on storage.objects;
create policy "Admin can delete team media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'team-media'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 5. SEED INITIAL DATA (Idempotent)
insert into public.site_settings (slug)
values ('default')
on conflict (slug) do nothing;

insert into public.roster_members (num, squad, squad_label, first_name, last_name, role, dept, unit, focus, avatar_variant, sort_order)
select * from (values
  ('P1', 'pembina', 'PEMBINA & PENDUKUNG', 'GURU PEMBINA', '[NAMA PEMBINA]', 'PEMBINA & DONATUR TIM', '[MAPEL / KEAHLIAN GURU]', 'Pembina Ekskul & Pendukung Pendanaan Tim', 'Pembinaan Teknis & Dukungan Dana Tim Neko & Leko', 'mentor', 0),
  ('N1', 'neko', 'TIM NEKO', 'ANGGOTA NEKO 01', '[NAMA ANGGOTA]', 'KETUA / DRIVER', '[KELAS & JURUSAN]', 'Unit Robot Tim Neko', '[PERAN / KEAHLIAN]', 'visor', 1),
  ('N2', 'neko', 'TIM NEKO', 'ANGGOTA NEKO 02', '[NAMA ANGGOTA]', 'MEKANIK', '[KELAS & JURUSAN]', 'Unit Robot Tim Neko', '[PERAN / KEAHLIAN]', 'goggles', 2),
  ('N3', 'neko', 'TIM NEKO', 'ANGGOTA NEKO 03', '[NAMA ANGGOTA]', 'PROGRAMMING', '[KELAS & JURUSAN]', 'Unit Robot Tim Neko', '[PERAN / KEAHLIAN]', 'coder', 3),
  ('L1', 'leko', 'TIM LEKO', 'ANGGOTA LEKO 01', '[NAMA ANGGOTA]', 'KETUA / DRIVER', '[KELAS & JURUSAN]', 'Unit Robot Tim Leko', '[PERAN / KEAHLIAN]', 'visor', 4),
  ('L2', 'leko', 'TIM LEKO', 'ANGGOTA LEKO 02', '[NAMA ANGGOTA]', 'ELEKTRONIKA', '[KELAS & JURUSAN]', 'Unit Robot Tim Leko', '[PERAN / KEAHLIAN]', 'goggles', 5),
  ('L3', 'leko', 'TIM LEKO', 'ANGGOTA LEKO 03', '[NAMA ANGGOTA]', 'PROGRAMMING', '[KELAS & JURUSAN]', 'Unit Robot Tim Leko', '[PERAN / KEAHLIAN]', 'coder', 6)
) as v(num, squad, squad_label, first_name, last_name, role, dept, unit, focus, avatar_variant, sort_order)
where not exists (select 1 from public.roster_members);

insert into public.news_posts (slug, title, category, date_label, excerpt, visual, sort_order)
values
  ('comeback-pertama-10-tahun', 'Tim Neko & Tim Leko Kembali ke Arena Setelah 10 Tahun, Raih 30 dari 210 Poin', 'KOMPETISI', 'CATATAN MILESTONE', 'Pertandingan pertama ekstrakurikuler robotik SMK Brantas Karangkates dalam 10 tahun terakhir menjadi pijakan evaluasi teknis untuk laga berikutnya.', 'telemetry', 1)
on conflict (slug) do nothing;

insert into public.comp_schedule (squad, date_label, tag, title, meta, sort_order)
select * from (values
  ('neko', 'CONTOH', 'TIM NEKO', 'Uji Lintasan & Kalibrasi Sensor Tim Neko', 'Fokus: meningkatkan perolehan poin dari baseline 30/210 pada sesi latihan bengkel.', 1),
  ('leko', 'CONTOH', 'TIM LEKO', 'Inspeksi Rangka, Baterai & Kontrol Motor Tim Leko', 'Fokus: keandalan mekanik dan kesiapan suku cadang sebelum hari tanding.', 2),
  ('semua', 'MENYUSUL', 'TIM NEKO & LEKO', 'Simulasi Pertandingan Gabungan & Evaluasi Aturan Next Comp', 'Sesi uji coba bersama di ruang praktik SMK Brantas Karangkates.', 3)
) as v(squad, date_label, tag, title, meta, sort_order)
where not exists (select 1 from public.comp_schedule);

insert into public.achievements (score, max_score, headline, subtitle, squads, note, is_featured, sort_order)
select 30, 210, '30 / 210 POIN', 'Pertandingan Pertama dalam 10 Tahun', 'Tim Neko & Tim Leko', 'Langkah awal kebangkitan Ekskul Robotik SMK Brantas Karangkates setelah vakum kompetisi selama 10 tahun. Skor perdana ini menjadi tolok ukur nyata untuk target poin lebih tinggi pada Next Comp.', true, 1
where not exists (select 1 from public.achievements);
