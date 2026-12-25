"use server";

import type { AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { loadProfile } from "@/lib/auth/account";
import {
  LEARNING_TRACKS,
  MAX_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
} from "@/lib/auth/form-options";
import { homeFor, safeNextPath } from "@/lib/auth/routes";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types/lms";

type Field = "name" | "email" | "password";

export interface AuthFormState {
  /** A problem with the whole form. */
  error?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  /** Typed values to put back after an error. Never includes the password. */
  values?: { name?: string; email?: string; track?: string };
  /** Set when the account needs its email address confirmed. */
  confirmationSentTo?: string;
}

const EMAIL_TAKEN =
  "This email is already registered. Please sign in instead.";

const WRONG_TAB: Record<UserRole, string> = {
  student:
    "This account is not a student account. Please use the Admin tab to sign in.",
  admin:
    "This account is not an admin account. Please use the Student tab to sign in.",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function describeError(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "The email or password is incorrect.";
    case "email_not_confirmed":
      return "Confirm your email address first. The link is in the email we sent you.";
    case "user_already_exists":
    case "email_exists":
      return EMAIL_TAKEN;
    case "weak_password":
      return "Choose a stronger password.";
    case "email_address_invalid":
    case "email_address_not_authorized":
      return "This email address can't be used. Try another one.";
    case "signup_disabled":
    case "email_provider_disabled":
      return "New registrations are closed at the moment.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Wait a few minutes and try again.";
    default:
      console.error("Supabase Auth error:", error.code, error.message);
      return "Something went wrong. Please try again.";
  }
}

export async function signIn(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  const values = { email };

  const fieldErrors: AuthFormState["fieldErrors"] = {};
  if (!EMAIL_PATTERN.test(email)) fieldErrors.email = "Enter your email address.";
  if (!password) fieldErrors.password = "Enter your password.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, values };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) return { error: describeError(error), values };

  const profile = await loadProfile(supabase, data.user.id);
  if (!profile) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      error: "Your account isn't set up yet. Contact your administrator.",
      values,
    };
  }

  const selectedRole = text(formData, "role") === "admin" ? "admin" : "student";
  if (profile.role !== selectedRole) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: WRONG_TAB[selectedRole], values };
  }
  redirect(safeNextPath(formData.get("next")) ?? homeFor(profile.role));
}

/** Creates a student account. The database decides the role, not this form. */
export async function register(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = text(formData, "name").trim();
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  const chosenTrack = text(formData, "track");
  const track = LEARNING_TRACKS.includes(chosenTrack)
    ? chosenTrack
    : LEARNING_TRACKS[0];
  const values = { name, email, track };

  const fieldErrors: AuthFormState["fieldErrors"] = {};
  if (!name || name.length > MAX_NAME_LENGTH) {
    fieldErrors.name = `Enter your name, up to ${MAX_NAME_LENGTH} characters.`;
  }
  if (!EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Enter an email address, like name@example.com.";
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    fieldErrors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, values };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name, learning_track: track },
      emailRedirectTo: origin ? `${origin}/auth/callback` : undefined,
    },
  });
  if (error) {
    const message = describeError(error);
    return message === EMAIL_TAKEN
      ? { fieldErrors: { email: message }, values }
      : { error: message, values };
  }

  // With "Confirm email" on, Supabase reports a registered address as a made-up
  // user without identities instead of an error.
  if (data.user?.identities?.length === 0) {
    return { fieldErrors: { email: EMAIL_TAKEN }, values };
  }

  // No session means that the project requires a confirmed email address.
  if (!data.session) return { confirmationSentTo: email };
  redirect(homeFor("student"));
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) console.error("Sign-out error:", error.code, error.message);
  redirect("/login");
}
