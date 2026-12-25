import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { AccountMenu } from "@/components/layout/AccountMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-18 max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="shrink-0 rounded-md">
          <Logo className="h-7 w-auto min-[400px]:h-9 sm:h-12" />
        </Link>
        <Suspense>
          <AccountMenu />
        </Suspense>
      </div>
    </header>
  );
}
