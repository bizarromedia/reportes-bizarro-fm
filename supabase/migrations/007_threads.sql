-- Threads: seguidores, vistas, interacciones y top 3 publicaciones de la semana.
alter table public.marketing_weekly_reports
  add column if not exists threads_followers integer,
  add column if not exists threads_views integer,
  add column if not exists threads_interactions integer,
  add column if not exists threads_top_posts jsonb;
