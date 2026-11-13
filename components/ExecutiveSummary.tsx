type Props = {
  summary: string | null;
  weekLabel: string;
};

export function ExecutiveSummary({ summary, weekLabel }: Props) {
  return (
    <section className="panel p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-ink pb-4">
        <h2 className="text-sm font-black uppercase tracking-[0.14em] text-ink">Resumen ejecutivo</h2>
        <span className="text-sm font-bold text-brand">Semana del {weekLabel}</span>
      </div>
      <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-ink">
        {summary?.trim() || "Todavía no hay resumen generado para esta semana."}
      </p>
    </section>
  );
}
