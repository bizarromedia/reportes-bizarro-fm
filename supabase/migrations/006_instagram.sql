-- Instagram: seguidores, alcance, interacciones y top 3 publicaciones de la semana.
alter table public.marketing_weekly_reports
  add column if not exists ig_followers integer,
  add column if not exists ig_reach integer,
  add column if not exists ig_interactions integer,
  add column if not exists ig_top_posts jsonb;
