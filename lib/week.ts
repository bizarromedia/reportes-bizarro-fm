const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Semana completa anterior (lunes a domingo) en hora de Ciudad de México.
 * Si el cron corre el lunes, devuelve el lunes y domingo de la semana que acaba de terminar.
 */
export function previousFullWeek(now: Date = new Date()): { weekStart: string; weekEnd: string } {
  // Fecha de hoy en CDMX (YYYY-MM-DD).
  const todayCdmx = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(now);
  const today = Date.parse(`${todayCdmx}T00:00:00Z`);

  // Días desde el lunes de esta semana (lunes = 0, domingo = 6).
  const dow = new Date(today).getUTCDay(); // 0 = domingo
  const daysSinceMonday = (dow + 6) % 7;

  const thisMonday = today - daysSinceMonday * DAY_MS;
  const prevSunday = thisMonday - DAY_MS;
  const prevMonday = prevSunday - 6 * DAY_MS;

  const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
  return { weekStart: iso(prevMonday), weekEnd: iso(prevSunday) };
}
