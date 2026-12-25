"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Hidden on phones, where the logo leads to the same page. */
export function StudentNav() {
  const pathname = usePathname();
  const current = pathname === "/courses";

  return (
    <nav aria-label="Main" className="mr-auto ml-4 hidden sm:block">
      <Link
        href="/courses"
        aria-current={current ? "page" : undefined}
        className={`flex min-h-11 items-center rounded-lg px-3 font-medium ${
          current
            ? "text-accent-strong"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        Courses
      </Link>
    </nav>
  );
}
