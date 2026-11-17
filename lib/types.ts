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
  /** Search Console: clics orgánicos de la semana. */
  search_clicks: number | null;
  /** Search Console: impresiones (apariciones en resultados) de la semana. */
  search_impressions: number | null;
  /** Search Console: posición media en resultados (menor es mejor). */
  search_avg_position: number | null;
  /** AdSense: ingresos estimados de la semana (en la moneda de la cuenta). */
  ad_earnings: number | null;
  ad_currency: string | null;
  /** Facebook: seguidores de la página (snapshot). */
  fb_followers: number | null;
  fb_reach: number | null;
  fb_interactions: number | null;
  /** Top 3 publicaciones de la semana (JSON). */
  fb_top_posts: { id: string; message: string | null; permalink: string | null; likes: number | null; comments: number | null; shares: number; interactions: number | null }[] | null;
  ig_followers: number | null;
  ig_reach: number | null;
  ig_interactions: number | null;
  ig_top_posts: { id: string; permalink: string | null; caption: string | null; likes: number; comments: number; interactions: number }[] | null;
  threads_followers: number | null;
  threads_views: number | null;
  threads_interactions: number | null;
  threads_top_posts: { id: string; permalink: string | null; text: string | null; likes: number; replies: number; reposts: number; quotes: number; interactions: number }[] | null;
  x_followers: number | null;
  x_impressions: number | null;
  x_interactions: number | null;
  x_top_posts: { id: string; text: string | null; likes: number; reposts: number; replies: number; quotes: number; interactions: number }[] | null;
  yt_subscribers: number | null;
  yt_views: number | null;
  yt_interactions: number | null;
  yt_top_videos: { id: string; title: string | null; views: number; likes: number; comments: number; shares: number; interactions: number }[] | null;
  mc_contacts: number | null;
  mc_lists: { name: string; subscribed: number }[] | null;
  mc_sent: number | null;
  mc_opens: number | null;
  mc_clicks: number | null;
  tt_followers: number | null;
  tt_views: number | null;
  tt_interactions: number | null;
  tt_top_videos: { id: string; title: string | null; views: number; likes: number; comments: number; shares: number; interactions: number }[] | null;
  /** Número de publicaciones de la semana por red (null si no se obtuvo). */
  fb_posts: number | null;
  ig_posts: number | null;
  threads_posts: number | null;
  x_posts: number | null;
  yt_posts: number | null;
  tt_posts: number | null;
};

export type KpiKey = "users" | "avg_time_on_site_seconds";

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
  clicks: number;
  impressions: number;
  /** CTR en porcentaje: clics / impresiones * 100. */
  ctr: number;
  earnings: number;
};
