import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { homeFor, loginPath } from "@/lib/auth/routes";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types/lms";

export interface Profile {
  name: string;
  role: UserRole;
}

export type Account =
  | { status: "signed-out" }
  /** Signed in, but the profile that holds the role could not be read. */
  | { status: "no-profile" }
  | { status: "ready"; id: string; email: string; profile: Profile };

/**
 * Reads the role from the profiles table. User metadata is not used, because
 * users can edit their own.
 */
export async function loadProfile(
  supabase: SupabaseClient,
  userId: string,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", userId)
    .maybeSingle<{ full_name: string; role: string }>();

  if (error || !data) {
    console.error(
      "Could not load the profile. Has supabase/migrations/0001_profiles.sql been run?",
      error?.message ?? "No profile row for this user.",
    );
    return null;
  }
  if (data.role !== "admin" && data.role !== "student") return null;
  return { name: data.full_name, role: data.role };
}

/** The current user. Runs once per page render, however often it is called. */
export const getAccount = cache(async (): Promise<Account> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { status: "signed-out" };

  const { sub: id, email = "" } = data.claims;
  const profile = await loadProfile(supabase, id);
  return profile
    ? { status: "ready", id, email, profile }
    : { status: "no-profile" };
});

/**
 * Call this at the top of every protected page, not only in a layout: layouts
 * do not run again when the user moves between their pages.
 */
export async function requireRole(allowed: UserRole[], path: string) {
  const account = await getAccount();
  if (account.status === "signed-out") redirect(loginPath(path));
  if (account.status === "no-profile") redirect("/login");
  if (!allowed.includes(account.profile.role)) {
    redirect(homeFor(account.profile.role));
  }
  return account;
}
