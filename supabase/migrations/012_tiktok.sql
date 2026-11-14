-- TikTok: métricas semanales y almacenamiento del refresh token (TikTok lo rota en cada renovación).
alter table public.marketing_weekly_reports
  add column if not exists tt_followers integer,
  add column if not exists tt_views integer,
  add column if not exists tt_interactions integer,
  add column if not exists tt_top_videos jsonb;

create table if not exists public.integration_tokens (
  provider text primary key,
  refresh_token text not null,
  updated_at timestamptz not null default now()
);
alter table public.integration_tokens enable row level security;
