"use client";

import { useState, useSyncExternalStore } from "react";
import { CalendarDays, Download, Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useActiveSection } from "@/hooks/use-active-section";
import { GitHubIcon } from "@/components/icons";
import { SITE, bookingAnchorProps, openChat } from "@/lib/site";
import { ACTIVE_NAV, B, BTN_PRIMARY, LINK_HOVER } from "@/lib/styles";

const links = [
  { label: "About",       href: "#about",        id: "about" },
  { label: "Experience",  href: "#work",         id: "work" },
  { label: "Projects",    href: "#projects",     id: "projects" },
  { label: "Leadership",  href: "#leadership",   id: "leadership" },
  { label: "Stack",       href: "#skills",       id: "skills" },
  { label: "Education",   href: "#education",    id: "education" },
  { label: "Awards",      href: "#achievements", id: "achievements" },
];

const sectionIds = [...links.map((l) => l.id), "contact"];

const iconBtn = `items-center border-l px-4 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900 ${B}`;
const mobileRow = `flex w-full items-center gap-2 border-b px-6 py-4 font-mono text-xs uppercase tracking-widest text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900 ${B} ${LINK_HOVER}`;

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  // false during SSR/hydration, true afterwards (avoids a theme-icon hydration mismatch)
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const active = useActiveSection(sectionIds);

  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
  const isDark = mounted && resolvedTheme === "dark";

  const linkClass = (id: string, mobile = false) => {
    const base = mobile
      ? `flex items-center border-b px-6 py-4 font-mono text-xs uppercase tracking-widest transition-colors ${B}`
      : `flex items-center border-r px-3.5 font-mono text-xs uppercase tracking-widest transition-colors ${B}`;

    if (active === id) return `${base} ${ACTIVE_NAV}`;
    return `${base} text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-neutral-100`;
  };

  return (
    <nav className={`sticky top-0 z-50 border-b bg-neutral-50/95 backdrop-blur-sm dark:bg-neutral-950/95 ${B}`}>
      <div className={`mx-auto flex h-[calc(var(--nav-h)-1px)] max-w-6xl items-stretch border-l border-r ${B}`}>
        <Link
          href="/"
          className={`flex flex-1 items-center gap-3 border-r px-6 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900 lg:flex-none ${B}`}
        >
          <span className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {SITE.name}
          </span>
        </Link>

        <div className="hidden items-stretch lg:flex">
          {links.map((link) => (
            <a key={link.id} href={link.href} className={linkClass(link.id)}>
              {link.label}
            </a>
          ))}
        </div>

        <div className="ml-auto hidden items-stretch lg:flex">
          <a
            href={SITE.resume}
            download={SITE.resumeFileName}
            className={`hidden xl:flex ${iconBtn} gap-2 font-mono text-xs uppercase tracking-widest text-neutral-700 dark:text-neutral-300`}
          >
            <Download className="size-3.5" strokeWidth={1.5} />
            Resume
          </a>

          <a
            {...bookingAnchorProps}
            className={`flex items-center gap-2 whitespace-nowrap border-l px-4 font-mono text-xs uppercase tracking-widest transition-colors ${BTN_PRIMARY} ${B}`}
          >
            <CalendarDays className="size-3.5" strokeWidth={1.5} />
            Book a call
          </a>
          <button onClick={toggleTheme} aria-label="Toggle theme" className={`flex ${iconBtn}`}>
            {isDark ? (
              <Sun className="size-4 text-neutral-700 dark:text-neutral-300" strokeWidth={1.5} />
            ) : (
              <Moon className="size-4 text-neutral-700 dark:text-neutral-300" strokeWidth={1.5} />
            )}
          </button>
          <a
            href={SITE.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className={`hidden xl:flex ${iconBtn} text-neutral-700 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-neutral-100`}
          >
            <GitHubIcon className="size-4" />
          </a>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className={`flex items-center border-l px-5 lg:hidden ${B}`}
        >
          {open ? (
            <X className="size-4 text-neutral-900 dark:text-neutral-100" strokeWidth={1.5} />
          ) : (
            <Menu className="size-4 text-neutral-900 dark:text-neutral-100" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {open && (
        <div className={`mx-auto max-h-[calc(100dvh-var(--nav-h))] max-w-6xl overflow-y-auto border-l border-r border-t ${B} lg:hidden`}>
          {links.map((link) => (
            <a key={link.id} href={link.href} onClick={() => setOpen(false)} className={linkClass(link.id, true)}>
              {link.label}
            </a>
          ))}
          <a
            {...bookingAnchorProps}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-2 border-b px-6 py-4 font-mono text-xs uppercase tracking-widest ${BTN_PRIMARY} ${B}`}
          >
            <CalendarDays className="size-3.5" strokeWidth={1.5} />
            Book a call
          </a>
          <button
            onClick={() => { setOpen(false); openChat(); }}
            className={mobileRow}
          >
            <Sparkles className="size-3.5" strokeWidth={1.5} />
            Ask AI
          </button>
          <a
            href={SITE.resume}
            download={SITE.resumeFileName}
            onClick={() => setOpen(false)}
            className={mobileRow}
          >
            <Download className="size-3.5" strokeWidth={1.5} />
            Download Resume
          </a>
          <a
            href={SITE.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={mobileRow}
          >
            <GitHubIcon />
            GitHub
          </a>
          <button onClick={() => { toggleTheme(); setOpen(false); }} className={mobileRow}>
            {isDark ? (
              <><Sun className="size-3.5" strokeWidth={1.5} /> Light Mode</>
            ) : (
              <><Moon className="size-3.5" strokeWidth={1.5} /> Dark Mode</>
            )}
          </button>
        </div>
      )}
    </nav>
  );
}
