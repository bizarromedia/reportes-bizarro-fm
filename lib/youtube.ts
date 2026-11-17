export type YouTubeTopVideo = {
  id: string;
  title: string | null;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  interactions: number;
};

export type YouTubeWeek = {
  subscribers: number | null;
  views: number | null;
  interactions: number | null;
  topVideos: YouTubeTopVideo[];
  /** Número de videos publicados en la semana (aproximado si la API lo devuelve así). */
  posts: number | null;
};

const ANALYTICS = "https://youtubeanalytics.googleapis.com/v2/reports";
const DATA = "https://www.googleapis.com/youtube/v3";

async function accessToken(): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_OAUTH_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET ?? "",
      refresh_token: process.env.GOOGLE_YOUTUBE_REFRESH_TOKEN ?? "",
      grant_type: "refresh_token",
    }),
  });
  const data = (await res.json()) as { access_token?: string; error?: string };
  if (!data.access_token) throw new Error(`YouTube OAuth: ${data.error ?? "sin access_token"}`);
  return data.access_token;
}

/** Métricas de YouTube del canal para la semana (YouTube Analytics + Data API). */
export async function fetchYouTubeWeek(startDate: string, endDate: string): Promise<YouTubeWeek> {
  const channelId = process.env.YOUTUBE_CHANNEL_ID;
  if (!channelId) throw new Error("Falta YOUTUBE_CHANNEL_ID.");
  const token = await accessToken();
  const H = { authorization: `Bearer ${token}` };
  const ids = `channel==${channelId}`;

  // Suscriptores actuales.
  const chRes = await fetch(`${DATA}/channels?part=statistics&id=${channelId}`, { headers: H });
  const ch = (await chRes.json()) as { items?: { statistics?: { subscriberCount?: string } }[] };
  const subscribers = ch.items?.[0]?.statistics?.subscriberCount != null ? Number(ch.items[0].statistics.subscriberCount) : null;

  // Totales de la semana.
  const totalsQ = new URLSearchParams({
    ids,
    startDate,
    endDate,
    metrics: "views,likes,comments,shares",
  });
  const totRes = await fetch(`${ANALYTICS}?${totalsQ}`, { headers: H });
  const tot = (await totRes.json()) as { rows?: number[][]; error?: { message?: string } };
  if (!totRes.ok || !tot.rows) throw new Error(`YouTube analytics: ${tot.error?.message ?? "sin datos"}`);
  const [views, likes, comments, shares] = tot.rows[0] ?? [0, 0, 0, 0];
  const interactions = likes + comments + shares;

  // Videos con más vistas de la semana.
  const vidQ = new URLSearchParams({
    ids,
    startDate,
    endDate,
    metrics: "views,likes,comments,shares",
    dimensions: "video",
    sort: "-views",
    maxResults: "10",
  });
  const vidRes = await fetch(`${ANALYTICS}?${vidQ}`, { headers: H });
  const vid = (await vidRes.json()) as { rows?: (string | number)[][] };
  const rows = vid.rows ?? [];

  // Títulos de los videos.
  const videoIds = rows.map((r) => String(r[0])).slice(0, 10);
  const titles = new Map<string, string>();
  if (videoIds.length) {
    const tRes = await fetch(`${DATA}/videos?part=snippet&id=${videoIds.join(",")}`, { headers: H });
    const t = (await tRes.json()) as { items?: { id: string; snippet?: { title?: string } }[] };
    for (const item of t.items ?? []) titles.set(item.id, item.snippet?.title ?? "");
  }

  const topVideos: YouTubeTopVideo[] = rows
    .map((r) => {
      const id = String(r[0]);
      const v = Number(r[1] ?? 0), l = Number(r[2] ?? 0), c = Number(r[3] ?? 0), s = Number(r[4] ?? 0);
      return { id, title: titles.get(id) ?? null, views: v, likes: l, comments: c, shares: s, interactions: l + c + s };
    })
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  // Videos publicados en la semana (Data API: search con publishedAfter/publishedBefore).
  const publishedAfter = new Date(Date.parse(`${startDate}T00:00:00Z`)).toISOString();
  const publishedBefore = new Date(Date.parse(`${endDate}T00:00:00Z`) + 86_400_000).toISOString();
  const searchQ = new URLSearchParams({
    part: "id",
    channelId,
    type: "video",
    publishedAfter,
    publishedBefore,
    maxResults: "1",
  });
  const searchRes = await fetch(`${DATA}/search?${searchQ}`, { headers: H });
  const searchData = (await searchRes.json()) as { pageInfo?: { totalResults?: number } };
  const posts = searchRes.ok && searchData.pageInfo?.totalResults != null ? searchData.pageInfo.totalResults : null;

  return { subscribers, views: Number(views), interactions: Number(interactions), posts, topVideos };
}
