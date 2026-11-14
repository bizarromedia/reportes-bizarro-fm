-- YouTube: suscriptores, vistas, interacciones y top 3 videos de la semana.
alter table public.marketing_weekly_reports
  add column if not exists yt_subscribers integer,
  add column if not exists yt_views integer,
  add column if not exists yt_interactions integer,
  add column if not exists yt_top_videos jsonb;
