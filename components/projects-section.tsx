"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { architectures } from "@/lib/architecture";
import { projects } from "@/lib/projects";
import { Section } from "@/components/section";
import { GitHubIcon } from "@/components/icons";
import { B, BTN_SECONDARY, CELL_BG, CELL_HOVER, CHIP, LINE_BG } from "@/lib/styles";

/** Projects that have a diagram on /architecture, keyed by title. */
const architectureIds = new Map(architectures.map((a) => [a.projectTitle, a.id]));

export function ProjectsSection() {
  return (
    <Section id="projects" index="03" title="Projects" tagline="Hackathons & side projects">
      {/* gap-px over a line-coloured background draws 1px dividers without per-card border logic */}
      <div className={`grid grid-cols-1 gap-px md:grid-cols-2 ${LINE_BG}`}>
        {projects.map((proj) => (
          <article
            key={proj.title}
            className={`group flex flex-col p-6 transition-colors md:p-10 md:last:odd:col-span-2 ${CELL_BG} ${CELL_HOVER}`}
          >
            {proj.year && (
              <span className="mb-3 font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
                {proj.year}
              </span>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold tracking-tight">{proj.title}</h3>
              <div className="flex shrink-0 items-center gap-2">
                {architectureIds.has(proj.title) && (
                  <Link
                    href={`/architecture#${architectureIds.get(proj.title)}`}
                    className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${BTN_SECONDARY}`}
                  >
                    Architecture
                  </Link>
                )}
                <a
                  href={proj.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${proj.title} on GitHub`}
                  className={`inline-flex items-center justify-center border p-1.5 transition-colors ${BTN_SECONDARY}`}
                >
                  <GitHubIcon />
                </a>
                <a
                  href={proj.devpost}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${BTN_SECONDARY}`}
                >
                  View <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
              {proj.desc}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {proj.tags.map((t) => (
                <span key={t} className={`${CHIP} ${B}`}>
                  {t}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
