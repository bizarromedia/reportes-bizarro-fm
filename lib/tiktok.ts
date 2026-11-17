import { getSupabaseAdmin } from "./supabase-admin";

export type TikTokTopVideo = {
  id: string;
  title: string | null;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  interactions: number;
};

export type TikTokWeek = {
  followers: number | null;
  views: number | null;
  interactions: number | null;
  topVideos: TikTokTopVideo[];
  /** Número de videos publicados en la semana. */
  posts: number;
};

const API = "https://open.tiktokapis.com/v2";
const PROVIDER = "tiktok";

/**
 * Access token de TikTok. TikTok rota el refresh token en cada renovación, así que el último
 * se guarda en Supabase (tabla integration_tokens). Si aún no existe, se toma TIKTOK_REFRESH_TOKEN.
 */
async function accessToken(): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from("integration_tokens").select("refresh_token").eq("provider", PROVIDER).maybeSingle();
  const refreshToken = data?.refresh_token ?? process.env.TIKTOK_REFRESH_TOKEN;
  if (!refreshToken) throw new Error("Falta TIKTOK_REFRESH_TOKEN (autorización de TikTok pendiente).");

  const res = await fetch(`${API}/oauth/token/`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_key: process.env.TIKTOK_CLIENT_KEY ?? "",
      client_secret: process.env.TIKTOK_CLIENT_SECRET ?? "",
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  const json = (await res.json()) as { access_token?: string; refresh_token?: string; error_description?: string };
  if (!json.access_token) throw new Error(`TikTok OAuth: ${json.error_description ?? "sin access_token"}`);

  if (json.refresh_token) {
    await supabase
      .from("integration_tokens")
      .upsert({ provider: PROVIDER, refresh_token: json.refresh_token, updated_at: new Date().toISOString() }, { onConflict: "provider" });
  }
  return json.access_token;
}

/** Métricas de TikTok para la semana (seguidores, vistas y top 3 videos). */
export async function fetchTikTokWeek(startDate: string, endDate: string): Promise<TikTokWeek> {
  const token = await accessToken();
  const H = { authorization: `Bearer ${token}`, "content-type": "application/json" };

  // Seguidores.
  const userRes = await fetch(`${API}/user/info/?fields=follower_count,likes_count,video_count`, { headers: H });
  const user = (await userRes.json()) as { data?: { user?: { follower_count?: number } }; error?: { message?: string } };
  if (!userRes.ok || !user.data?.user) throw new Error(`TikTok usuario: ${user.error?.message ?? "error"}`);
  const followers = user.data.user.follower_count ?? null;

  // Videos recientes, filtrados a la semana por fecha de creación.
  const start = Math.floor(Date.parse(`${startDate}T00:00:00Z`) / 1000);
  const end = Math.floor((Date.parse(`${endDate}T00:00:00Z`) + 86_400_000) / 1000);
  const videos: { id: string; title?: string; create_time: number; view_count?: number; like_count?: number; comment_count?: number; share_count?: number }[] = [];
  let cursor: number | undefined;
  for (let page = 0; page < 5; page++) {
    const vRes = await fetch(`${API}/video/list/?fields=id,title,create_time,view_count,like_count,comment_count,share_count`, {
      method: "POST",
      headers: H,
      body: JSON.stringify({ max_count: 20, ...(cursor ? { cursor } : {}) }),
    });
    const v = (await vRes.json()) as {
      data?: { videos?: typeof videos; cursor?: number; has_more?: boolean };
      error?: { message?: string };
    };
    if (!vRes.ok || !v.data) throw new Error(`TikTok videos: ${v.error?.message ?? "error"}`);
    for (const item of v.data.videos ?? []) {
      if (item.create_time >= start && item.create_time < end) videos.push(item);
    }
    const oldest = (v.data.videos ?? []).at(-1)?.create_time ?? 0;
    if (!v.data.has_more || oldest < start) break;
    cursor = v.data.cursor;
  }

  const topVideos: TikTokTopVideo[] = videos
    .map((x) => {
      const likes = x.like_count ?? 0, comments = x.comment_count ?? 0, shares = x.share_count ?? 0;
      return { id: x.id, title: x.title ?? null, views: x.view_count ?? 0, likes, comments, shares, interactions: likes + comments + shares };
    })
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  return {
    followers,
    views: videos.reduce((s, x) => s + (x.view_count ?? 0), 0),
    interactions: videos.reduce((s, x) => s + (x.like_count ?? 0) + (x.comment_count ?? 0) + (x.share_count ?? 0), 0),
    posts: videos.length,
    topVideos,
  };
}
