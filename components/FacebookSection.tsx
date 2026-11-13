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

      <div className="panel p-5 sm:p-6">
        <h3 className="text-sm font-black uppercase tracking-[0.14em] text-ink">Top 3 de la semana</h3>
        {posts.length === 0 ? (
          <p className="mt-4 text-sm text-ink/60">No hay publicaciones registradas en esta semana.</p>
        ) : (
          <ol className="mt-4 divide-y-2 divide-ink">
            {posts.map((post, i) => (
              <li key={post.id} className="flex items-start gap-4 py-4">
                <span className="text-3xl font-black leading-none text-brand">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-ink">{post.message ?? "Publicación sin texto"}</p>
                  <p className="mt-1 text-sm text-ink/60">
                    {post.interactions == null
                      ? `${formatInt(post.shares)} compartidos · interacciones pendientes de permiso`
                      : `${formatInt(post.interactions)} interacciones`}
                    {post.permalink && (
                      <>
                        {" · "}
                        <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="font-bold text-brand underline">
                          Ver publicación
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
