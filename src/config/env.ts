import { z } from "zod";

const publicSchema = z.object({
  url: z.string().url(),
  anonKey: z.string().min(20),
});

const adminSchema = publicSchema.extend({ serviceRoleKey: z.string().min(20) });

export type PublicSupabaseEnv = z.infer<typeof publicSchema>;
export type AdminSupabaseEnv = z.infer<typeof adminSchema>;

/** Browser-safe settings. NEXT_PUBLIC_* are read as literals so Next.js can inline them. */
export function readPublicSupabaseEnv(): PublicSupabaseEnv {
  return publicSchema.parse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
}

/** Whether the public Supabase settings exist (lets `next build` succeed before the DB is wired up). */
export function hasPublicSupabaseEnv(): boolean {
  return publicSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }).success;
}

/** Server/CLI only. Used by the importer; never imported from app code. */
export function readAdminSupabaseEnv(): AdminSupabaseEnv {
  return adminSchema.parse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });
}

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
