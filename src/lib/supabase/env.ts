/** Reads the Supabase settings, and names the missing ones if there are any. */
export function getSupabaseEnv(): { url: string; key: string } {
  // Next.js inlines NEXT_PUBLIC_ variables only when they are written in full.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see .env.example), then restart the server.",
    );
  }
  return { url, key };
}

/** Keeps the session out of reach of scripts: only the server reads it. */
export const SESSION_COOKIE_OPTIONS = { httpOnly: true };
