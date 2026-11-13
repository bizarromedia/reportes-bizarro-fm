export type XTopPost = {
  id: string;
  text: string | null;
  likes: number;
  reposts: number;
  replies: number;
  quotes: number;
  interactions: number;
};

export type XWeek = {
  followers: number | null;
  /** Impresiones de la semana. Null hasta tener token de usuario. */
  impressions: number | null;
  interactions: number | null;
  topPosts: XTopPost[];
};

const API = "https://api.x.com/2";

/** Métricas de X para la semana con el bearer token (solo lectura pública). */
export async function fetchXWeek(startDate: string, endDate: string): Promise<XWeek> {
  const token = process.env.X_BEARER_TOKEN;
  const username = process.env.X_USERNAME ?? "bizarrofm";
  if (!token) throw new Error("Falta X_BEARER_TOKEN.");
  const headers = { authorization: `Bearer ${token}` };

  const userRes = await fetch(`${API}/users/by/username/${username}?user.fields=public_metrics`, { headers });
  const user = (await userRes.json()) as {
    data?: { id: string; public_metrics?: { followers_count: number } };
    errors?: unknown[];
    title?: string;
  };
  if (!userRes.ok || !user.data) throw new Error(`X usuario: ${user.title ?? JSON.stringify(user.errors ?? "")}`);

  const start = `${startDate}T00:00:00Z`;
  const end = new Date(Date.parse(`${endDate}T00:00:00Z`) + 86_400_000).toISOString();
  const tweetsRes = await fetch(
    `${API}/users/${user.data.id}/tweets?max_results=100&start_time=${start}&end_time=${end}&tweet.fields=public_metrics,created_at`,
    { headers },
  );
  const tweets = (await tweetsRes.json()) as {
    data?: { id: string; text: string; public_metrics: { like_count: number; retweet_count: number; reply_count: number; quote_count: number } }[];
    title?: string;
  };
  if (!tweetsRes.ok) throw new Error(`X tweets: ${tweets.title ?? "error"}`);

  const list = tweets.data ?? [];
  const topPosts: XTopPost[] = list
    .map((t) => {
      const m = t.public_metrics;
      return {
        id: t.id,
        text: t.text ? t.text.slice(0, 140) : null,
        likes: m.like_count,
        reposts: m.retweet_count,
        replies: m.reply_count,
        quotes: m.quote_count,
        interactions: m.like_count + m.retweet_count + m.reply_count + m.quote_count,
      };
    })
    .sort((a, b) => b.interactions - a.interactions)
    .slice(0, 3);

  const interactions = list.reduce((s, t) => {
    const m = t.public_metrics;
    return s + m.like_count + m.retweet_count + m.reply_count + m.quote_count;
  }, 0);

  return {
    followers: user.data.public_metrics?.followers_count ?? null,
    impressions: null,
    interactions,
    topPosts,
  };
}
