-- =============================================================================
-- Migration: Add Guru Pembina & Pendukung Pendanaan support to roster_members
-- Run this in Supabase Dashboard -> SQL Editor on your existing project
-- =============================================================================

alter table public.roster_members
  drop constraint if exists roster_members_squad_check;

alter table public.roster_members
  add constraint roster_members_squad_check
  check (squad in ('pembina', 'neko', 'leko'));

alter table public.roster_members
  drop constraint if exists roster_members_avatar_variant_check;

alter table public.roster_members
  add constraint roster_members_avatar_variant_check
  check (avatar_variant in ('visor', 'goggles', 'coder', 'mentor'));

insert into public.roster_members (
  num,
  squad,
  squad_label,
  first_name,
  last_name,
  role,
  dept,
  unit,
  focus,
  avatar_variant,
  sort_order,
  is_active
)
select
  'P1',
  'pembina',
  'PEMBINA & PENDUKUNG',
  'GURU PEMBINA',
  '[NAMA PEMBINA]',
  'PEMBINA & DONATUR TIM',
  '[MAPEL / KEAHLIAN GURU]',
  'Pembina Ekskul & Pendukung Pendanaan Tim',
  'Pembinaan Teknis & Dukungan Dana Tim Neko & Leko',
  'mentor',
  0,
  true
where not exists (
  select 1 from public.roster_members where squad = 'pembina'
);
