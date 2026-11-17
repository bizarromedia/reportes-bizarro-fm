import { NextResponse, type NextRequest } from "next/server";
import { verifyCronRequest } from "@/lib/cron-auth";
import { generateExecutiveSummary, type WeekSnapshot } from "@/lib/executive-summary";
import { fetchAdsenseWeek } from "@/lib/adsense";
import { fetchFacebookFollowers, fetchFacebookWeek } from "@/lib/facebook";
import { fetchInstagramWeek } from "@/lib/instagram";
import { fetchThreadsWeek } from "@/lib/threads";
import { fetchXWeek } from "@/lib/x";
import { fetchYouTubeWeek } from "@/lib/youtube";
import { previousFullWeek } from "@/lib/week";
import { fetchMailchimpCampaigns, fetchMailchimpSnapshot } from "@/lib/mailchimp";
import { fetchTikTokWeek } from "@/lib/tiktok";
import { fetchGaWeek } from "@/lib/google-analytics";
import { fetchSearchConsoleWeek } from "@/lib/search-console";
import { REPORTS_TABLE } from "@/lib/reports";
import { getSupabaseAdmin } from "@/lib/supabase-admin";


/**
 * GET /api/cron/update-metrics
 * Lo invoca Vercel Cron (ver vercel.json) con `Authorization: Bearer $CRON_SECRET`.
 *
 * 1. Lee de GA4 usuarios activos y duración media de sesión de los últimos 7 días (hasta ayer).
 * 2. Lee de Search Console clics, impresiones y posición media de búsqueda orgánica del mismo periodo.
 *    Toma los datos de redes sociales ya guardados en la tabla para esa semana y el periodo anterior.
 * 3. Genera el resumen ejecutivo (3 viñetas) con Claude y guarda el registro semanal (upsert).
 *
 * Si la generación del resumen falla, no se guarda nada: la siguiente ejecución lo reintenta.
 */
export async function GET(request: NextRequest) {
  const auth = verifyCronRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const clientSlug = process.env.CRON_CLIENT_SLUG ?? "bizarro-fm";

  // Semana completa anterior: lunes a domingo, en hora de Ciudad de México.
  const { weekStart, weekEnd } = previousFullWeek();

  try {
    const supabase = getSupabaseAdmin();

    // 1) Google Analytics y Search Console (en paralelo)
    const [ga, search, ads, fb] = await Promise.all([
      fetchGaWeek(weekStart, weekEnd),
      fetchSearchConsoleWeek(weekStart, weekEnd),
      fetchAdsenseWeek(weekStart, weekEnd),
      fetchFacebookFollowers(),
    ]);
    // Instagram semanal. Si falla, se guarda sin estos datos.
    const igWeek = await fetchInstagramWeek(weekStart, weekEnd).catch((err) => {
      console.error("[cron/instagram-week]", err instanceof Error ? err.message : err);
      return null;
    });
    // Threads semanal. Si falla, se guarda sin estos datos.
    const threadsWeek = await fetchThreadsWeek(weekStart, weekEnd).catch((err) => {
      console.error("[cron/threads-week]", err instanceof Error ? err.message : err);
      return null;
    });
    // X semanal. Si falla, se guarda sin estos datos.
    const xWeek = await fetchXWeek(weekStart, weekEnd).catch((err) => {
      console.error("[cron/x-week]", err instanceof Error ? err.message : err);
      return null;
    });
    // YouTube semanal. Si falla, se guarda sin estos datos.
    const ytWeek = await fetchYouTubeWeek(weekStart, weekEnd).catch((err) => {
      console.error("[cron/youtube-week]", err instanceof Error ? err.message : err);
      return null;
    });
    // Mailchimp: contactos únicos suscritos. Si falla, se guarda sin estos datos.
    const mc = await fetchMailchimpSnapshot().catch((err) => {
      console.error("[cron/mailchimp]", err instanceof Error ? err.message : err);
      return null;
    });
    const mcCampaigns = await fetchMailchimpCampaigns(weekStart, weekEnd).catch((err) => {
      console.error("[cron/mailchimp-campaigns]", err instanceof Error ? err.message : err);
      return null;
    });
    // TikTok semanal. Si falla (p. ej. app en revisión), se guarda sin estos datos.
    const ttWeek = await fetchTikTokWeek(weekStart, weekEnd).catch((err) => {
      console.error("[cron/tiktok-week]", err instanceof Error ? err.message : err);
      return null;
    });
    // Facebook semanal (publicaciones, alcance). Si falla, se guarda sin estos datos.
    const fbWeek = await fetchFacebookWeek(weekStart, weekEnd).catch((err) => {
      console.error("[cron/facebook-week]", err instanceof Error ? err.message : err);
      return null;
    });

    // 2) Histórico guardado: semana actual (si ya existe) y la anterior.
    const { data, error: readError } = await supabase
      .from(REPORTS_TABLE)
      .select(
        "week_start, users, avg_time_on_site_seconds, social_reach, social_interactions, followers, search_clicks, search_impressions, search_avg_position",
      )
      .eq("client_slug", clientSlug)
      .lte("week_start", weekEnd)
      .order("week_start", { ascending: false })
      .limit(2);

    if (readError) throw new Error(`Lectura en Supabase: ${readError.message}`);

    const stored = (data ?? []) as WeekSnapshot[];
    const existing = stored.find((row) => row.week_start === weekStart) ?? null;
    const previous = stored.find((row) => row.week_start < weekStart) ?? null;

    const snapshot: WeekSnapshot = {
      week_start: weekStart,
      users: ga.activeUsers,
      avg_time_on_site_seconds: Math.round(ga.avgSessionSeconds),
      // Redes sociales: se conservan los valores ya cargados en la tabla para esta semana.
      social_reach: existing?.social_reach ?? null,
      social_interactions: existing?.social_interactions ?? null,
      followers: existing?.followers ?? null,
      search_clicks: search.clicks,
      search_impressions: search.impressions,
      search_avg_position: search.avgPosition,
      ad_earnings: ads.earnings,
      ad_currency: ads.currency,
      fb_followers: fb.followers,
      fb_reach: fbWeek?.reach ?? null,
      fb_interactions: fbWeek?.interactions ?? null,
      ig_followers: igWeek?.followers ?? null,
      ig_reach: igWeek?.reach ?? null,
      ig_interactions: igWeek?.interactions ?? null,
      threads_followers: threadsWeek?.followers ?? null,
      threads_views: threadsWeek?.views ?? null,
      threads_interactions: threadsWeek?.interactions ?? null,
      x_followers: xWeek?.followers ?? null,
      x_impressions: xWeek?.impressions ?? null,
      x_interactions: xWeek?.interactions ?? null,
      yt_subscribers: ytWeek?.subscribers ?? null,
      yt_views: ytWeek?.views ?? null,
      yt_interactions: ytWeek?.interactions ?? null,
      mc_contacts: mc?.uniqueContacts ?? null,
      mc_sent: mcCampaigns?.sent ?? null,
      mc_opens: mcCampaigns?.opens ?? null,
      mc_clicks: mcCampaigns?.clicks ?? null,
      tt_followers: ttWeek?.followers ?? null,
      tt_views: ttWeek?.views ?? null,
      tt_interactions: ttWeek?.interactions ?? null,
      fb_posts: fbWeek?.posts ?? null,
      ig_posts: igWeek?.posts ?? null,
      threads_posts: threadsWeek?.posts ?? null,
      x_posts: xWeek?.posts ?? null,
      yt_posts: ytWeek?.posts ?? null,
      tt_posts: ttWeek?.posts ?? null,
    };

    // 3) Resumen con Claude y guardado
    const ai_summary = await generateExecutiveSummary(snapshot, previous);

    const { error: writeError } = await supabase
      .from(REPORTS_TABLE)
      .upsert(
        { client_slug: clientSlug, ...snapshot, ai_summary, fb_top_posts: fbWeek?.topPosts ?? null, ig_top_posts: igWeek?.topPosts ?? null, threads_top_posts: threadsWeek?.topPosts ?? null, x_top_posts: xWeek?.topPosts ?? null, yt_top_videos: ytWeek?.topVideos ?? null, mc_lists: mc?.lists ?? null, tt_top_videos: ttWeek?.topVideos ?? null },
        { onConflict: "client_slug,week_start" },
      );

    if (writeError) throw new Error(`Escritura en Supabase: ${writeError.message}`);

    return NextResponse.json({
      ok: true,
      client_slug: clientSlug,
      week_start: weekStart,
      week_end: weekEnd,
      saved: snapshot,
      social_data_from_table: existing !== null,
      ai_summary,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    console.error("[cron/update-metrics]", message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
