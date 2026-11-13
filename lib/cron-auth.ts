import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export type CronAuthResult = { ok: true } | { ok: false; status: number; error: string };

/**
 * Valida `Authorization: Bearer <CRON_SECRET>`.
 * Vercel Cron envía esta cabecera automáticamente si defines CRON_SECRET en el proyecto.
 * Falla cerrado: si CRON_SECRET no existe, nadie puede ejecutar el endpoint.
 */
export function verifyCronRequest(request: NextRequest): CronAuthResult {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return { ok: false, status: 500, error: "CRON_SECRET no está configurado" };
  }

  const received = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);

  // timingSafeEqual exige longitudes iguales; se comprueba antes.
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return { ok: false, status: 401, error: "No autorizado" };
  }

  return { ok: true };
}
