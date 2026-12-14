"use client";

import { leadership } from "@/lib/leadership";
import { Section } from "@/components/section";
import { CELL_BG, CELL_HOVER, LABEL, LINE_BG } from "@/lib/styles";

export function LeadershipSection() {
  return (
    <Section id="leadership" index="04" title="Leadership" tagline="Communities I lead & support">
      <div className={`grid grid-cols-1 gap-px md:grid-cols-2 ${LINE_BG}`}>
        {leadership.map((l) => (
          <div
            key={l.org}
            className={`p-6 transition-colors md:p-10 md:last:odd:col-span-2 ${CELL_BG} ${CELL_HOVER}`}
          >
            <p className={LABEL}>{l.period}</p>
            <h3 className="mt-3 text-base font-semibold">{l.role}</h3>
            <p className="mt-1 font-mono text-xs text-neutral-600 dark:text-neutral-300">{l.org}</p>
            <ul className="mt-5 space-y-2">
              {l.points.map((pt) => (
                <li
                  key={pt}
                  className="flex gap-3 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200"
                >
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-neutral-400" aria-hidden />
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
