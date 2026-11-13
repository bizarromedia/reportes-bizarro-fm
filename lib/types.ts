/** Fila de la tabla `marketing_weekly_reports` (una por cliente y semana). */
export type WeeklyReport = {
  id: number;
  client_slug: string;
  /** Lunes de la semana, formato ISO (YYYY-MM-DD). */
  week_start: string;
  users: number | null;
  avg_time_on_site_seconds: number | null;
  social_reach: number | null;
  social_interactions: number | null;
  followers: number | null;
  ai_summary: string | null;
};

export type KpiKey = "users" | "avg_time_on_site_seconds" | "social_reach" | "followers";

export type Kpi = {
  key: KpiKey;
  label: string;
  /** Valor de la semana más reciente (null si no hay dato). */
  current: number | null;
  /** Variación porcentual frente a la semana anterior (null si no es calculable). */
  variation: number | null;
};

/** Punto de datos listo para los gráficos. */
export type ChartPoint = {
  week: string;
  label: string;
  users: number;
  timeOnSite: number;
  reach: number;
  interactions: number;
};
