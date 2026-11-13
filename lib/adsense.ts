export type AdsenseWeekMetrics = {
  /** Ingresos estimados del periodo en la moneda de la cuenta. */
  earnings: number;
  /** Código de moneda devuelto por AdSense (p. ej. MXN). */
  currency: string;
};

/** Access token a partir del refresh token guardado tras el consentimiento OAuth. */
async function getAccessToken(): Promise<string> {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_ADSENSE_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Faltan GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET o GOOGLE_ADSENSE_REFRESH_TOKEN.");
  }

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const data = (await res.json()) as { access_token?: string; error?: string };
  if (!data.access_token) throw new Error(`OAuth AdSense: ${data.error ?? "sin access_token"}`);
  return data.access_token;
}

/** Ingresos estimados de AdSense para un rango de fechas (YYYY-MM-DD, ambos incluidos). */
export async function fetchAdsenseWeek(startDate: string, endDate: string): Promise<AdsenseWeekMetrics> {
  const accountId = process.env.ADSENSE_ACCOUNT_ID; // p. ej. pub-1234567890123456
  if (!accountId) throw new Error("Falta ADSENSE_ACCOUNT_ID.");

  const [sy, sm, sd] = startDate.split("-");
  const [ey, em, ed] = endDate.split("-");
  const params = new URLSearchParams({
    dateRange: "CUSTOM",
    "startDate.year": String(Number(sy)),
    "startDate.month": String(Number(sm)),
    "startDate.day": String(Number(sd)),
    "endDate.year": String(Number(ey)),
    "endDate.month": String(Number(em)),
    "endDate.day": String(Number(ed)),
    metrics: "ESTIMATED_EARNINGS",
  });

  const token = await getAccessToken();
  const res = await fetch(`https://adsense.googleapis.com/v2/accounts/${accountId}/reports:generate?${params}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const data = (await res.json()) as {
    totals?: { cells?: { value?: string }[] };
    rows?: { cells?: { value?: string }[] }[];
    headers?: { name: string; currencyCode?: string }[];
    error?: { message?: string };
  };
  if (!res.ok) throw new Error(`AdSense ${res.status}: ${data.error?.message ?? "error"}`);

  // Con un solo rango, el total viene en `totals` (y también en `rows[0]`).
  const earnings = Number(data.totals?.cells?.[0]?.value ?? data.rows?.[0]?.cells?.[0]?.value ?? 0);
  if (!Number.isFinite(earnings)) throw new Error("AdSense devolvió un valor de ingresos no numérico.");

  const currency = data.headers?.find((h) => h.name === "ESTIMATED_EARNINGS")?.currencyCode ?? "MXN";
  return { earnings: Math.round(earnings * 100) / 100, currency };
}
