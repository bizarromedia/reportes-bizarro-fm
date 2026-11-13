import { GoogleAuth } from "google-auth-library";

export type SearchWeekMetrics = {
  /** Clics totales de búsqueda orgánica en el periodo. */
  clicks: number;
  /** Impresiones totales en el periodo. */
  impressions: number;
  /** Posición media en resultados (menor es mejor), o null si no hay datos. */
  avgPosition: number | null;
};

type SearchAnalyticsResponse = {
  rows?: { clicks: number; impressions: number; position: number }[];
};

/**
 * Consulta Search Console (searchAnalytics.query) para el sitio indicado en SEARCH_CONSOLE_SITE_URL.
 * Usa la misma cuenta de servicio que GA4 (permiso de solo lectura en la propiedad).
 * Nota: Search Console tiene un retraso de ~2-3 días; los últimos días del rango pueden estar incompletos.
 */
export async function fetchSearchConsoleWeek(startDate: string, endDate: string): Promise<SearchWeekMetrics> {
  const siteUrl = process.env.SEARCH_CONSOLE_SITE_URL;
  const rawCredentials = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

  if (!siteUrl || !rawCredentials) {
    throw new Error("Faltan SEARCH_CONSOLE_SITE_URL o GOOGLE_SERVICE_ACCOUNT_JSON.");
  }

  const auth = new GoogleAuth({
    credentials: JSON.parse(rawCredentials),
    scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
  });
  const client = await auth.getClient();

  const url = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
  const response = await client.request<SearchAnalyticsResponse>({
    url,
    method: "POST",
    data: { startDate, endDate, type: "web" },
  });

  // Sin dimensiones, la API devuelve una única fila con los totales del periodo.
  const row = response.data.rows?.[0];

  return {
    clicks: Math.round(row?.clicks ?? 0),
    impressions: Math.round(row?.impressions ?? 0),
    avgPosition: row ? Number(row.position.toFixed(1)) : null,
  };
}
