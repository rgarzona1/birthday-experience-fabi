import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const expectedProjectUrl = "https://zppvoxyqvdaeqmfwepww.supabase.co";

let adminClient: SupabaseClient | undefined;

export function getSupabaseAdmin() {
  if (adminClient) return adminClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase server environment is not configured.");
  }
  if (url !== expectedProjectUrl) {
    throw new Error("Supabase URL does not match the configured project.");
  }

  adminClient = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
  return adminClient;
}

export function getSupabaseServiceSecret() {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("Supabase server environment is not configured.");
  return secret;
}
