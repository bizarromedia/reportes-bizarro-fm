const intFormatter = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });

export function formatInt(value: number | null): string {
  return value == null ? "—" : intFormatter.format(value);
}

/** Segundos -> "2m 05s". */
export function formatDuration(seconds: number | null): string {
  if (seconds == null) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

/** Variación con signo: "+4,2%" / "-1,8%". */
export function formatPercent(value: number | null): string {
  if (value == null) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toLocaleString("es-MX", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`;
}

/** Cifras compactas para ejes en móvil: 12,4 mil, 3,2 M. */
export function formatCompact(value: number): string {
  return new Intl.NumberFormat("es-MX", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}
