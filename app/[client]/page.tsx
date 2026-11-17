import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { siGoogleadsense, siGooglesearchconsole, siInstagram, siThreads, siTiktok, siX, siYoutube } from "simple-icons";
import { ExecutiveSummary } from "@/components/ExecutiveSummary";
import { KpiCard } from "@/components/KpiCard";
import { TrafficChart } from "@/components/TrafficChart";
import { UsersLineChart } from "@/components/UsersLineChart";
import { SearchChart } from "@/components/SearchChart";
import { EarningsChart } from "@/components/EarningsChart";
import { SocialCards } from "@/components/SocialCards";
import { SocialPostsTable } from "@/components/SocialPostsTable";
import { FacebookSection } from "@/components/FacebookSection";
import { InstagramSection } from "@/components/InstagramSection";
import { ThreadsSection } from "@/components/ThreadsSection";
import { XSection } from "@/components/XSection";
import { YouTubeSection } from "@/components/YouTubeSection";
import { EmailSection } from "@/components/EmailSection";
import { TikTokSection } from "@/components/TikTokSection";
import { getBrand } from "@/lib/brands";
import { formatDuration, formatInt } from "@/lib/format";
import { buildEarningsKpi, buildKpis, buildSearchKpis, formatWeekLabel, formatWeekRange, getWeeklyReports, toChartPoints } from "@/lib/reports";
import type { Kpi } from "@/lib/types";

type Props = {
  params: Promise<{ client: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { client } = await params;
  const name = getBrand(client).name;
  return {
    title: "Alcance semanal de Bizarro FM",
    alternates: { canonical: `https://reportes.bizarro.fm/${client}` },
    openGraph: {
      title: "Alcance semanal de Bizarro FM",
      url: `https://reportes.bizarro.fm/${client}`,
    },
    description: `Alcance semanal de ${name}: usuarios, tiempo en el sitio, búsqueda orgánica, ingresos de AdSense y resumen ejecutivo.`,
  };
}

function formatKpiValue(kpi: Kpi): string {
  return kpi.key === "avg_time_on_site_seconds" ? formatDuration(kpi.current) : formatInt(kpi.current);
}

const money = (value: number, currency: string) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency, currencyDisplay: "code", maximumFractionDigits: 2 }).format(value);

function formatSearchValue(value: number | null, kind: "int" | "percent" | "position"): string {
  if (value == null) return "—";
  if (kind === "int") return formatInt(value);
  if (kind === "percent") return `${value.toLocaleString("es-MX", { maximumFractionDigits: 2 })}%`;
  return value.toLocaleString("es-MX", { maximumFractionDigits: 1 });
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
  const earnings = buildEarningsKpi(reports);
  const chartData = toChartPoints(reports);
  const previous = reports.at(-2) ?? null;

  return (
    <main style={themeStyle} className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:py-10">
      <Header brandName={brand.name} logo={brand.logo} year={year} weeks={reports.length} />

      <ExecutiveSummary summary={latest.ai_summary} weekLabel={formatWeekRange(latest.week_start)} />

      <section aria-label="Indicadores clave" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {kpis.map((kpi) => (
          <KpiCard
            key={kpi.key}
            label={kpi.label}
            value={formatKpiValue(kpi)}
            variation={kpi.variation}
          />
        ))}
      </section>

      <section className="panel p-5 sm:p-6">
        <UsersLineChart data={chartData} color={brand.primary} year={year} />
      </section>

      <section className="panel p-5 sm:p-6">
        <TrafficChart data={chartData} color={brand.primary} />
      </section>

      <section aria-label="Búsqueda orgánica" className="space-y-6">
        <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.14em] text-ink">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path d={siGooglesearchconsole.path} fill={`#${siGooglesearchconsole.hex}`} />
          </svg>
          Búsqueda orgánica (Search Console)
        </h2>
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
        <div className="panel p-5 sm:p-6">
          <SearchChart data={chartData} clicksColor={brand.primary} ctrColor={brand.secondary} />
        </div>
      </section>


      <section aria-label="Ingresos" className="space-y-6">
        <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.14em] text-ink">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path d={siGoogleadsense.path} fill={`#${siGoogleadsense.hex}`} />
          </svg>
          Ingresos (AdSense)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <KpiCard
            label="Ingresos de la semana"
            value={earnings.current == null ? "—" : money(earnings.current, earnings.currency)}
            variation={earnings.variation}
          />
          <KpiCard
            label={`Ingresos del año · ${year}`}
            value={money(earnings.yearTotal, earnings.currency)}
            variation={null}
            note={`Acumulado en ${earnings.weeksWithData} ${earnings.weeksWithData === 1 ? "semana" : "semanas"}`}
          />
        </div>
        <div className="panel p-5 sm:p-6">
          <EarningsChart data={chartData} color={brand.secondary} currency={earnings.currency} />
        </div>
      </section>

      <section aria-label="Redes sociales" className="space-y-6">
        <h2 className="text-sm font-black uppercase tracking-[0.14em] text-ink">Redes sociales</h2>
        <SocialCards current={latest} previous={reports.at(-2) ?? null} />
        <SocialPostsTable report={latest} />
      </section>

      <section aria-label="Facebook" className="space-y-6">
        <h2 className="text-sm font-black uppercase tracking-[0.14em] text-ink">Facebook</h2>
        <FacebookSection reach={latest.fb_reach} interactions={latest.fb_interactions} topPosts={latest.fb_top_posts} previous={previous} />
      </section>

      <section aria-label="Instagram" className="space-y-6">
        <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.14em] text-ink">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path d={siInstagram.path} fill={`#${siInstagram.hex}`} />
          </svg>
          Instagram
        </h2>
        <InstagramSection reach={latest.ig_reach} interactions={latest.ig_interactions} topPosts={latest.ig_top_posts} previous={previous} />
      </section>

      <section aria-label="Threads" className="space-y-6">
        <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.14em] text-ink">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path d={siThreads.path} fill={`#${siThreads.hex}`} />
          </svg>
          Threads
        </h2>
        <ThreadsSection views={latest.threads_views} interactions={latest.threads_interactions} topPosts={latest.threads_top_posts} previous={previous} />
      </section>

      <section aria-label="X" className="space-y-6">
        <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.14em] text-ink">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path d={siX.path} fill={`#${siX.hex}`} />
          </svg>
          X
        </h2>
        <XSection impressions={latest.x_impressions} interactions={latest.x_interactions} topPosts={latest.x_top_posts} previous={previous} />
      </section>

      <section aria-label="TikTok" className="space-y-6">
        <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.14em] text-ink">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path d={siTiktok.path} fill={`#${siTiktok.hex}`} />
          </svg>
          TikTok
        </h2>
        <TikTokSection views={latest.tt_views} interactions={latest.tt_interactions} topVideos={latest.tt_top_videos} previous={previous} />
      </section>

      <section aria-label="YouTube" className="space-y-6">
        <h2 className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.14em] text-ink">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path d={siYoutube.path} fill={`#${siYoutube.hex}`} />
          </svg>
          YouTube
        </h2>
        <YouTubeSection views={latest.yt_views} interactions={latest.yt_interactions} topVideos={latest.yt_top_videos} previous={previous} />
      </section>

      <section aria-label="Email marketing" className="space-y-6">
        <h2 className="text-sm font-black uppercase tracking-[0.14em] text-ink">Email marketing (Mailchimp)</h2>
        <EmailSection contacts={latest.mc_contacts} lists={latest.mc_lists} sent={latest.mc_sent} opens={latest.mc_opens} clicks={latest.mc_clicks} />
      </section>

      <p className="text-center text-xs text-slate-400">
        Última semana cargada: {formatWeekLabel(latest.week_start)} · Propiedad de Bizarro Media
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
      <div className="flex items-center gap-6">
        {logo && (
          // Logo vectorial (SVG) con fondo transparente.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt={brandName} className="h-14 w-auto sm:h-16" />
        )}
        <h1 className="text-2xl font-black uppercase leading-none tracking-tight text-ink sm:text-4xl lg:text-5xl">
          Alcance semanal
        </h1>
      </div>
      <p className="text-sm text-slate-500">
        {year} · {weeks} {weeks === 1 ? "semana" : "semanas"}
      </p>
    </header>
  );
}
