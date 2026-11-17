import { formatInt } from "@/lib/format";
import { percentChange } from "@/lib/reports";
import type { WeeklyReport } from "@/lib/types";
import { MetricCard } from "@/components/MetricCard";

type Props = {
  views: WeeklyReport["threads_views"];
  interactions: WeeklyReport["threads_interactions"];
  topPosts: WeeklyReport["threads_top_posts"];
  previous: WeeklyReport | null;
};

export function ThreadsSection({ views, interactions, topPosts, previous }: Props) {
  const posts = topPosts ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MetricCard
          label="Vistas"
          value={views == null ? "—" : formatInt(views)}
          variation={percentChange(views, previous?.threads_views ?? null)}
          description={views == null ? "Sin datos esta semana" : "vistas de publicaciones en la semana"}
        />
        <MetricCard
          label="Interacciones"
          value={interactions == null ? "—" : formatInt(interactions)}
          variation={percentChange(interactions, previous?.threads_interactions ?? null)}
          description="me gusta, respuestas, reposts y citas"
        />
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
                <dl className="grid grid-cols-3 border-b-2 border-ink text-center">
                  <div className="py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Me gusta</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(post.likes)}</dd>
                  </div>
                  <div className="border-x-2 border-ink py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Respuestas</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(post.replies)}</dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Reposts</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(post.reposts + post.quotes)}</dd>
                  </div>
                </dl>
                <div className="flex-1 p-5">
                  <p className="text-ink">{post.text ?? "Publicación sin texto"}</p>
                  {post.permalink && (
                    <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-bold text-brand underline">
                      Ver en Threads
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
