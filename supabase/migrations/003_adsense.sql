-- Ingresos semanales estimados de Google AdSense.
alter table public.marketing_weekly_reports
  add column if not exists ad_earnings numeric(12,2),
  add column if not exists ad_currency text;
