import Link from "next/link";

const TABS = [
  { id: "courses", label: "Courses", href: "/admin" },
  { id: "students", label: "Students", href: "/admin?tab=students" },
] as const;

export type AdminTab = (typeof TABS)[number]["id"];

/** Links, so that each tab has an address and loads only its own data. */
export function AdminTabs({ current }: { current: AdminTab }) {
  return (
    <nav
      aria-label="Admin sections"
      className="flex w-full gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-1 sm:w-auto"
    >
      {TABS.map(({ id, label, href }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === current ? "page" : undefined}
          className={`flex min-h-10 flex-1 items-center justify-center rounded-xl px-5 text-sm font-semibold ${
            id === current
              ? "bg-white text-teal-brand-strong shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
