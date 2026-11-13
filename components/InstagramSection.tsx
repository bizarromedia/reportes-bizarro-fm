import { formatInt } from "@/lib/format";
import type { WeeklyReport } from "@/lib/types";

type Props = {
  reach: WeeklyReport["ig_reach"];
  interactions: WeeklyReport["ig_interactions"];
  topPosts: WeeklyReport["ig_top_posts"];
};

const PENDING = "Sin datos esta semana";

/** Enlace de inserción de Instagram a partir del permalink de la publicación. */
const embedUrl = (permalink: string) => `${permalink.replace(/\/?$/, "/")}embed`;

export function InstagramSection({ reach, interactions, topPosts }: Props) {
  const posts = topPosts ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Alcance</p>
          <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
            {reach == null ? "—" : formatInt(reach)}
          </p>
          <p className="mt-4 text-sm text-ink/60">{reach == null ? PENDING : "cuentas alcanzadas en la semana"}</p>
        </article>
        <article className="panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Interacciones</p>
          <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
            {interactions == null ? "—" : formatInt(interactions)}
          </p>
          <p className="mt-4 text-sm text-ink/60">{interactions == null ? PENDING : "interacciones totales en la semana"}</p>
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
                  <span className="text-sm font-bold text-ink">{formatInt(post.interactions)} interacciones</span>
                </div>
                <dl className="grid grid-cols-2 border-b-2 border-ink text-center">
                  <div className="py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Me gusta</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(post.likes)}</dd>
                  </div>
                  <div className="border-l-2 border-ink py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Comentarios</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(post.comments)}</dd>
                  </div>
                </dl>
                {post.permalink ? (
                  <iframe
                    src={embedUrl(post.permalink)}
                    title={`Publicación ${i + 1} de Instagram`}
                    loading="lazy"
                    allowFullScreen
                    className="h-[520px] w-full border-0"
                  />
                ) : (
                  <p className="p-5 text-ink">{post.caption ?? "Publicación sin texto"}</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
