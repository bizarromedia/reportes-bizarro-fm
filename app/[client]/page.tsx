import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ExecutiveSummary } from "@/components/ExecutiveSummary";
import { KpiCard } from "@/components/KpiCard";
import { ReachEngagementChart } from "@/components/ReachEngagementChart";
import { TrafficChart } from "@/components/TrafficChart";
import { UsersLineChart } from "@/components/UsersLineChart";
import { SearchChart } from "@/components/SearchChart";
import { getBrand } from "@/lib/brands";
import { formatDuration, formatInt } from "@/lib/format";
import { buildKpis, buildSearchKpis, formatWeekLabel, getWeeklyReports, toChartPoints } from "@/lib/reports";
import type { Kpi } from "@/lib/types";

type Props = {
  params: Promise<{ client: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { client } = await params;
  return { title: `${getBrand(client).name} · Reporte semanal` };
}

function formatKpiValue(kpi: Kpi): string {
  return kpi.key === "avg_time_on_site_seconds" ? formatDuration(kpi.current) : formatInt(kpi.current);
}

function formatSearchValue(value: number | null, kind: "int" | "percent" | "position"): string {
  if (value == null) return "—";
  if (kind === "int") return formatInt(value);
  if (kind === "percent") return `${value.toLocaleString("es-ES", { maximumFractionDigits: 2 })}%`;
  return value.toLocaleString("es-ES", { maximumFractionDigits: 1 });
}

export default async function ClientDashboard({ params }: Props) {
  const { client } = await params;
  // Fuerza render en cada petición: el año actual depende del momento de la consulta.
  await connection();
  const brand = getBrand(client);
  const year = new Date().getUTCFullYear();
  const reports = await getWeeklyReports(client, year);

  const themeStyle = {
    "--brand": brand.primary,
  } as CSSProperties;

  if (reports.length === 0) {
    return (
      <main style={themeStyle} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Header brandName={brand.name} year={year} weeks={0} />
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium text-slate-700">No hay reportes semanales para {year}.</p>
          <p className="mt-1 text-sm text-slate-500">Cuando se carguen las semanas aparecerán aquí.</p>
        </div>
      </main>
    );
  }

  const latest = reports.at(-1)!;
  const kpis = buildKpis(reports);
  const searchKpis = buildSearchKpis(reports);
  const chartData = toChartPoints(reports);

  return (
    <main style={themeStyle} className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
      <Header brandName={brand.name} year={year} weeks={reports.length} />

      <ExecutiveSummary summary={latest.ai_summary} weekLabel={formatWeekLabel(latest.week_start)} />

      <section aria-label="Indicadores clave" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard
            key={kpi.key}
            label={kpi.label}
            value={formatKpiValue(kpi)}
            variation={kpi.variation}
          />
        ))}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <UsersLineChart data={chartData} color={brand.primary} year={year} />
      </section>

      <section aria-label="Búsqueda orgánica" className="space-y-6">
        <h2 className="text-lg font-semibold text-slate-900">Búsqueda orgánica (Search Console)</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {searchKpis.map((kpi) => (
            <KpiCard
              key={kpi.label}
              label={kpi.label}
              value={formatSearchValue(kpi.current, kpi.kind)}
              variation={kpi.variation}
            />
          ))}
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
          <SearchChart data={chartData} clicksColor={brand.primary} ctrColor={brand.secondary} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
          <TrafficChart data={chartData} color={brand.primary} />
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
          <ReachEngagementChart
            data={chartData}
            reachColor={brand.primary}
            interactionsColor={brand.secondary}
          />
        </div>
      </section>

      <p className="text-center text-xs text-slate-400">
        Última semana cargada: {formatWeekLabel(latest.week_start)} · Datos de Supabase
      </p>
    </main>
  );
}

function Header({
  brandName,
  logo,
  year,
  weeks,
}: {
  brandName: string;
  logo?: string;
  year: number;
  weeks: number;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-brand">{brandName.split(" ")[0]}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Reporte semanal del sitio web</h1>
      </div>
      <p className="text-sm text-slate-500">
        {year} · {weeks} {weeks === 1 ? "semana" : "semanas"}
      </p>
    </header>
  );
}
