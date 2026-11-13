import { formatInt } from "@/lib/format";
import type { WeeklyReport } from "@/lib/types";

type Props = {
  reach: WeeklyReport["fb_reach"];
  interactions: WeeklyReport["fb_interactions"];
  topPosts: WeeklyReport["fb_top_posts"];
};

const PENDING = "Pendiente de permiso";

export function FacebookSection({ reach, interactions, topPosts }: Props) {
  const posts = topPosts ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Alcance</p>
          <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
            {reach == null ? "—" : formatInt(reach)}
          </p>
          <p className="mt-4 text-sm text-ink/60">{reach == null ? PENDING : "personas alcanzadas en la semana"}</p>
        </article>
        <article className="panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Interacciones</p>
          <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
            {interactions == null ? "—" : formatInt(interactions)}
          </p>
          <p className="mt-4 text-sm text-ink/60">
            {interactions == null ? PENDING : "me gusta, comentarios y compartidos"}
          </p>
        </article>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-black uppercase tracking-[0.14em] text-ink">Top 3 de la semana</h3>
        {posts.length === 0 ? (
          <div className="panel p-5">
            <p className="text-sm text-ink/60">No hay publicaciones registradas en esta semana.</p>
          </div>
        ) : (
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {posts.map((post, i) => (
              <li key={post.id} className="panel flex flex-col">
                <div className="flex items-center justify-between border-b-2 border-ink px-5 py-3">
                  <span className="text-3xl font-black leading-none text-brand">{i + 1}</span>
                  <span className="text-sm font-bold text-ink">
                    {post.interactions == null
                      ? `${formatInt(post.shares)} compartidos`
                      : `${formatInt(post.interactions)} interacciones`}
                  </span>
                </div>
                <dl className="grid grid-cols-3 border-b-2 border-ink text-center">
                  <div className="py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Me gusta</dt>
                    <dd className="text-xl font-black text-ink">{post.likes == null ? "—" : formatInt(post.likes)}</dd>
                  </div>
                  <div className="border-x-2 border-ink py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Comentarios</dt>
                    <dd className="text-xl font-black text-ink">{post.comments == null ? "—" : formatInt(post.comments)}</dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Compartidos</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(post.shares)}</dd>
                  </div>
                </dl>
                {post.permalink ? (
                  <iframe
                    src={`https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(post.permalink)}&show_text=true&width=500`}
                    title={`Publicación ${i + 1} de Facebook`}
                    loading="lazy"
                    allowFullScreen
                    className="h-[520px] w-full border-0"
                  />
                ) : (
                  <p className="p-5 text-ink">{post.message ?? "Publicación sin texto"}</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
