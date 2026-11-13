import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente con service role: salta RLS. SOLO para código de servidor (rutas de cron).
 * La clave nunca debe llevar prefijo NEXT_PUBLIC_.
 */
export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
