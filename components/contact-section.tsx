"use client";

import { ArrowUpRight, CalendarDays, Download, Mail, Sparkles } from "lucide-react";
import { Section } from "@/components/section";
import { BlogIcon, GitHubIcon, LinkedInIcon } from "@/components/icons";
import { SITE, bookingAnchorProps, openChat } from "@/lib/site";
import {
  B,
  BTN,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CELL_BG,
  LABEL,
  LINE_BG,
  LINK_HOVER,
  PX,
} from "@/lib/styles";

const linkClass = `inline-flex items-center gap-2 font-mono text-sm text-neutral-700 dark:text-neutral-300 ${LINK_HOVER}`;

export function ContactSection() {
  return (
    <Section id="contact" index="08" title="Contact" tagline="Let's talk">
      <div className={`grid grid-cols-1 gap-px md:grid-cols-2 ${LINE_BG}`}>
        <div className={`flex flex-col items-start gap-5 p-6 md:p-10 ${CELL_BG}`}>
          <div>
            <p className={LABEL}>Meet me</p>
            <h3 className="mt-3 text-xl font-semibold tracking-tight">Book a call</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
              Hiring, collaborating, or want to talk AI infrastructure? Pick a time that works and
              we&apos;ll chat.
            </p>
          </div>
          <a {...bookingAnchorProps} className={`${BTN} ${BTN_PRIMARY} ${B}`}>
            <CalendarDays className="size-4" strokeWidth={1.5} />
            Book a call
            <ArrowUpRight className="size-3.5" strokeWidth={1.5} />
          </a>
        </div>

        <div className={`flex flex-col items-start gap-5 p-6 md:p-10 ${CELL_BG}`}>
          <div>
            <p className={LABEL}>Ask anything</p>
            <h3 className="mt-3 text-xl font-semibold tracking-tight">Chat with my AI</h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
              Not sure where to start? Ask the assistant about my experience, projects, or stack and
              get an instant answer.
            </p>
          </div>
          <button onClick={() => openChat()} className={`${BTN} ${BTN_SECONDARY}`}>
            <Sparkles className="size-4" strokeWidth={1.5} />
            Start a chat
          </button>
        </div>
      </div>

      <div className={`flex flex-wrap gap-x-8 gap-y-4 border-t py-6 ${PX} ${B}`}>
        <a href={`mailto:${SITE.email}`} className={linkClass}>
          <Mail className="size-3.5" strokeWidth={1.5} />
          {SITE.email}
        </a>
        <a href={SITE.resume} download={SITE.resumeFileName} className={linkClass}>
          <Download className="size-3.5" strokeWidth={1.5} />
          Resume
        </a>
        <a href={SITE.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <GitHubIcon />
          GitHub
        </a>
        <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <LinkedInIcon />
          LinkedIn
        </a>
        <a href={SITE.blog} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <BlogIcon />
          Blog
        </a>
      </div>
    </Section>
  );
}
