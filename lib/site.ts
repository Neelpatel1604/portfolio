/** Site-wide links and settings. */

export const SITE = {
  name: "Neel Patel",
  email: "neelvp2004@gmail.com",
  github: "https://github.com/Neelpatel1604",
  linkedin: "https://www.linkedin.com/in/neelbuilds",
  blog: "https://blog.neelbuilds.com/",
  resume: "/Neelkumar_patel.pdf",
  resumeFileName: "Neelkumar_patel.pdf",
} as const;

/**
 * Meeting link (set `NEXT_PUBLIC_BOOKING_URL` in `.env.local`).
 * Until it is set, "Book a call" falls back to an email so the button is never dead.
 */
const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();

export const bookingLink = BOOKING_URL
  ? { href: BOOKING_URL, external: true }
  : {
      href: `mailto:${SITE.email}?subject=${encodeURIComponent("Let's schedule a call")}`,
      external: false,
    };

/** Props to spread onto an `<a>` that opens the booking page. */
export const bookingAnchorProps = bookingLink.external
  ? { href: bookingLink.href, target: "_blank", rel: "noopener noreferrer" }
  : { href: bookingLink.href };

/** Dispatched on `window` to open the AI chat from anywhere (optionally with a first question). */
export const OPEN_CHAT_EVENT = "portfolio:open-chat";

export function openChat(prompt?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}
