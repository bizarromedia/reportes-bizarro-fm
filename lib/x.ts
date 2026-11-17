import { createHmac, randomBytes } from "node:crypto";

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
  /** Impresiones orgánicas de la semana (requiere token de usuario). */
  impressions: number | null;
  interactions: number | null;
  topPosts: XTopPost[];
  /** Número de publicaciones de la semana. */
  posts: number;
};

const API = "https://api.x.com/2";

const enc = (s: string) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

/** Cabecera OAuth 1.0a (firma HMAC-SHA1) para endpoints con contexto de usuario. */
function oauth1Header(method: string, url: string, query: Record<string, string>): string {
  const key = process.env.X_API_KEY;
  const secret = process.env.X_API_SECRET;
  const token = process.env.X_ACCESS_TOKEN;
  const tokenSecret = process.env.X_ACCESS_SECRET;
  if (!key || !secret || !token || !tokenSecret) throw new Error("Faltan credenciales OAuth 1.0 de X.");

  const oauth: Record<string, string> = {
    oauth_consumer_key: key,
    oauth_nonce: randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: token,
    oauth_version: "1.0",
  };
  const all = { ...query, ...oauth };
  const params = Object.keys(all).sort().map((k) => `${enc(k)}=${enc(all[k])}`).join("&");
  const base = [method.toUpperCase(), enc(url), enc(params)].join("&");
  oauth.oauth_signature = createHmac("sha1", `${enc(secret)}&${enc(tokenSecret)}`).update(base).digest("base64");

  return "OAuth " + Object.keys(oauth).sort().map((k) => `${enc(k)}="${enc(oauth[k])}"`).join(", ");
}

/** Métricas de X para la semana: seguidores (bearer) y publicaciones con impresiones (OAuth 1.0a). */
export async function fetchXWeek(startDate: string, endDate: string): Promise<XWeek> {
  const bearer = process.env.X_BEARER_TOKEN;
  const username = process.env.X_USERNAME ?? "bizarrofm";
  if (!bearer) throw new Error("Falta X_BEARER_TOKEN.");

  const userRes = await fetch(`${API}/users/by/username/${username}?user.fields=public_metrics`, {
    headers: { authorization: `Bearer ${bearer}` },
  });
  const user = (await userRes.json()) as {
    data?: { id: string; public_metrics?: { followers_count: number } };
    title?: string;
  };
  if (!userRes.ok || !user.data) throw new Error(`X usuario: ${user.title ?? "error"}`);

  // Publicaciones de la semana con métricas orgánicas (impresiones) y públicas (interacciones).
  const start = `${startDate}T00:00:00Z`;
  const end = new Date(Date.parse(`${endDate}T00:00:00Z`) + 86_400_000).toISOString();
  const url = `${API}/users/${user.data.id}/tweets`;
  const query = {
    max_results: "100",
    start_time: start,
    end_time: end,
    "tweet.fields": "public_metrics,organic_metrics,created_at",
  };
  const tweetsRes = await fetch(`${url}?${new URLSearchParams(query)}`, {
    headers: { authorization: oauth1Header("GET", url, query) },
  });
  const tweets = (await tweetsRes.json()) as {
    data?: {
      id: string;
      text: string;
      public_metrics: { like_count: number; retweet_count: number; reply_count: number; quote_count: number };
      organic_metrics?: { impression_count: number };
    }[];
    title?: string;
    detail?: string;
  };
  if (!tweetsRes.ok) throw new Error(`X tweets: ${tweets.title ?? tweets.detail ?? "error"}`);

  const list = tweets.data ?? [];
  const interactionsOf = (t: (typeof list)[number]) => {
    const m = t.public_metrics;
    return m.like_count + m.retweet_count + m.reply_count + m.quote_count;
  };
  const topPosts: XTopPost[] = list
    .map((t) => ({
      id: t.id,
      text: t.text ? t.text.slice(0, 140) : null,
      likes: t.public_metrics.like_count,
      reposts: t.public_metrics.retweet_count,
      replies: t.public_metrics.reply_count,
      quotes: t.public_metrics.quote_count,
      interactions: interactionsOf(t),
    }))
    .sort((a, b) => b.interactions - a.interactions)
    .slice(0, 3);

  const impressions = list.reduce((s, t) => s + (t.organic_metrics?.impression_count ?? 0), 0);

  return {
    followers: user.data.public_metrics?.followers_count ?? null,
    impressions: list.length ? impressions : null,
    interactions: list.reduce((s, t) => s + interactionsOf(t), 0),
    posts: list.length,
    topPosts,
  };
}
