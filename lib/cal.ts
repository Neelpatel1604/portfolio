/**
 * Minimal Cal.com v2 client for the chat assistant (server-side only).
 * Works against a public event type, so no API key is needed: the username and
 * event slug are read from NEXT_PUBLIC_BOOKING_URL (e.g. https://cal.com/neelbuilds/15-min).
 */

const API = "https://api.cal.com/v2";
const SLOTS_VERSION = "2024-09-04";
const BOOKINGS_VERSION = "2024-08-13";

export type CalTarget = { username: string; eventTypeSlug: string };
export type Slot = { startMs: number };

export function getCalTarget(): CalTarget | null {
  const raw = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (!/(^|\.)cal\.com$/.test(url.hostname)) return null;
    const [username, eventTypeSlug] = url.pathname.split("/").filter(Boolean);
    return username && eventTypeSlug ? { username, eventTypeSlug } : null;
  } catch {
    return null;
  }
}

/** Falls back to UTC for anything that isn't a valid IANA time zone. */
export function safeTimeZone(tz: unknown): string {
  if (typeof tz !== "string" || !tz) return "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

export function formatSlot(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(ms));
}

/** YYYY-MM-DD for `ms` in the given time zone. */
function dateKey(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(ms));
}

export async function fetchSlots(target: CalTarget, timeZone: string, days: number): Promise<Slot[]> {
  const now = Date.now();
  const params = new URLSearchParams({
    username: target.username,
    eventTypeSlug: target.eventTypeSlug,
    start: dateKey(now, timeZone),
    end: dateKey(now + days * 86_400_000, timeZone),
    timeZone,
  });
  const res = await fetch(`${API}/slots?${params}`, {
    headers: { "cal-api-version": SLOTS_VERSION },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Cal.com slots request failed (${res.status})`);

  const json = (await res.json()) as { data?: Record<string, { start: string }[]> };
  const slots: Slot[] = [];
  for (const list of Object.values(json.data ?? {})) {
    for (const s of list) {
      const ms = Date.parse(s.start);
      if (Number.isFinite(ms) && ms > now) slots.push({ startMs: ms });
    }
  }
  return slots.sort((a, b) => a.startMs - b.startMs);
}

export type BookingInput = { startMs: number; name: string; email: string; timeZone: string };

export async function createBooking(
  target: CalTarget,
  { startMs, name, email, timeZone }: BookingInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await fetch(`${API}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "cal-api-version": BOOKINGS_VERSION },
    body: JSON.stringify({
      start: new Date(startMs).toISOString(),
      attendee: { name, email, timeZone, language: "en" },
      username: target.username,
      eventTypeSlug: target.eventTypeSlug,
    }),
  });
  if (res.ok) return { ok: true };
  const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
  return { ok: false, error: body?.error?.message ?? `Booking failed (${res.status})` };
}
