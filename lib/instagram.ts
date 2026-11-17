export type InstagramTopPost = {
  id: string;
  permalink: string | null;
  caption: string | null;
  likes: number;
  comments: number;
  interactions: number;
};

export type InstagramWeek = {
  followers: number | null;
  /** Alcance de la semana (cuentas alcanzadas). */
  reach: number | null;
  /** Interacciones totales de la semana (insights). */
  interactions: number | null;
  topPosts: InstagramTopPost[];
  /** Número de publicaciones de la semana. */
  posts: number;
};

const GRAPH = "https://graph.facebook.com/v25.0";

/** Métricas de Instagram para la semana. Cada métrica que falle se deja en null. */
export async function fetchInstagramWeek(startDate: string, endDate: string): Promise<InstagramWeek> {
  const pageId = process.env.META_PAGE_ID;
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!pageId || !token) throw new Error("Faltan META_PAGE_ID o META_PAGE_ACCESS_TOKEN.");
  const t = encodeURIComponent(token);

  // ID de la cuenta de Instagram vinculada a la página.
  const pageRes = await fetch(`${GRAPH}/${pageId}?fields=instagram_business_account{id,followers_count}&access_token=${t}`);
  const page = (await pageRes.json()) as {
    instagram_business_account?: { id: string; followers_count?: number };
    error?: { message?: string };
  };
  const ig = page.instagram_business_account;
  if (!ig) throw new Error(`Instagram: ${page.error?.message ?? "sin cuenta vinculada"}`);

  const since = Math.floor(Date.parse(`${startDate}T00:00:00Z`) / 1000);
  const until = Math.floor((Date.parse(`${endDate}T00:00:00Z`) + 86_400_000) / 1000);

  // Publicaciones de la semana con likes y comentarios.
  const mediaRes = await fetch(
    `${GRAPH}/${ig.id}/media?fields=id,caption,permalink,like_count,comments_count&since=${since}&until=${until}&limit=100&access_token=${t}`,
  );
  const media = (await mediaRes.json()) as {
    data?: { id: string; caption?: string; permalink?: string; like_count?: number; comments_count?: number }[];
    error?: { message?: string };
  };
  if (!mediaRes.ok || !media.data) throw new Error(`Instagram media: ${media.error?.message ?? "sin datos"}`);

  const topPosts: InstagramTopPost[] = media.data
    .map((m) => {
      const likes = m.like_count ?? 0;
      const comments = m.comments_count ?? 0;
      return {
        id: m.id,
        permalink: m.permalink ?? null,
        caption: m.caption ? m.caption.slice(0, 140) : null,
        likes,
        comments,
        interactions: likes + comments,
      };
    })
    .sort((a, b) => b.interactions - a.interactions)
    .slice(0, 3);

  // Alcance e interacciones de la semana (insights a nivel cuenta).
  let reach: number | null = null;
  let interactions: number | null = null;
  const insRes = await fetch(
    `${GRAPH}/${ig.id}/insights?metric=reach,total_interactions&period=day&metric_type=total_value&since=${since}&until=${until}&access_token=${t}`,
  );
  const ins = (await insRes.json()) as { data?: { name: string; total_value?: { value: number } }[] };
  if (insRes.ok && ins.data) {
    reach = ins.data.find((m) => m.name === "reach")?.total_value?.value ?? null;
    interactions = ins.data.find((m) => m.name === "total_interactions")?.total_value?.value ?? null;
  }

  return { followers: ig.followers_count ?? null, reach, interactions, posts: media.data.length, topPosts };
}
