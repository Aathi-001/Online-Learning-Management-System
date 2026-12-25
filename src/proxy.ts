import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isProtectedPath, loginPath } from "@/lib/auth/routes";
import { getSupabaseEnv, SESSION_COOKIE_OPTIONS } from "@/lib/supabase/env";

/**
 * Keeps the Supabase session fresh and sends signed-out visitors to the sign-in
 * page. Roles are checked in the pages, next to the data (see lib/auth/account).
 */
export async function proxy(request: NextRequest) {
  const { url, key } = getSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookieOptions: SESSION_COOKIE_OPTIONS,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // Stops a CDN from caching one user's session cookies for others.
        for (const [name, value] of Object.entries(headers)) {
          response.headers.set(name, value);
        }
      },
    },
  });

  // Refreshes an expired session, so keep it right after creating the client.
  const { data } = await supabase.auth.getClaims();

  const { pathname, search } = request.nextUrl;
  if (data?.claims || !isProtectedPath(pathname)) return response;

  const redirect = NextResponse.redirect(
    new URL(loginPath(pathname + search), request.url),
  );
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  redirect.headers.set("Cache-Control", "private, no-store");
  return redirect;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|ico)$).*)"],
};
