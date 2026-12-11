-- =============================================================================
-- Remove starter [CONTOH] sample news rows so only actual team news remains.
-- Run this in Supabase Dashboard -> SQL Editor on your existing project.
-- Afterward, add new rows to public.news_posts whenever you publish news!
-- =============================================================================

delete from public.news_posts
where slug in (
  'neko-kalibrasi-chassis',
  'leko-tuning-kontrol',
  'persiapan-next-comp'
);
