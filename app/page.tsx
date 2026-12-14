"use client";

import { useEffect } from "react";
import { MotionConfig, motion } from "framer-motion";
import { CalendarDays, Download, MapPin } from "lucide-react";
import { Section } from "@/components/section";
import { ExperienceSection } from "@/components/experience-section";
import { ProjectsSection } from "@/components/projects-section";
import { LeadershipSection } from "@/components/leadership-section";
import { StackSection } from "@/components/stack-section";
import { EducationSection } from "@/components/education-section";
import { RecognitionSection } from "@/components/recognition-section";
import { ContactSection } from "@/components/contact-section";
import { SITE, bookingAnchorProps } from "@/lib/site";
import {
  B,
  BTN,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CELL_BG,
  LINE_BG,
  PX,
} from "@/lib/styles";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const stats = [
  { v: "2×", title: "AWS Certifications", d: "Solutions Architect · Practitioner" },
  { v: "700+", title: "Community members", d: "Founded & led" },
  { v: "2×", title: "Cloud Computing medals", d: "Gold & Silver · Sheridan Skills & Skills Ontario" },
  { v: "7+", title: "Hackathons", d: "Competed · 3 judged" },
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
          <Section id="about" index="01" title="About" tagline="Hello, I'm Neel" first immediate fill>
            <div className="flex flex-1 flex-col">
              <div className={`flex flex-1 flex-col justify-center py-10 md:py-14 ${PX}`}>
                <div className="flex items-center gap-2 font-mono text-sm text-neutral-700 dark:text-neutral-300">
                  <MapPin className="size-3.5 shrink-0" strokeWidth={1.5} />
                  Toronto, ON
                </div>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
                  {SITE.name}
                </h1>
                <p className="mt-2 text-base text-neutral-800 dark:text-neutral-200">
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
                <div className={`grid grid-cols-2 gap-px lg:grid-cols-4 ${LINE_BG}`}>
                  {stats.map((m) => (
                    <div key={m.title} className={`flex flex-col py-6 ${PX} ${CELL_BG}`}>
                      <p className="font-mono text-3xl font-semibold tabular-nums">{m.v}</p>
                      <p className="mt-2 text-sm font-medium">{m.title}</p>
                      <p className="mt-1 text-xs leading-snug text-neutral-700 dark:text-neutral-300">{m.d}</p>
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
            <p className="font-mono text-xs text-neutral-600 dark:text-neutral-300">© 2026 neelbuilds</p>          </footer>
        </motion.main>
      </MotionConfig>
    </div>
  );
}
