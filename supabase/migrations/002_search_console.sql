-- Nuevas métricas de búsqueda orgánica (Google Search Console).
alter table public.marketing_weekly_reports
  add column if not exists search_clicks integer,
  add column if not exists search_impressions integer,
  add column if not exists search_avg_position numeric(5,1);
