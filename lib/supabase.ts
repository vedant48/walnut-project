import { createClient } from "@supabase/supabase-js";

export function getSupabaseServer() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  return createClient(url, key);
}

export function getHoldSeconds() {
  const parsed = Number(process.env.HOLD_SECONDS);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 60;
}
