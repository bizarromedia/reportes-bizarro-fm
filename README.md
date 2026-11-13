# Bizarro FM · Dashboard de reportes de marketing (marca blanca)

Next.js 16 (App Router) + Tailwind CSS 4 + Supabase + Recharts.

Ruta dinámica: `/[client]`. Por ejemplo, `/bizarro-fm` consulta `marketing_weekly_reports` filtrando por `client_slug = 'bizarro-fm'` y por las semanas del año en curso.

## Puesta en marcha

1. Crea la tabla y los datos de ejemplo en Supabase: ejecuta [supabase/schema.sql](supabase/schema.sql) en el SQL Editor.
2. Copia `.env.example` a `.env.local` y rellena la URL y la anon key del proyecto.
3. Instala y arranca:

```bash
npm install
npm run dev
```

Abre http://localhost:3000/bizarro-fm

## Marca blanca

- Cada cliente tiene una entrada en [lib/brands.ts](lib/brands.ts) (nombre, color principal y secundario). El color principal se aplica como `--brand` a todo el dashboard y a los gráficos.
- Un cliente nuevo = una fila en `BRANDS` + sus filas en la tabla con su `client_slug`.

## Modelo de datos

Una fila por cliente y semana (`week_start` = lunes). Ver [supabase/schema.sql](supabase/schema.sql).

| Columna | Uso |
| --- | --- |
| `users` | KPI Usuarios y gráfico de tráfico |
| `avg_time_on_site_seconds` | KPI Tiempo en el sitio |
| `social_reach` | KPI Alcance social y barras del gráfico |
| `followers` | KPI Seguidores |
| `social_interactions` | Línea del gráfico de alcance vs interacciones |
| `ai_summary` | Resumen ejecutivo (se toma de la semana más reciente) |

Las variaciones comparan la última semana del año con la anterior.

## Estructura

```
app/
  [client]/page.tsx      Dashboard (Server Component, consulta Supabase)
  [client]/loading.tsx   Skeleton de carga
  [client]/error.tsx     Estado de error con reintento
components/
  ExecutiveSummary.tsx   Bloque de resumen IA
  KpiCard.tsx            Tarjeta KPI con variación
  TrafficChart.tsx       Área interactiva (cambio de métrica + zoom con Brush)
  ReachEngagementChart.tsx  Barras (alcance) + línea (interacciones), leyenda interactiva
lib/
  supabase.ts  reports.ts  format.ts  brands.ts  types.ts
supabase/schema.sql
```

## Seguridad

La política RLS de `schema.sql` permite solo `SELECT` con la anon key. Si el reporte debe ser privado, restringe la policy (por ejemplo, por usuario autenticado o por cliente).

## Cron semanal: `/api/cron/update-metrics`

Cada lunes a las 08:00 UTC ([vercel.json](vercel.json)) el endpoint:

1. Lee de GA4 usuarios activos y duración media de sesión de los 7 días anteriores (hasta ayer).
2. Usa los datos de redes sociales ya guardados en la tabla para esa semana (`social_reach`, `social_interactions`, `followers`). Si no existen, quedan en null.
3. Genera el resumen ejecutivo de 3 viñetas con `claude-haiku-4-5-20251001` y guarda la fila con `upsert` (clave `client_slug, week_start`).

Requiere estas variables (ver [.env.example](.env.example)): `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `GA4_PROPERTY_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `ANTHROPIC_API_KEY`.

- La cuenta de servicio debe tener acceso de lector a la propiedad GA4.
- Sin `Authorization: Bearer <CRON_SECRET>` responde 401.
- Probar manualmente: `curl -H "Authorization: Bearer $CRON_SECRET" https://TU-DOMINIO/api/cron/update-metrics`
