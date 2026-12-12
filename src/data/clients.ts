import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AdminSupabaseEnv, PublicSupabaseEnv } from "@/config/env";
import type { Database } from "./database.types";

export type TypedSupabase = SupabaseClient<Database>;

const noSession = { persistSession: false, autoRefreshToken: false } as const;

/** Anonymous client: subject to RLS (read-only on active pharmacies). Safe for the website. */
export function createPublicClient(env: PublicSupabaseEnv): TypedSupabase {
  return createClient<Database>(env.url, env.anonKey, { auth: noSession });
}

/**
 * Service-role client: bypasses RLS. ONLY for the importer (scripts/, GitHub Action).
 * Nothing under src/app or src/components may import this file; `npm run scan:bundle`
 * checks that the key never ends up in the browser bundle.
 */
export function createAdminClient(env: AdminSupabaseEnv): TypedSupabase {
  return createClient<Database>(env.url, env.serviceRoleKey, { auth: noSession });
}
