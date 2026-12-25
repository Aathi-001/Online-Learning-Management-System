import { buttonClass, cardClass } from "@/components/ui/styles";

/** The card that opens the PDF of a lesson. */
export function PdfNotes({ url }: { url: string }) {
  return (
    <section
      aria-labelledby="pdf-notes"
      className={`${cardClass} flex flex-wrap items-center gap-4 p-5 sm:px-7`}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-brand-soft text-teal-brand-strong">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <path d="M14 3H6v18h12V7l-4-4Zm0 0v4h4M9 12h6M9 16h6" />
        </svg>
      </span>
      <div className="min-w-0 flex-1 basis-40">
        <h2 id="pdf-notes" className="font-bold text-slate-900">
          PDF Notes
        </h2>
        <p className="text-sm text-slate-500">Read or download the notes.</p>
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass.teal}
      >
        Open PDF Notes
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </section>
  );
}
