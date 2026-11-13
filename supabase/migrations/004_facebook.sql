-- Seguidores de la página de Facebook (snapshot semanal).
alter table public.marketing_weekly_reports
  add column if not exists fb_followers integer;
