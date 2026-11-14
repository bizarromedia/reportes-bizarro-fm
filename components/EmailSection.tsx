import { formatInt } from "@/lib/format";
import type { WeeklyReport } from "@/lib/types";

type Props = {
  contacts: WeeklyReport["mc_contacts"];
  lists: WeeklyReport["mc_lists"];
  sent: WeeklyReport["mc_sent"];
  opens: WeeklyReport["mc_opens"];
  clicks: WeeklyReport["mc_clicks"];
};

const pct = (part: number | null, total: number | null) =>
  part == null || total == null || total === 0 ? "—" : `${((part / total) * 100).toLocaleString("es-MX", { maximumFractionDigits: 1 })}%`;

export function EmailSection({ contacts, lists, sent, opens, clicks }: Props) {
  const items = lists ?? [];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Contactos únicos</p>
          <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
            {contacts == null ? "—" : formatInt(contacts)}
          </p>
        </article>
        <article className="panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Enviados</p>
          <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
            {sent == null ? "—" : formatInt(sent)}
          </p>
          <p className="mt-4 text-sm text-ink/60">correos de la semana</p>
        </article>
        <article className="panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Aperturas únicas</p>
          <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
            {opens == null ? "—" : formatInt(opens)}
          </p>
          <p className="mt-4 text-sm text-ink/60">{pct(opens, sent)} de los enviados</p>
        </article>
        <article className="panel p-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Clics únicos</p>
          <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
            {clicks == null ? "—" : formatInt(clicks)}
          </p>
          <p className="mt-4 text-sm text-ink/60">{pct(clicks, sent)} de los enviados</p>
        </article>
      </div>
      <article className="panel p-5">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Suscritos por audiencia</p>
        {items.length === 0 ? (
          <p className="mt-4 text-sm text-ink/60">Sin datos esta semana.</p>
        ) : (
          <ul className="mt-4 divide-y-2 divide-ink">
            {items.map((l) => (
              <li key={l.name} className="flex items-center justify-between py-2">
                <span className="font-bold text-ink">{l.name}</span>
                <span className="text-ink">{formatInt(l.subscribed)}</span>
              </li>
            ))}
          </ul>
        )}
      </article>
    </div>
  );
}
