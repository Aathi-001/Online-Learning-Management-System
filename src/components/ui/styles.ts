const button =
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold whitespace-nowrap disabled:cursor-wait disabled:opacity-60";
const large = `${button} min-h-11 px-5`;
const small = `${button} min-h-10 px-3.5`;

/** Shared class names, so that buttons and links with one job look the same. */
export const buttonClass = {
  teal: `${large} bg-teal-brand text-white shadow-sm hover:bg-teal-brand-strong`,
  blue: `${large} bg-accent text-white shadow-sm hover:bg-accent-strong`,
  tealSoft: `${large} bg-teal-brand-soft text-teal-brand-strong hover:bg-teal-brand/20`,
  outline: `${large} border border-slate-300 bg-white text-slate-700 hover:bg-slate-100`,
  red: `${large} bg-red-700 text-white shadow-sm hover:bg-red-800`,
  smallOutline: `${small} border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`,
  smallBlue: `${small} bg-accent-soft text-accent-strong hover:bg-accent/20`,
  smallTeal: `${small} bg-teal-brand-soft text-teal-brand-strong hover:bg-teal-brand/20`,
  smallRed: `${small} text-red-700 hover:bg-red-50`,
};

// 16px text on small screens stops iOS from zooming in on focus.
export const controlClass =
  "block w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-800 placeholder:text-slate-400 aria-invalid:border-red-700 sm:text-sm";

export const cardClass =
  "rounded-2xl border border-slate-200 bg-white shadow-xs";
