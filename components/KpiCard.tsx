import { formatPercent } from "@/lib/format";

type Props = {
  label: string;
  value: string;
  variation: number | null;
};

export function KpiCard({ label, value, variation }: Props) {
  const hasVariation = variation !== null;
  const isUp = hasVariation && variation >= 0;

  return (
    <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        {hasVariation ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
              isUp ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            }`}
          >
            <span aria-hidden>{isUp ? "▲" : "▼"}</span>
            {formatPercent(variation)}
          </span>
        ) : (
          <span className="text-slate-400">Sin dato previo</span>
        )}
        {hasVariation && <span className="text-slate-400">vs semana anterior</span>}
      </div>
    </article>
  );
}
