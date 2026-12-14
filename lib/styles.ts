/** Shared layout tokens for the portfolio grid. Keep every section on these so spacing and borders stay consistent. */

/** Border colour used for every grid line. */
export const B = "border-neutral-900 dark:border-neutral-800";

/** `divide-*` colour that matches `B`. */
export const DIVIDE = "divide-neutral-900 dark:divide-neutral-800";

/** Background that matches `B`; used as a 1px "gap" colour for card grids. */
export const LINE_BG = "bg-neutral-900 dark:bg-neutral-800";

/** Solid cell background (needed so card grids using `gap-px` don't show the line colour through). */
export const CELL_BG = "bg-neutral-50 dark:bg-neutral-950";
export const CELL_HOVER = "hover:bg-neutral-100 dark:hover:bg-neutral-900";

/** Horizontal gutter. Every row, header and card uses this so content lines up down the page. */
export const PX = "px-6 md:px-10";

/** Vertical padding for a standard content row. */
export const ROW_Y = "py-6 md:py-8";

export const LINK_HOVER =
  "transition-colors hover:text-neutral-950 dark:hover:text-white";

export const BTN_PRIMARY =
  "bg-neutral-900 text-neutral-50 hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200";

export const ACTIVE_NAV =
  "text-neutral-900 dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-900";

/** Small uppercase mono label (dates, categories, stat names). */
export const LABEL =
  "font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-600 dark:text-neutral-300";

/** Tag / chip. Combine with `B`. */
export const CHIP =
  "border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-neutral-700 dark:text-neutral-300";

/** Base button. Combine with `BTN_PRIMARY` or `BTN_SECONDARY`. */
export const BTN =
  "inline-flex items-center justify-center gap-2 border px-5 py-2.5 text-sm font-medium transition-colors";

export const BTN_SECONDARY = `hover:bg-neutral-100 dark:hover:bg-neutral-900 ${B}`;
