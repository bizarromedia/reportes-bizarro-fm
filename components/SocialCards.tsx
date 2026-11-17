import { siFacebook, siInstagram, siThreads, siTiktok, siX, siYoutube } from "simple-icons";
import { formatInt, formatPercent } from "@/lib/format";
import { percentChange } from "@/lib/reports";
import type { WeeklyReport } from "@/lib/types";

type Network = {
  name: string;
  icon: { path: string; hex: string };
  followers: (r: WeeklyReport) => number | null;
};

const NETWORKS: Network[] = [
  { name: "Facebook", icon: siFacebook, followers: (r) => r.fb_followers },
  { name: "Instagram", icon: siInstagram, followers: (r) => r.ig_followers },
  { name: "Threads", icon: siThreads, followers: (r) => r.threads_followers },
  { name: "X", icon: siX, followers: (r) => r.x_followers },
  { name: "TikTok", icon: siTiktok, followers: (r) => r.tt_followers },
  { name: "YouTube", icon: siYoutube, followers: (r) => r.yt_subscribers },
];

export function SocialCards({ current, previous }: { current: WeeklyReport; previous: WeeklyReport | null }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {NETWORKS.map((n) => {
        const followers = n.followers(current);
        const variation = percentChange(followers, previous ? n.followers(previous) : null);
        const isUp = variation !== null && variation >= 0;

        return (
          <article key={n.name} className="panel flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <svg viewBox="0 0 24 24" aria-label={n.name} role="img" className="h-7 w-7 text-ink">
                <path d={n.icon.path} fill="currentColor" />
              </svg>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-ink">{n.name}</span>
            </div>
            {followers == null ? (
              <p className="text-sm text-ink/60">Sin conectar</p>
            ) : (
              <div>
                <p className="text-3xl font-black leading-none tracking-tight text-ink sm:text-4xl">
                  {formatInt(followers)}
                  <span className="mt-1 block text-xs font-bold uppercase tracking-[0.14em] text-ink/60">seguidores</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  {variation !== null ? (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 font-bold text-paper ${
                        isUp ? "bg-emerald-700" : "bg-red-700"
                      }`}
                    >
                      <span aria-hidden>{isUp ? "▲" : "▼"}</span>
                      {formatPercent(variation)}
                    </span>
                  ) : null}
                  <span className="text-ink/60">{variation !== null ? "vs semana anterior" : "Sin dato previo"}</span>
                </div>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
