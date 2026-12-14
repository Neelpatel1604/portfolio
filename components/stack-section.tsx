"use client";

import { stack } from "@/lib/stack";
import { Section } from "@/components/section";
import { B, CHIP, DIVIDE, PX } from "@/lib/styles";

export function StackSection() {
  return (
    <Section id="skills" index="05" title="Technical Stack" tagline="Tools I work with">
      <div className={`divide-y ${DIVIDE}`}>
        {stack.map((row) => (
          <div
            key={row.category}
            className="grid grid-cols-1 transition-colors hover:bg-neutral-100/50 dark:hover:bg-neutral-900/30 lg:grid-cols-12"
          >
            <div className={`flex items-center border-b py-4 lg:col-span-3 lg:border-b-0 lg:border-r ${PX} ${B}`}>
              <h3 className="font-mono text-xs uppercase tracking-widest text-neutral-600 dark:text-neutral-300">
                {row.category}
              </h3>
            </div>
            <div className={`flex flex-wrap items-center gap-2 py-4 lg:col-span-9 ${PX}`}>
              {row.items.map((item) => (
                <span key={item} className={`${CHIP} ${B}`}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
