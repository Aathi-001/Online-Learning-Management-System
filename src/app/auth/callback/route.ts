import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Where the link in the confirmation email lands. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    // The home page sends signed-in users on to the right place.
    if (!error) redirect("/");
  }
  // Also happens when the link is opened in a different browser. The address is
  // confirmed by then, so signing in works.
  redirect("/login?notice=confirmation");
}
