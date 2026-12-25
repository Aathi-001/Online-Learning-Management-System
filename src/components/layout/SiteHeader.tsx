import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { AccountMenu } from "@/components/layout/AccountMenu";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-18 max-w-[1440px] flex-wrap items-center justify-between gap-x-2 gap-y-3 px-4 py-3 sm:gap-x-4 sm:px-6">
        <Link href="/" className="shrink-0 rounded-md">
          <Logo className="h-12 w-auto" />
        </Link>
        <Suspense>
          <AccountMenu />
        </Suspense>
      </div>
    </header>
  );
}
