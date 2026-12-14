"use client";

import { ArrowUpRight } from "lucide-react";
import { experiences, type Experience, type Role } from "@/lib/experience";
import { getCompanyTenure } from "@/lib/experience-duration";
import { Section } from "@/components/section";
import { B, CHIP, DIVIDE, PX, ROW_Y } from "@/lib/styles";

const TYPE_LABEL: Record<Role["type"], string> = {
  "Full-time": "Full-time",
  "Part-time": "Part-time",
  "Full-time Internship": "Full-time Intern",
  Internship: "Intern",
  Contract: "Contract",
  Freelance: "Freelance",
};

function CompanyHeader({ exp }: { exp: Experience }) {
  const tenure = getCompanyTenure(exp.roles);

  return (
    <div
      className={`flex flex-col gap-1 border-b bg-neutral-100/50 py-4 dark:bg-neutral-900/30 sm:flex-row sm:items-center sm:justify-between sm:gap-3 ${PX} ${B}`}
    >
      <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
        <h3 className="truncate text-base font-semibold tracking-tight">{exp.org}</h3>
        <span className="shrink-0 font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
          {exp.location}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {tenure && (
          <p className="font-mono text-[11px] text-neutral-600 dark:text-neutral-300">
            {tenure.range}
            <span className="text-neutral-400 dark:text-neutral-500"> · </span>
            <span className="text-neutral-600 dark:text-neutral-400">{tenure.duration}</span>
          </p>
        )}
        {exp.link && (
          <a
            href={exp.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
          >
            <span className="hidden sm:inline">{exp.link.label}</span>
            <ArrowUpRight className="size-3" strokeWidth={1.5} />
          </a>
        )}
      </div>
    </div>
  );
}

function RoleRow({ role }: { role: Role }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12">
      {/* Left: period + title + type */}
      <div className={`${PX} ${ROW_Y} lg:col-span-3 lg:border-r ${B}`}>
        <p className="font-mono text-xs text-neutral-600 dark:text-neutral-300">{role.period}</p>
        <h4 className="mt-2 text-sm font-medium leading-snug">{role.title}</h4>
        <span
          className={`mt-2 inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-neutral-600 dark:text-neutral-300 ${B}`}
        >
          {TYPE_LABEL[role.type]}
        </span>
      </div>

      {/* Right: bullets + tags */}
      <div className={`flex flex-col justify-between gap-5 ${PX} ${ROW_Y} lg:col-span-9`}>
        <ul className="space-y-2">
          {role.bullets.map((b) => (
            <li
              key={b}
              className="flex gap-3 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200"
            >
              <span
                className="mt-2 size-1 shrink-0 rounded-full bg-neutral-400"
                aria-hidden
              />
              {b}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {role.tags.map((t) => (
            <span key={t} className={`${CHIP} ${B}`}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ExperienceSection() {
  const roleCount = experiences.reduce((n, e) => n + e.roles.length, 0);

  return (
    <Section
      id="work"
      index="02"
      title="Experience"
      tagline={`${experiences.length} companies · ${roleCount} roles`}
    >
      <div className={`divide-y ${DIVIDE}`}>
        {experiences.map((exp) => (
          <div key={exp.org}>
            <CompanyHeader exp={exp} />
            <div className={`divide-y ${DIVIDE}`}>
              {exp.roles.map((role) => (
                <RoleRow key={`${exp.org}-${role.period}`} role={role} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
