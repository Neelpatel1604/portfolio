import type { Tool } from "@aws-sdk/client-bedrock-runtime";
import {
  type CalTarget,
  createBooking,
  fetchSlots,
  formatSlot,
} from "@/lib/cal";

/** Tool definitions in the shape Bedrock's Converse API expects. */
export const BOOKING_TOOLS: Tool[] = [
  {
    toolSpec: {
      name: "get_availability",
      description:
        "Look up open times for a 15-minute call with Neel. Call this before suggesting any time. Optionally pass a date (YYYY-MM-DD) to see every open time that day; without it you get a few options per day for the next week.",
      inputSchema: {
        json: {
          type: "object",
          properties: {
            date: { type: "string", description: "Optional day to inspect, formatted YYYY-MM-DD." },
          },
        },
      },
    },
  },
  {
    toolSpec: {
      name: "book_call",
      description:
        "Book the call. Only call this after the visitor has given their name and email AND explicitly confirmed one specific time. 'start' must be copied exactly from a get_availability result.",
      inputSchema: {
        json: {
          type: "object",
          properties: {
            start: { type: "string", description: "The slot's 'start' value, copied exactly." },
            name: { type: "string", description: "Visitor's full name." },
            email: { type: "string", description: "Visitor's email address." },
            confirmed: { type: "boolean", description: "True only if the visitor explicitly confirmed this exact time." },
          },
          required: ["start", "name", "email", "confirmed"],
        },
      },
    },
  },
];

type ToolContext = { target: CalTarget; timeZone: string; ip: string };

// Hard cap on bookings per IP so the assistant can't be used to spam the calendar.
const BOOKINGS_PER_HOUR = 3;
const bookingHits = new Map<string, number[]>();

function bookingLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (bookingHits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= BOOKINGS_PER_HOUR) {
    bookingHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  bookingHits.set(ip, recent);
  return false;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Pick up to `n` evenly spaced items. */
function spread<T>(items: T[], n: number): T[] {
  if (items.length <= n) return items;
  return Array.from({ length: n }, (_, i) => items[Math.round((i * (items.length - 1)) / (n - 1))]);
}

export async function runTool(name: string, input: unknown, ctx: ToolContext): Promise<string> {
  const args = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  try {
    if (name === "get_availability") {
      const slots = await fetchSlots(ctx.target, ctx.timeZone, 8);
      if (slots.length === 0) {
        return JSON.stringify({ slots: [], note: "No open times in the next week. Suggest the booking link instead." });
      }

      const dayOf = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: ctx.timeZone }).format(new Date(ms));
      const byDay = new Map<string, number[]>();
      for (const s of slots) {
        // Half-hour marks only, to keep the list short.
        if (new Date(s.startMs).getUTCMinutes() % 30 !== 0) continue;
        const key = dayOf(s.startMs);
        byDay.set(key, [...(byDay.get(key) ?? []), s.startMs]);
      }

      const wanted = typeof args.date === "string" ? args.date : null;
      const chosen = wanted
        ? spread(byDay.get(wanted) ?? [], 6)
        : [...byDay.values()].slice(0, 3).flatMap((day) => spread(day, 3));

      return JSON.stringify({
        timeZone: ctx.timeZone,
        slots: chosen.map((ms) => ({ label: formatSlot(ms, ctx.timeZone), start: new Date(ms).toISOString() })),
        note: chosen.length ? "Offer at most 3 of these. Use 'start' exactly when booking." : "Nothing open on that date.",
      });
    }

    if (name === "book_call") {
      const startMs = typeof args.start === "string" ? Date.parse(args.start) : NaN;
      const visitorName = typeof args.name === "string" ? args.name.trim().slice(0, 100) : "";
      const email = typeof args.email === "string" ? args.email.trim().slice(0, 200) : "";

      if (args.confirmed !== true) {
        return "Not booked. Ask the visitor to explicitly confirm the exact time first.";
      }
      if (!Number.isFinite(startMs)) return "Not booked: 'start' must be copied from get_availability.";
      if (visitorName.length < 2) return "Not booked: ask for the visitor's name.";
      if (!EMAIL_RE.test(email)) return "Not booked: that email address looks invalid. Ask again.";

      // The slot must really be open right now (guards against made-up or stale times).
      const open = await fetchSlots(ctx.target, ctx.timeZone, 14);
      if (!open.some((s) => s.startMs === startMs)) {
        return "Not booked: that time is no longer available. Call get_availability and offer new options.";
      }
      if (bookingLimited(ctx.ip)) {
        return "Not booked: too many booking attempts. Tell the visitor to use the booking link instead.";
      }

      const result = await createBooking(ctx.target, { startMs, name: visitorName, email, timeZone: ctx.timeZone });
      if (!result.ok) return `Not booked: ${result.error}`;
      return `Booked for ${formatSlot(startMs, ctx.timeZone)} (${ctx.timeZone}). A calendar invite is being emailed to ${email}.`;
    }

    return `Unknown tool: ${name}`;
  } catch (err) {
    console.error("[chat] tool error", name, err);
    return "The booking system had a problem. Tell the visitor to use the booking link instead.";
  }
}
