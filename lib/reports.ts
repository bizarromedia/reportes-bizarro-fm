import { getSupabase } from "./supabase";
import type { ChartPoint, Kpi, KpiKey, WeeklyReport } from "./types";

export const REPORTS_TABLE = "marketing_weekly_reports";

/** Devuelve las semanas del año indicado para un cliente, ordenadas de más antigua a más reciente. */
export async function getWeeklyReports(
  clientSlug: string,
  year: number = new Date().getUTCFullYear(),
): Promise<WeeklyReport[]> {
  const { data, error } = await getSupabase()
    .from(REPORTS_TABLE)
    .select(
      "id, client_slug, week_start, users, avg_time_on_site_seconds, social_reach, social_interactions, followers, ai_summary, search_clicks, search_impressions, search_avg_position, ad_earnings, ad_currency, fb_followers, fb_reach, fb_interactions, fb_top_posts, ig_followers, ig_reach, ig_interactions, ig_top_posts, threads_followers, threads_views, threads_interactions, threads_top_posts, x_followers, x_impressions, x_interactions, x_top_posts, yt_subscribers, yt_views, yt_interactions, yt_top_videos, mc_contacts, mc_lists, mc_sent, mc_opens, mc_clicks, tt_followers, tt_views, tt_interactions, tt_top_videos, fb_posts, ig_posts, threads_posts, x_posts, yt_posts, tt_posts",
    )
    .eq("client_slug", clientSlug)
    .gte("week_start", `${year}-01-01`)
    .lte("week_start", `${year}-12-31`)
    .order("week_start", { ascending: true });

  if (error) {
    throw new Error(`Error consultando Supabase: ${error.message}`);
  }

  return (data ?? []) as WeeklyReport[];
}

/** Variación porcentual entre dos valores. Devuelve null si no se puede calcular. */
export function percentChange(current: number | null, previous: number | null): number | null {
  if (current == null || previous == null || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

const KPI_DEFINITIONS: { key: KpiKey; label: string }[] = [
  { key: "users", label: "Usuarios" },
  { key: "avg_time_on_site_seconds", label: "Tiempo en el sitio" },
];

/** Construye los 4 KPIs comparando la última semana con la anterior. */
export function buildKpis(reports: WeeklyReport[]): Kpi[] {
  const latest = reports.at(-1);
  const previous = reports.at(-2);

  return KPI_DEFINITIONS.map(({ key, label }) => {
    const current = latest?.[key] ?? null;
    const prev = previous?.[key] ?? null;
    return { key, label, current, variation: percentChange(current, prev) };
  });
}

/** Adapta las filas a la forma que consumen los gráficos. */
export function toChartPoints(reports: WeeklyReport[]): ChartPoint[] {
  return reports.map((r) => ({
    week: r.week_start,
    label: formatWeekLabel(r.week_start),
    users: r.users ?? 0,
    timeOnSite: r.avg_time_on_site_seconds ?? 0,
    reach: r.social_reach ?? 0,
    interactions: r.social_interactions ?? 0,
    clicks: r.search_clicks ?? 0,
    impressions: r.search_impressions ?? 0,
    ctr: ctrPercent(r.search_clicks, r.search_impressions) ?? 0,
    earnings: r.ad_earnings ?? 0,
  }));
}

/** CTR en porcentaje a partir de clics e impresiones. Null si no hay impresiones. */
export function ctrPercent(clicks: number | null, impressions: number | null): number | null {
  if (clicks == null || impressions == null || impressions === 0) return null;
  return (clicks / impressions) * 100;
}

/** KPIs de ingresos: última semana frente a la anterior. */
export function buildEarningsKpi(reports: WeeklyReport[]) {
  const latest = reports.at(-1);
  const previous = reports.at(-2);
  return {
    current: latest?.ad_earnings ?? null,
    variation: percentChange(latest?.ad_earnings ?? null, previous?.ad_earnings ?? null),
    currency: latest?.ad_currency ?? "MXN",
    /** Suma de ingresos de todas las semanas cargadas del año. */
    yearTotal: reports.reduce((sum, r) => sum + (r.ad_earnings ?? 0), 0),
    weeksWithData: reports.filter((r) => r.ad_earnings != null).length,
  };
}

/** KPIs de búsqueda orgánica: última semana frente a la anterior. */
export function buildSearchKpis(reports: WeeklyReport[]) {
  const latest = reports.at(-1);
  const previous = reports.at(-2);
  const latestCtr = latest ? ctrPercent(latest.search_clicks, latest.search_impressions) : null;
  const prevCtr = previous ? ctrPercent(previous.search_clicks, previous.search_impressions) : null;

  return [
    {
      label: "Clics de búsqueda",
      current: latest?.search_clicks ?? null,
      variation: percentChange(latest?.search_clicks ?? null, previous?.search_clicks ?? null),
      kind: "int" as const,
    },
    {
      label: "Impresiones",
      current: latest?.search_impressions ?? null,
      variation: percentChange(latest?.search_impressions ?? null, previous?.search_impressions ?? null),
      kind: "int" as const,
    },
    {
      label: "CTR",
      current: latestCtr,
      variation: percentChange(latestCtr, prevCtr),
      kind: "percent" as const,
    },
    {
      label: "Posición media",
      current: latest?.search_avg_position ?? null,
      // En posición, bajar es mejorar; la variación se muestra tal cual.
      variation: percentChange(latest?.search_avg_position ?? null, previous?.search_avg_position ?? null),
      kind: "position" as const,
    },
  ];
}

const weekFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** "2026-11-02" -> "2 nov". Se formatea en UTC para evitar desfases de zona horaria. */
export function formatWeekLabel(isoDate: string): string {
  return weekFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

const dayFormatter = new Intl.DateTimeFormat("es-MX", { day: "numeric", timeZone: "UTC" });
const monthFormatter = new Intl.DateTimeFormat("es-MX", { month: "long", timeZone: "UTC" });

/** "2026-11-09" -> "9 al 15 de noviembre" (o "30 de noviembre al 6 de diciembre"). Lunes a domingo. */
export function formatWeekRange(isoDate: string): string {
  const start = new Date(`${isoDate}T00:00:00Z`);
  const end = new Date(start.getTime() + 6 * 86_400_000);
  if (start.getUTCMonth() === end.getUTCMonth()) {
    return `${dayFormatter.format(start)} al ${dayFormatter.format(end)} de ${monthFormatter.format(end)}`;
  }
  return `${dayFormatter.format(start)} de ${monthFormatter.format(start)} al ${dayFormatter.format(end)} de ${monthFormatter.format(end)}`;
}
