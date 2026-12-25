import Link from "next/link";
import type { ReactNode } from "react";

const iconProps = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "size-8",
} as const;

interface FeatureProps {
  icon: ReactNode;
  iconClassName: string;
  title: string;
  children: ReactNode;
}

function Feature({ icon, iconClassName, title, children }: FeatureProps) {
  return (
    <li className="flex gap-3.5 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}
      >
        {icon}
      </span>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-xs leading-4 text-slate-500">{children}</p>
      </div>
    </li>
  );
}

const TABS = {
  "sign-in": { label: "Sign In", href: "/login", active: "text-accent" },
  register: {
    label: "Student Register",
    href: "/register",
    active: "text-teal-brand",
  },
};

interface AuthLayoutProps {
  mode: keyof typeof TABS;
  title: string;
  description: string;
  children: ReactNode;
}

/** The two-card frame around the sign-in and registration forms. */
export function AuthLayout({
  mode,
  title,
  description,
  children,
}: AuthLayoutProps) {
  const cardClass =
    "flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10";

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* On small screens the form comes first. */}
      <section className={`${cardClass} order-last lg:order-first`}>
        <p className="flex items-center gap-2 self-start rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-xs leading-4 font-semibold text-accent">
          <span className="size-1.5 rounded-full bg-accent" />
          Online Learning Platform
        </p>
        <p className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Structured learning.
          <span className="block text-accent">Clear progress.</span>
        </p>
        <p className="mt-4 mb-10 text-slate-600">
          Evalyn LMS gives students a focused space to watch lessons, read
          notes, and pass quizzes—while admins track every milestone
          effortlessly.
        </p>
        <ul className="mt-auto space-y-4">
          <Feature
            title="Guided Course Tracks"
            iconClassName="bg-accent-soft text-accent"
            icon={
              <svg {...iconProps}>
                <path d="M12 6.500C9.800 5 6.500 4.500 2.500 4.500v14c4 0 7.300.5 9.500 2 2.200-1.500 5.500-2 9.500-2v-14c-4 0-7.300.5-9.500 2Zm0 0v14" />
              </svg>
            }
          >
            Curated videos, concise PDFs, and clear lesson order.
          </Feature>
          <Feature
            title="Explainable Quizzes"
            iconClassName="bg-teal-brand-soft text-teal-brand"
            icon={
              <svg {...iconProps}>
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            }
          >
            Short MCQs with instant feedback to unlock the next lesson.
          </Feature>
        </ul>
      </section>

      <section className={cardClass}>
        <nav
          aria-label="Sign in or register"
          className="grid grid-cols-2 rounded-2xl border border-slate-200 bg-slate-100 p-1"
        >
          {Object.entries(TABS).map(([key, tab]) => (
            <Link
              key={key}
              href={tab.href}
              aria-current={key === mode ? "page" : undefined}
              className={`flex min-h-10 items-center justify-center rounded-xl px-2 text-center text-sm font-semibold ${
                key === mode
                  ? `bg-white shadow-xs ${tab.active}`
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
        <div className="mt-5">{children}</div>
      </section>
    </div>
  );
}
