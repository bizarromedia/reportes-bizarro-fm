type Props = {
  summary: string | null;
  weekLabel: string;
};

export function ExecutiveSummary({ summary, weekLabel }: Props) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-brand" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">Resumen ejecutivo</h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          Semana del {weekLabel}
        </span>
      </div>
      <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">
        {summary?.trim() || "Todavía no hay resumen generado para esta semana."}
      </p>
    </section>
  );
}
