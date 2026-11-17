import { formatInt } from "@/lib/format";
import type { WeeklyReport } from "@/lib/types";

const ROWS: { name: string; value: (r: WeeklyReport) => number | null }[] = [
  { name: "Facebook", value: (r) => r.fb_posts },
  { name: "Instagram", value: (r) => r.ig_posts },
  { name: "Threads", value: (r) => r.threads_posts },
  { name: "X", value: (r) => r.x_posts },
  { name: "TikTok", value: (r) => r.tt_posts },
  { name: "YouTube", value: (r) => r.yt_posts },
];

/** Número de publicaciones de la semana por red social. */
export function SocialPostsTable({ report }: { report: WeeklyReport }) {
  return (
    <div className="panel overflow-x-auto p-5 sm:p-6">
      <h3 className="mb-4 font-black uppercase tracking-wide text-ink">Publicaciones de la semana pasada</h3>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b-2 border-ink">
            <th scope="col" className="pb-2 font-black uppercase tracking-wide text-ink">
              Red
            </th>
            <th scope="col" className="pb-2 text-right font-black uppercase tracking-wide text-ink">
              Publicaciones
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => {
            const value = row.value(report);
            return (
              <tr key={row.name} className="border-b border-slate-200 last:border-0">
                <td className="py-3 font-medium text-ink">{row.name}</td>
                <td className="py-3 text-right font-black tabular-nums text-ink">
                  {value == null ? "—" : formatInt(value)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
