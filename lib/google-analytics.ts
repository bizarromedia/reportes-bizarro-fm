import { BetaAnalyticsDataClient } from "@google-analytics/data";

export type GaWeekMetrics = {
  /** Usuarios activos en el periodo. */
  activeUsers: number;
  /** Duración media de sesión en segundos. */
  avgSessionSeconds: number;
};

/**
 * Consulta GA4 (Data API) para el rango de fechas indicado (YYYY-MM-DD, ambos incluidos).
 * Credenciales: cuenta de servicio con acceso de lector a la propiedad GA4.
 */
export async function fetchGaWeek(startDate: string, endDate: string): Promise<GaWeekMetrics> {
  const propertyId = process.env.GA4_PROPERTY_ID;
  const rawCredentials = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

  if (!propertyId || !rawCredentials) {
    throw new Error("Faltan GA4_PROPERTY_ID o GOOGLE_SERVICE_ACCOUNT_JSON.");
  }

  const credentials = JSON.parse(rawCredentials) as { client_email: string; private_key: string };
  const client = new BetaAnalyticsDataClient({
    credentials: { client_email: credentials.client_email, private_key: credentials.private_key },
  });

  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate, endDate }],
    metrics: [{ name: "activeUsers" }, { name: "averageSessionDuration" }],
  });

  const values = response.rows?.[0]?.metricValues ?? [];
  const activeUsers = Number(values[0]?.value ?? 0);
  const avgSessionSeconds = Number(values[1]?.value ?? 0);

  if (!Number.isFinite(activeUsers) || !Number.isFinite(avgSessionSeconds)) {
    throw new Error("GA4 devolvió métricas no numéricas.");
  }

  return { activeUsers, avgSessionSeconds };
}
