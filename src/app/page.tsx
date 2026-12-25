import { redirect } from "next/navigation";
import { getAccount } from "@/lib/auth/account";
import { homeFor } from "@/lib/auth/routes";

/** Has no content of its own: sends everyone to the right starting page. */
export default async function HomePage() {
  const account = await getAccount();
  redirect(
    account.status === "ready" ? homeFor(account.profile.role) : "/login",
  );
}
