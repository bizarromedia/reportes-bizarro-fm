import { formatInt } from "@/lib/format";
import type { WeeklyReport } from "@/lib/types";

type Props = {
  contacts: WeeklyReport["mc_contacts"];
  lists: WeeklyReport["mc_lists"];
};

export function EmailSection({ contacts, lists }: Props) {
  const items = lists ?? [];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <article className="panel p-5">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink">Contactos únicos suscritos</p>
        <p className="mt-3 text-4xl font-black leading-none tracking-tight text-ink sm:text-5xl">
          {contacts == null ? "—" : formatInt(contacts)}
        </p>
        <p className="mt-4 text-sm text-ink/60">correos sin duplicados entre todas las audiencias</p>
      </article>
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
