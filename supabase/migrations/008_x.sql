-- X: seguidores, impresiones (pendiente de token de usuario), interacciones y top 3 publicaciones.
alter table public.marketing_weekly_reports
  add column if not exists x_followers integer,
  add column if not exists x_impressions integer,
  add column if not exists x_interactions integer,
  add column if not exists x_top_posts jsonb;
