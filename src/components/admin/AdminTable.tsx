/**
 * Class names for the admin tables. Below 1280px each row becomes a card, so
 * that nothing scrolls sideways. The cells then need a CellLabel.
 */
export const tableClass = {
  table: "block w-full text-left text-sm xl:table",
  head: "hidden bg-slate-50 text-xs tracking-wider text-slate-500 uppercase xl:table-header-group",
  headRow: "*:px-4 *:py-4 *:font-semibold *:first:pl-7 *:last:pr-7",
  body: "block xl:table-row-group",
  /** Add the grid columns of the card. */
  row: "relative grid items-start gap-x-5 gap-y-4 border-slate-200 p-5 not-first:border-t sm:px-7 xl:static xl:table-row xl:border-t xl:*:px-4 xl:*:py-4 xl:*:first:pl-7 xl:*:last:pr-7",
  /** The cell with the ⋮ button: in the corner of the card. */
  action: "absolute top-4 right-3 sm:right-5 xl:static xl:text-right",
  /** Around the content of the first cell, to keep it clear of that button. */
  title: "flex items-center gap-3.5 pr-10 xl:pr-0",
};

/** Names a value in a card. The table has a header row instead. */
export function CellLabel({ children }: { children: string }) {
  return (
    <span className="mb-1.5 block text-xs font-medium text-slate-500 xl:hidden">
      {children}
    </span>
  );
}
