-- Tabla de reportes semanales de marketing (marca blanca: una fila por cliente y semana).
create table if not exists public.marketing_weekly_reports (
  id                    bigint generated always as identity primary key,
  client_slug           text    not null,           -- coincide con la ruta, p. ej. 'bizarro-fm'
  week_start            date    not null,           -- lunes de la semana
  users                 integer,                    -- usuarios web
  avg_time_on_site_seconds integer,                 -- tiempo medio en el sitio (segundos)
  social_reach          integer,                    -- alcance social
  social_interactions   integer,                    -- interacciones sociales (me gusta, comentarios, etc.)
  followers             integer,                    -- seguidores totales
  ai_summary            text,                       -- resumen ejecutivo generado por IA
  created_at            timestamptz not null default now(),
  unique (client_slug, week_start)
);

create index if not exists marketing_weekly_reports_client_week_idx
  on public.marketing_weekly_reports (client_slug, week_start);

-- Seguridad: lectura pública con la anon key (solo SELECT). Ajusta si el dashboard
-- debe quedar protegido por login (p. ej. policies sobre auth.uid() o un rol de cliente).
alter table public.marketing_weekly_reports enable row level security;

drop policy if exists "lectura pública de reportes" on public.marketing_weekly_reports;
create policy "lectura pública de reportes"
  on public.marketing_weekly_reports
  for select
  to anon, authenticated
  using (true);

-- Datos de ejemplo para bizarro-fm (semanas de 2026). Borra este bloque en producción.
insert into public.marketing_weekly_reports
  (client_slug, week_start, users, avg_time_on_site_seconds, social_reach, social_interactions, followers, ai_summary)
select
  'bizarro-fm',
  d::date,
  4200 + (extract(week from d)::int * 37) % 900,
  95 + (extract(week from d)::int * 7) % 70,
  21000 + (extract(week from d)::int * 610) % 6000,
  1600 + (extract(week from d)::int * 53) % 700,
  12000 + (extract(week from d)::int * 135),
  'Ejemplo de resumen ejecutivo: el tráfico web se mantuvo estable y el alcance social creció frente a la semana previa, impulsado por los episodios con mayor interacción. Recomendación: reforzar la distribución de clips cortos en redes.'
from generate_series(date '2026-01-05', date '2026-11-02', interval '7 days') as d
on conflict (client_slug, week_start) do nothing;
