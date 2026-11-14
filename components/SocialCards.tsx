import { siFacebook, siInstagram, siThreads, siTiktok, siX, siYoutube } from "simple-icons";
import { formatInt } from "@/lib/format";

type Network = {
  name: string;
  icon: { path: string; hex: string };
  /** Seguidores de la semana; null si la red aún no está conectada. */
  followers: number | null;
};

export function SocialCards({
  facebookFollowers,
  instagramFollowers,
  threadsFollowers,
  xFollowers,
  youtubeSubscribers,
  tiktokFollowers,
}: {
  facebookFollowers: number | null;
  instagramFollowers: number | null;
  threadsFollowers: number | null;
  xFollowers: number | null;
  youtubeSubscribers: number | null;
  tiktokFollowers: number | null;
}) {
  const networks: Network[] = [
    { name: "Facebook", icon: siFacebook, followers: facebookFollowers },
    { name: "Instagram", icon: siInstagram, followers: instagramFollowers },
    { name: "Threads", icon: siThreads, followers: threadsFollowers },
    { name: "X", icon: siX, followers: xFollowers },
    { name: "TikTok", icon: siTiktok, followers: tiktokFollowers },
    { name: "YouTube", icon: siYoutube, followers: youtubeSubscribers },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {networks.map((n) => (
        <article key={n.name} className="panel flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <svg viewBox="0 0 24 24" aria-label={n.name} role="img" className="h-7 w-7 text-ink">
              <path d={n.icon.path} fill="currentColor" />
            </svg>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-ink">{n.name}</span>
          </div>
          {n.followers == null ? (
            <p className="text-sm text-ink/60">Sin conectar</p>
          ) : (
            <p className="text-3xl font-black leading-none tracking-tight text-ink sm:text-4xl">
              {formatInt(n.followers)}
              <span className="mt-1 block text-xs font-bold uppercase tracking-[0.14em] text-ink/60">seguidores</span>
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
