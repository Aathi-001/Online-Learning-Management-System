import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-md font-semibold text-slate-900"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-7 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          >
            <path d="M12 6.500C9.500 4.800 6.300 4.300 3 4.500V18c3.300-.2 6.500.3 9 2 2.500-1.700 5.700-2.200 9-2V4.500c-3.300-.2-6.500.3-9 2Zm0 0V20" />
          </svg>
          Online LMS
        </Link>
      </div>
    </header>
  );
}
