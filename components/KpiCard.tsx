import { formatPercent } from "@/lib/format";

type Props = {
  label: string;
  value: string;
  variation: number | null;
  /** Texto que se muestra cuando no hay variación (por defecto "Sin dato previo"). */
  note?: string;
};

export function KpiCard({ label, value, variation, note }: Props) {
  const hasVariation = variation !== null;
  const isUp = hasVariation && variation >= 0;

  return (
    <article className="panel p-5">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">{label}</p>
      <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">{value}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        {hasVariation && (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 font-bold text-paper ${
              isUp ? "bg-emerald-700" : "bg-red-700"
            }`}
          >
            <span aria-hidden>{isUp ? "▲" : "▼"}</span>
            {formatPercent(variation)}
          </span>
        )}
        <span className="text-ink/60">{hasVariation ? "vs semana anterior" : note ?? "Sin dato previo"}</span>
      </div>
    </article>
  );
}
