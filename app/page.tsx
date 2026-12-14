"use client";

import { useEffect } from "react";
import { MotionConfig, motion } from "framer-motion";
import { CalendarDays, Download, MapPin, Sparkles } from "lucide-react";
import { Section } from "@/components/section";
import { ExperienceSection } from "@/components/experience-section";
import { ProjectsSection } from "@/components/projects-section";
import { LeadershipSection } from "@/components/leadership-section";
import { StackSection } from "@/components/stack-section";
import { EducationSection } from "@/components/education-section";
import { RecognitionSection } from "@/components/recognition-section";
import { ContactSection } from "@/components/contact-section";
import { SITE, bookingAnchorProps, openChat } from "@/lib/site";
import {
  B,
  BTN,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CELL_BG,
  LABEL,
  LINE_BG,
  PX,
} from "@/lib/styles";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const stats = [
  { k: "Workshops", v: "7", d: "delivered" },
  { k: "Members", v: "700+", d: "Builder Group" },
  { k: "Hackathons", v: "7+", d: "competed · 3 judged" },
  { k: "Focus", v: "AI", d: "edge & cloud" },
];

export default function Home() {
  useEffect(() => {
    // Respect deep links (e.g. /#work); otherwise start at the top.
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <MotionConfig reducedMotion="user">
        <motion.main
          className={`mx-auto max-w-6xl border-l border-r ${B}`}
          initial="hidden"
          animate="show"
          variants={container}
        >
          <Section id="about" index="01" title="About" tagline="Hello, I'm Neel" first immediate>
            <div className="flex min-h-[calc(100dvh-var(--nav-h)-3.5rem)] flex-col">
              <div className={`flex flex-1 flex-col justify-center py-10 md:py-14 ${PX}`}>
                <div className="flex items-center gap-2 font-mono text-sm text-neutral-700 dark:text-neutral-300">
                  <MapPin className="size-3.5 shrink-0" strokeWidth={1.5} />
                  Toronto, ON
                </div>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
                  {SITE.name}
                </h1>
                <p className="mt-2 font-mono text-sm text-neutral-800 dark:text-neutral-200">
                  AI Infrastructure Engineer · Cloud & Systems Builder
                </p>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-neutral-800 dark:text-neutral-200 md:text-lg md:leading-relaxed">
                  I build AI infrastructure end-to-end - RAG pipelines, agentic systems, and the
                  serverless, edge infrastructure they run on. At Moorcheh, I&apos;ve architected
                  search improvements across AWS, GCP, on-prem, and edge deployments, and built
                  Memanto, an open-source memory layer for AI agents. Outside that, I lead the AWS
                  Student Builder Group at Sheridan and compete in - and judge - hackathons.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a {...bookingAnchorProps} className={`${BTN} ${BTN_PRIMARY} ${B}`}>
                    <CalendarDays className="size-3.5" strokeWidth={1.5} />
                    Book a call
                  </a>
                  <button onClick={() => openChat()} className={`${BTN} ${BTN_SECONDARY}`}>
                    <Sparkles className="size-3.5" strokeWidth={1.5} />
                    Ask my AI
                  </button>
                  <a href="#work" className={`${BTN} ${BTN_SECONDARY}`}>
                    View work
                  </a>
                  <a
                    href={SITE.resume}
                    download={SITE.resumeFileName}
                    className={`${BTN} ${BTN_SECONDARY}`}
                  >
                    <Download className="size-3.5" strokeWidth={1.5} />
                    Download resume
                  </a>
                </div>
              </div>

              <div className={`border-t ${B}`}>
                <div className={`grid grid-cols-2 gap-px md:grid-cols-4 ${LINE_BG}`}>
                  {stats.map((m) => (
                    <div key={m.k} className={`flex flex-col gap-1 py-6 ${PX} ${CELL_BG}`}>
                      <p className={LABEL}>{m.k}</p>
                      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums">{m.v}</p>
                      <p className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300">{m.d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          <ExperienceSection />
          <ProjectsSection />
          <LeadershipSection />
          <StackSection />
          <EducationSection />
          <RecognitionSection />
          <ContactSection />

          <footer className={`flex flex-col gap-2 border-t pb-24 pt-6 md:flex-row md:items-center md:justify-between md:pb-20 ${PX} ${B}`}>
            <p className="font-mono text-xs text-neutral-600 dark:text-neutral-300">© 2026 neelbuilds</p>
            <p className="font-mono text-xs text-neutral-600 dark:text-neutral-400">
              Built with Next.js · Toronto, ON
            </p>
          </footer>
        </motion.main>
      </MotionConfig>
    </div>
  );
}
