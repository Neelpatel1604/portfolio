"use client";

import { education } from "@/lib/education";
import { Section } from "@/components/section";
import { B, DIVIDE, PX, ROW_Y } from "@/lib/styles";

export function EducationSection() {
  return (
    <Section id="education" index="06" title="Education" tagline="Where I study">
      <div className={`divide-y ${DIVIDE}`}>
        {education.map((edu) => (
          <div
            key={edu.institution}
            className="grid grid-cols-1 transition-colors hover:bg-neutral-100/50 dark:hover:bg-neutral-900/30 lg:grid-cols-12"
          >
            <div className={`${PX} ${ROW_Y} lg:col-span-3 lg:border-r ${B}`}>
              <p className="font-mono text-xs text-neutral-600 dark:text-neutral-300">{edu.period}</p>
              <h3 className="mt-2 text-sm font-medium">{edu.institution}</h3>
            </div>
            <div className={`flex flex-col justify-center gap-1 ${PX} ${ROW_Y} lg:col-span-9`}>
              <p className="text-sm font-medium">{edu.program}</p>
              <p className="font-mono text-xs text-neutral-600 dark:text-neutral-300">{edu.note}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
