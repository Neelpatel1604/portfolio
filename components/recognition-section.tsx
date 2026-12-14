"use client";

import { ArrowUpRight } from "lucide-react";
import { recognition } from "@/lib/recognition";
import { Section } from "@/components/section";
import { B, DIVIDE, PX } from "@/lib/styles";

export function RecognitionSection() {
  return (
    <Section id="achievements" index="07" title="Recognition" tagline="Awards & certifications">
      <div className={`divide-y ${DIVIDE}`}>
        {recognition.map((row) => (
          <div
            key={row.category}
            className="grid grid-cols-1 transition-colors hover:bg-neutral-100/50 dark:hover:bg-neutral-900/30 lg:grid-cols-12"
          >
            <div className={`flex items-center border-b py-4 lg:col-span-3 lg:border-b-0 lg:border-r ${PX} ${B}`}>
              <h3 className="font-mono text-xs uppercase tracking-widest text-neutral-600 dark:text-neutral-300">
                {row.category}
              </h3>
            </div>
            <div className={`flex flex-col justify-center gap-1.5 py-4 lg:col-span-9 ${PX}`}>
              {row.items.map((it) =>
                typeof it === "string" ? (
                  <p key={it} className="text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
                    {it}
                  </p>
                ) : (
                  <a
                    key={it.href}
                    href={it.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-start gap-1.5 text-sm leading-relaxed text-neutral-800 underline-offset-4 transition-colors hover:text-neutral-950 hover:underline dark:text-neutral-200 dark:hover:text-white"
                  >
                    {it.label}
                    <ArrowUpRight className="mt-1 size-3.5 shrink-0" strokeWidth={1.5} aria-label="Verify on Credly" />
                  </a>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
