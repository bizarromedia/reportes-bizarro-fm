import Anthropic from "@anthropic-ai/sdk";
import { buildBrandSystemPrompt } from "./brand-voice";
import { percentChange } from "./reports";

export const SUMMARY_MODEL = "claude-haiku-4-5-20251001";

export type WeekSnapshot = {
  week_start: string;
  users: number | null;
  avg_time_on_site_seconds: number | null;
  social_reach: number | null;
  social_interactions: number | null;
  followers: number | null;
  search_clicks: number | null;
  search_impressions: number | null;
  search_avg_position: number | null;
  ad_earnings: number | null;
  ad_currency?: string | null;
  fb_followers?: number | null;
  fb_reach?: number | null;
  fb_interactions?: number | null;
  ig_followers?: number | null;
  ig_reach?: number | null;
  ig_interactions?: number | null;
  threads_followers?: number | null;
  threads_views?: number | null;
  threads_interactions?: number | null;
  x_followers?: number | null;
  x_impressions?: number | null;
  x_interactions?: number | null;
  yt_subscribers?: number | null;
  yt_views?: number | null;
  yt_interactions?: number | null;
  mc_contacts?: number | null;
  mc_sent?: number | null;
  mc_opens?: number | null;
  mc_clicks?: number | null;
  tt_followers?: number | null;
  tt_views?: number | null;
  tt_interactions?: number | null;
  fb_posts?: number | null;
  ig_posts?: number | null;
  threads_posts?: number | null;
  x_posts?: number | null;
  yt_posts?: number | null;
  tt_posts?: number | null;
};

/** Genera 3 viñetas en español con Claude. Lanza error si la respuesta no tiene el formato esperado. */
export async function generateExecutiveSummary(
  current: WeekSnapshot,
  previous: WeekSnapshot | null,
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("Falta ANTHROPIC_API_KEY.");

  const client = new Anthropic({ apiKey });

  // Las variaciones se calculan en código: el modelo no hace aritmética.
  const payload = {
    semana: current.week_start,
    semana_anterior: previous?.week_start ?? null,
    moneda: current.ad_currency ?? "MXN",
    metricas: {
      usuarios_activos: pickMetric(current.users, previous?.users),
      tiempo_medio_sesion_segundos: pickMetric(
        current.avg_time_on_site_seconds,
        previous?.avg_time_on_site_seconds,
      ),
      ingresos_adsense: pickMetric(current.ad_earnings, previous?.ad_earnings),
      busqueda_clics: pickMetric(current.search_clicks, previous?.search_clicks),
      busqueda_impresiones: pickMetric(current.search_impressions, previous?.search_impressions),
      busqueda_posicion_media: pickMetric(current.search_avg_position, previous?.search_avg_position),
    },
  };

  const response = await client.messages.create({
    model: SUMMARY_MODEL,
    max_tokens: 500,
    system: buildBrandSystemPrompt(),
    messages: [
      {
        role: "user",
        content: `Datos de la semana (JSON). Usa solo estos datos:\n${JSON.stringify(payload, null, 2)}`,
      },
    ],
  });

  const text = response.content
    .filter((block): block is Extract<typeof block, { type: "text" }> => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  return validateBullets(text);
}

function pickMetric(current: number | null, previous: number | null | undefined) {
  const prev = previous ?? null;
  const change = percentChange(current, prev);
  return {
    valor: current,
    semana_anterior: prev,
    variacion_pct: change === null ? null : Number(change.toFixed(1)),
  };
}

/** Acepta exactamente 3 líneas que empiecen por "- " y devuelve el texto normalizado. */
export function validateBullets(text: string): string {
  const bullets = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "));

  if (bullets.length !== 3) {
    throw new Error(`Se esperaban 3 viñetas y llegaron ${bullets.length}.`);
  }

  return bullets.join("\n");
}
