"use client";

import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { B } from "@/lib/styles";

type SectionProps = {
  id: string;
  index: string;
  title: string;
  /** Short tagline shown on the right of the header (desktop only). */
  tagline?: string;
  /** The first section sits flush under the nav, so it has no divider above it. */
  first?: boolean;
  /** Animate with the page load (parent stagger) instead of when scrolled into view. */
  immediate?: boolean;
  /** Stretch the section to exactly fill the first screen below the nav (hero), so the next section doesn't peek in. */
  fill?: boolean;
  children: React.ReactNode;
};

/**
 * Every top-level section goes through this wrapper so they all get the same:
 *   1. a full-width rule above it (clear "new section starts here" cue)
 *   2. sticky header with an inverted index cell, so you always know where you are
 *   3. scroll offset for the sticky nav when jumping via #anchors
 */
export function Section({
  id,
  index,
  title,
  tagline,
  first = false,
  immediate = false,
  fill = false,
  children,
}: SectionProps) {
  const inView = immediate
    ? {}
    : {
        initial: "hidden",
        whileInView: "show",
        viewport: { once: true, amount: 0.05 },
      };

  return (
    <motion.section
      id={id}
      variants={fadeUp}
      {...inView}
      className={`scroll-mt-[var(--nav-h)] ${first ? "" : `border-t ${B}`} ${fill ? "flex min-h-[calc(100dvh-var(--nav-h))] flex-col" : ""}`}
    >
      <header
        className={`sticky top-[var(--nav-h)] z-20 flex shrink-0 items-stretch border-b bg-neutral-100 dark:bg-neutral-900 ${B}`}
      >
        <span
          className={`flex w-14 shrink-0 items-center justify-center border-r bg-neutral-900 font-mono text-xs font-medium tabular-nums text-neutral-50 dark:bg-neutral-100 dark:text-neutral-950 md:w-20 ${B}`}
        >
          {index}
        </span>
        <h2 className="flex flex-1 items-center py-4 pl-5 pr-6 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-900 dark:text-neutral-100 md:pl-8 md:pr-10">
          {title}
        </h2>
        {tagline && (
          <p className="hidden items-center pr-10 text-xs text-neutral-600 dark:text-neutral-400 md:flex">
            {tagline}
          </p>
        )}
      </header>

      {children}
    </motion.section>
  );
}
