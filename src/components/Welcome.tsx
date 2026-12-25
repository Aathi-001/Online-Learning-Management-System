interface WelcomeProps {
  title: string;
  name: string;
  children: React.ReactNode;
}

/** The landing content of a signed-in area until its own phase is built. */
export function Welcome({ title, name, children }: WelcomeProps) {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
        {title}
      </h1>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold break-words text-slate-900">
          {name ? `Welcome, ${name}` : "Welcome"}
        </h2>
        <p className="mt-2 text-slate-600">{children}</p>
      </div>
    </>
  );
}
