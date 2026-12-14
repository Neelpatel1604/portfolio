// ─── Recognition Data ─────────────────────────────────────────────────────────
// Edit this file to update the Recognition section on the portfolio.

/** A line item. Use the object form to add a verification link (e.g. a Credly badge). */
export type RecognitionItem = string | { label: string; href: string };

export type RecognitionRow = {
  category: string;
  items: RecognitionItem[];
};

export const recognition: RecognitionRow[] = [
  {
    category: "Certification",
    items: [
      {
        label: "AWS Certified Solutions Architect – Associate · Dec 2026 - Dec 2029",
        href: "https://www.credly.com/badges/1a4030b3-284f-4805-a9d2-235f41836310/public_url",
      },
      {
        label: "AWS Certified Cloud Practitioner · Aug 2024 - Aug 2027",
        href: "https://www.credly.com/badges/a1a0c75d-b2bb-4f82-b97e-a67af59589b5",
      },
    ],
  },
  {
    category: "Competitions",
    items: [
      "2nd Place · Sheridan Capstone Demo - NeuroSwitch",
      "Gold Medal · Sheridan Skills - Cloud Computing",
      "Silver Medal · Skills Ontario Provincial - Cloud Computing (representing Sheridan College)",
      "Top 12 Finalist of 100+ · InnovaS.E Entrepreneurship Competition",
    ],
  },
  {
    category: "Hackathons",
    items: ["7+ as Participant · 3 as Judge · 3-4 workshops delivered"],
  },
];
