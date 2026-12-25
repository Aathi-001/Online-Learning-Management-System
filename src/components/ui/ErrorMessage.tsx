/** Announced by screen readers when the message appears. */
export function ErrorMessage({ message }: { message?: string | null }) {
  return (
    <div role="alert" className="empty:hidden">
      {message && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {message}
        </p>
      )}
    </div>
  );
}
