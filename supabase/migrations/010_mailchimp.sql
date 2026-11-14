-- Mailchimp: contactos únicos suscritos y desglose por audiencia.
alter table public.marketing_weekly_reports
  add column if not exists mc_contacts integer,
  add column if not exists mc_lists jsonb;
