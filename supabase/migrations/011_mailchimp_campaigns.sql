-- Mailchimp: correos enviados, aperturas y clics únicos de la semana.
alter table public.marketing_weekly_reports
  add column if not exists mc_sent integer,
  add column if not exists mc_opens integer,
  add column if not exists mc_clicks integer;
