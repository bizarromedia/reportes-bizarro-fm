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
