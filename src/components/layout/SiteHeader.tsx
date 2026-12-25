import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { AccountMenu } from "@/components/layout/AccountMenu";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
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
