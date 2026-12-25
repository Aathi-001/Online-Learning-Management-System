import type { UserRole } from "@/types/lms";

const HOME_BY_ROLE: Record<UserRole, string> = {
  admin: "/admin",
  student: "/courses",
};

const PROTECTED_PATHS = Object.values(HOME_BY_ROLE);

export function homeFor(role: UserRole): string {
  return HOME_BY_ROLE[role];
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

/** Returns a sign-in link that brings the user back to `path` afterwards. */
export function loginPath(path: string): string {
  return `/login?${new URLSearchParams({ next: path })}`;
}

/**
 * Accepts only paths to this app's protected pages, so that a crafted sign-in
 * link cannot send someone to another site.
 */
export function safeNextPath(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  const base = "http://localhost";
  try {
    const url = new URL(value, base);
    return url.origin === base && isProtectedPath(url.pathname)
      ? url.pathname + url.search
      : null;
  } catch {
    return null;
  }
}
