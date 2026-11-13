export type FacebookPageSnapshot = {
  /** Seguidores de la página en el momento de la consulta. */
  followers: number;
};

/** Seguidores actuales de la página de Facebook (Graph API). Requiere META_PAGE_ACCESS_TOKEN. */
export async function fetchFacebookFollowers(): Promise<FacebookPageSnapshot> {
  const pageId = process.env.META_PAGE_ID;
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!pageId || !token) throw new Error("Faltan META_PAGE_ID o META_PAGE_ACCESS_TOKEN.");

  const url = `https://graph.facebook.com/v27.0/${pageId}?fields=followers_count&access_token=${encodeURIComponent(token)}`;
  const res = await fetch(url);
  const data = (await res.json()) as { followers_count?: number; error?: { message?: string } };
  if (!res.ok || data.followers_count == null) {
    throw new Error(`Facebook: ${data.error?.message ?? "sin followers_count"}`);
  }
  return { followers: data.followers_count };
}

const GRAPH = "https://graph.facebook.com/v25.0";

export type FacebookTopPost = {
  id: string;
  message: string | null;
  permalink: string | null;
  /** Likes + comentarios + compartidos; null si no hay permisos para leerlos. */
  interactions: number | null;
  shares: number;
};

export type FacebookWeek = {
  /** Alcance (personas alcanzadas). Null hasta tener el permiso read_insights. */
  reach: number | null;
  /** Suma de interacciones de las publicaciones de la semana. Null si no hay permisos. */
  interactions: number | null;
  topPosts: FacebookTopPost[];
};

type GraphList<T> = { data?: T[]; error?: { message?: string } };

/** Publicaciones de la semana con sus interacciones. Cada métrica que falle se deja en null. */
export async function fetchFacebookWeek(startDate: string, endDate: string): Promise<FacebookWeek> {
  const pageId = process.env.META_PAGE_ID;
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!pageId || !token) throw new Error("Faltan META_PAGE_ID o META_PAGE_ACCESS_TOKEN.");
  const t = encodeURIComponent(token);

  const since = Math.floor(Date.parse(`${startDate}T00:00:00Z`) / 1000);
  const until = Math.floor((Date.parse(`${endDate}T00:00:00Z`) + 86_400_000) / 1000);

  // 1) Publicaciones del periodo (permiso pages_read_engagement).
  const postsRes = await fetch(
    `${GRAPH}/${pageId}/posts?fields=id,message,permalink_url,shares&since=${since}&until=${until}&limit=100&access_token=${t}`,
  );
  const posts = (await postsRes.json()) as GraphList<{
    id: string;
    message?: string;
    permalink_url?: string;
    shares?: { count: number };
  }>;
  if (!postsRes.ok || !posts.data) throw new Error(`Facebook posts: ${posts.error?.message ?? "sin datos"}`);

  // 2) Likes y comentarios en lote. Si el token no tiene permiso, se dejan en null.
  const ids = posts.data.map((p) => p.id);
  const reactions = new Map<string, number>();
  if (ids.length > 0) {
    const batchRes = await fetch(
      `${GRAPH}/?ids=${ids.join(",")}&fields=likes.summary(true).limit(0),comments.summary(true).limit(0)&access_token=${t}`,
    );
    const batch = (await batchRes.json()) as Record<string, {
      likes?: { summary?: { total_count: number } };
      comments?: { summary?: { total_count: number } };
    }> & { error?: unknown };
    if (batchRes.ok && !("error" in batch)) {
      for (const id of ids) {
        const item = batch[id];
        if (!item) continue;
        reactions.set(id, (item.likes?.summary?.total_count ?? 0) + (item.comments?.summary?.total_count ?? 0));
      }
    }
  }

  const topPosts: FacebookTopPost[] = posts.data.map((p) => {
    const shares = p.shares?.count ?? 0;
    const base = reactions.get(p.id);
    return {
      id: p.id,
      message: p.message ? p.message.slice(0, 140) : null,
      permalink: p.permalink_url ?? null,
      interactions: base == null ? null : base + shares,
      shares,
    };
  });

  const measured = topPosts.filter((p) => p.interactions != null);
  const interactions = measured.length > 0 ? measured.reduce((sum, p) => sum + (p.interactions ?? 0), 0) : null;
  const ranked = [...topPosts].sort((a, b) => (b.interactions ?? b.shares) - (a.interactions ?? a.shares));

  // 3) Alcance: métrica de insights (requiere read_insights). Si no hay datos, null.
  let reach: number | null = null;
  const insightsRes = await fetch(
    `${GRAPH}/${pageId}/insights?metric=page_total_media_view_unique&period=day&since=${since}&until=${until}&access_token=${t}`,
  );
  const insights = (await insightsRes.json()) as GraphList<{ values?: { value: number }[] }>;
  if (insightsRes.ok && insights.data && insights.data[0]?.values?.length) {
    reach = insights.data[0].values.reduce((sum, v) => sum + (v.value ?? 0), 0);
  }

  return { reach, interactions, topPosts: ranked.slice(0, 3) };
}
