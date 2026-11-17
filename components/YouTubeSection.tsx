import { formatInt } from "@/lib/format";
import { percentChange } from "@/lib/reports";
import type { WeeklyReport } from "@/lib/types";
import { MetricCard } from "@/components/MetricCard";

type Props = {
  views: WeeklyReport["yt_views"];
  interactions: WeeklyReport["yt_interactions"];
  topVideos: WeeklyReport["yt_top_videos"];
  previous: WeeklyReport | null;
};

export function YouTubeSection({ views, interactions, topVideos, previous }: Props) {
  const videos = topVideos ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MetricCard
          label="Vistas"
          value={views == null ? "—" : formatInt(views)}
          variation={percentChange(views, previous?.yt_views ?? null)}
          description={views == null ? "Sin datos esta semana" : "vistas de videos en la semana"}
        />
        <MetricCard
          label="Interacciones"
          value={interactions == null ? "—" : formatInt(interactions)}
          variation={percentChange(interactions, previous?.yt_interactions ?? null)}
          description="me gusta, comentarios y compartidos"
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-black uppercase tracking-[0.14em] text-ink">Top 3 de la semana</h3>
        {videos.length === 0 ? (
          <div className="panel p-5">
            <p className="text-sm text-ink/60">No hay videos con vistas en esta semana.</p>
          </div>
        ) : (
          <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {videos.map((v, i) => (
              <li key={v.id} className="panel flex flex-col">
                <div className="flex items-center justify-between border-b-2 border-ink px-5 py-3">
                  <span className="text-3xl font-black leading-none text-brand">{i + 1}</span>
                  <span className="text-sm font-bold text-ink">{formatInt(v.views)} vistas</span>
                </div>
                <dl className="grid grid-cols-3 border-b-2 border-ink text-center">
                  <div className="py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Me gusta</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(v.likes)}</dd>
                  </div>
                  <div className="border-x-2 border-ink py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Comentarios</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(v.comments)}</dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs font-bold uppercase tracking-[0.12em] text-ink/60">Compartidos</dt>
                    <dd className="text-xl font-black text-ink">{formatInt(v.shares)}</dd>
                  </div>
                </dl>
                <iframe
                  src={`https://www.youtube.com/embed/${v.id}`}
                  title={v.title ?? `Video ${i + 1} de YouTube`}
                  loading="lazy"
                  allowFullScreen
                  className="aspect-video w-full border-0"
                />
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
