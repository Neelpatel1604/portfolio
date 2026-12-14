import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Section } from "@/components/section";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { GitHubIcon } from "@/components/icons";
import { architectures } from "@/lib/architecture";
import { projects } from "@/lib/projects";
import { BTN, BTN_SECONDARY, B, CELL_BG, CHIP, LABEL, LINE_BG, PX, ROW_Y } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Architecture - Neel Patel",
  description:
    "How my AWS projects are built: MoveMean, NovaBuddy and an AI task-tracker agent, with architecture diagrams, data flow and the services behind them.",
};

export default function ArchitecturePage() {
  return (
    <div className="bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <main className={`mx-auto max-w-6xl border-l border-r ${B}`}>
        <Section id="overview" index="01" title="Overview" tagline="How my AWS projects are built" first immediate>
          <div className={`${PX} ${ROW_Y}`}>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Architecture</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-800 dark:text-neutral-200">
              Three serverless AWS projects, drawn from their Terraform, CDK and Lambda code with the official AWS
              Architecture Icons. Solid arrows are direct calls, dashed arrows are events or async hops.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {architectures.map((a, i) => (
                <a key={a.id} href={`#${a.id}`} className={`${BTN} ${BTN_SECONDARY}`}>
                  <span className="font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
                    {String(i + 2).padStart(2, "0")}
                  </span>
                  {a.projectTitle}
                </a>
              ))}
            </div>
          </div>
        </Section>

        {architectures.map((a, i) => {
          const project = projects.find((p) => p.title === a.projectTitle);
          return (
            <Section key={a.id} id={a.id} index={String(i + 2).padStart(2, "0")} title={a.projectTitle} tagline={a.tagline}>
              <div className={`${PX} ${ROW_Y}`}>
                <p className="max-w-3xl text-base leading-relaxed text-neutral-800 dark:text-neutral-200">{a.summary}</p>
                {(project?.github ?? a.github) && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={project?.github ?? a.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${BTN} ${BTN_SECONDARY}`}
                    >
                      <GitHubIcon />
                      Source
                    </a>
                    {project && (
                      <a href={project.devpost} target="_blank" rel="noopener noreferrer" className={`${BTN} ${BTN_SECONDARY}`}>
                        Demo
                        <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className={`border-t py-6 ${B}`}>
                <p className={`${LABEL} mb-3 md:hidden ${PX}`}>Swipe the diagram sideways</p>
                <ArchitectureDiagram
                  diagram={a.diagram}
                  id={a.id}
                  label={`${a.projectTitle} AWS architecture diagram`}
                />
              </div>

              <div className={`border-t ${B}`}>
                <div className={`grid grid-cols-1 gap-px md:grid-cols-2 lg:grid-cols-3 ${LINE_BG}`}>
                  {a.steps.map((s, n) => (
                    <div key={s.title} className={`${CELL_BG} ${PX} py-6`}>
                      <p className="font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
                        {String(n + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-2 text-sm font-semibold">{s.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">{s.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`border-t ${PX} ${ROW_Y} ${B}`}>
                <p className={LABEL}>AWS services</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {a.services.map((s) => (
                    <li key={s} className={`${CHIP} ${B}`}>
                      {s}
                    </li>
                  ))}
                </ul>
                {a.notes?.map((note) => (
                  <p key={note} className="mt-4 max-w-3xl text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {note}
                  </p>
                ))}
              </div>
            </Section>
          );
        })}

        <footer className={`flex flex-col gap-2 border-t pb-24 pt-6 md:flex-row md:items-center md:justify-between md:pb-20 ${PX} ${B}`}>
          <p className="font-mono text-xs text-neutral-600 dark:text-neutral-300">© 2026 neelbuilds</p>
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-widest text-neutral-700 underline-offset-4 hover:underline dark:text-neutral-300"
          >
            Back to portfolio
          </Link>
        </footer>
      </main>
    </div>
  );
}
