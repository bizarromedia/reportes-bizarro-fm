export type ThreadsTopPost = {
  id: string;
  permalink: string | null;
  text: string | null;
  likes: number;
  replies: number;
  reposts: number;
  quotes: number;
  interactions: number;
};

export type ThreadsWeek = {
  followers: number | null;
  /** Vistas de la semana (suma diaria). */
  views: number | null;
  /** Me gusta + respuestas + reposts + citas de la semana. */
  interactions: number | null;
  topPosts: ThreadsTopPost[];
  /** Número de publicaciones de la semana. */
  posts: number;
};

const GRAPH = "https://graph.threads.net/v1.0";

type Insight = { name: string; values?: { value: number }[]; total_value?: { value: number } };

async function insightValue(userOrPostId: string, metrics: string, token: string, since?: number, until?: number) {
  const range = since && until ? `&since=${since}&until=${until}` : "";
  const res = await fetch(`${GRAPH}/${userOrPostId}/threads_insights?metric=${metrics}${range}&access_token=${token}`);
  const data = (await res.json()) as { data?: Insight[]; error?: { message?: string } };
  if (!res.ok || !data.data) throw new Error(`Threads insights: ${data.error?.message ?? "sin datos"}`);
  return data.data;
}

const sumValues = (m?: Insight) => (m?.values ?? []).reduce((s, v) => s + (v.value ?? 0), 0);

/** Métricas de Threads para la semana. Cada métrica que falle se deja en null. */
export async function fetchThreadsWeek(startDate: string, endDate: string): Promise<ThreadsWeek> {
  const userId = process.env.THREADS_USER_ID;
  const token = process.env.THREADS_ACCESS_TOKEN;
  if (!userId || !token) throw new Error("Faltan THREADS_USER_ID o THREADS_ACCESS_TOKEN.");
  const t = encodeURIComponent(token);

  const since = Math.floor(Date.parse(`${startDate}T00:00:00Z`) / 1000);
  const until = Math.floor((Date.parse(`${endDate}T00:00:00Z`) + 86_400_000) / 1000);

  // Seguidores actuales.
  let followers: number | null = null;
  try {
    const f = await insightValue(userId, "followers_count", t);
    followers = f[0]?.total_value?.value ?? null;
  } catch {
    followers = null;
  }

  // Vistas e interacciones de la cuenta en la semana.
  const acc = await insightValue(userId, "views,likes,replies,reposts,quotes", t, since, until).catch(() => [] as Insight[]);
  const views = acc.find((m) => m.name === "views") ? sumValues(acc.find((m) => m.name === "views")) : null;
  const interactions = acc.length
    ? ["likes", "replies", "reposts", "quotes"].reduce((s, n) => {
        const m = acc.find((x) => x.name === n);
        return s + (m?.total_value?.value ?? sumValues(m));
      }, 0)
    : null;

  // Publicaciones de la semana.
  const postsRes = await fetch(
    `${GRAPH}/${userId}/threads?fields=id,text,permalink&since=${since}&until=${until}&limit=50&access_token=${t}`,
  );
  const posts = (await postsRes.json()) as { data?: { id: string; text?: string; permalink?: string }[]; error?: { message?: string } };
  if (!postsRes.ok || !posts.data) throw new Error(`Threads posts: ${posts.error?.message ?? "sin datos"}`);

  const topPosts: ThreadsTopPost[] = [];
  for (const p of posts.data) {
    const pi = await insightValue(p.id, "likes,replies,reposts,quotes", t).catch(() => [] as Insight[]);
    const val = (n: string) => {
      const m = pi.find((x) => x.name === n);
      return m?.total_value?.value ?? sumValues(m);
    };
    const likes = val("likes"), replies = val("replies"), reposts = val("reposts"), quotes = val("quotes");
    topPosts.push({
      id: p.id,
      permalink: p.permalink ?? null,
      text: p.text ? p.text.slice(0, 140) : null,
      likes,
      replies,
      reposts,
      quotes,
      interactions: likes + replies + reposts + quotes,
    });
  }
  topPosts.sort((a, b) => b.interactions - a.interactions);

  return { followers, views, interactions, posts: topPosts.length, topPosts: topPosts.slice(0, 3) };
}
