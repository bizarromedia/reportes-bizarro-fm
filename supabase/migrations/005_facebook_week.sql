-- Facebook: alcance, interacciones y top 3 publicaciones de la semana.
alter table public.marketing_weekly_reports
  add column if not exists fb_reach integer,
  add column if not exists fb_interactions integer,
  add column if not exists fb_top_posts jsonb;
