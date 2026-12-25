import Link from "next/link";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-md font-medium text-slate-600 hover:text-slate-900"
    >
      <span aria-hidden="true">←</span>
      {children}
    </Link>
  );
}
