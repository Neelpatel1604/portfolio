import { SITE } from "@/lib/site";

/**
 * Receives an optional "follow up with me" form from the chat and emails it to the site owner via Resend.
 *
 *   RESEND_API_KEY    (required)
 *   LEAD_TO_EMAIL     (default: SITE.email)
 *   LEAD_FROM_EMAIL   (default: "Portfolio Chat <onboarding@resend.dev>", which can only deliver to your own Resend account email until you verify a domain)
 */
export const maxDuration = 15;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_MESSAGES = 12;
const MAX_CHARS = 1000;

// Best-effort per-IP limiter (in-memory, per serverless instance).
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 3;
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [key, v] of hits) if (v.resetAt < now) hits.delete(key);
  }
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

function json(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json("Invalid request.", 400);
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success for bots.
  if (typeof body.website === "string" && body.website) return Response.json({ ok: true });

  const name = typeof body.name === "string" ? oneLine(body.name).slice(0, 100) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  if (name.length < 2) return json("Please enter your name.", 400);
  if (!EMAIL_RE.test(email)) return json("Please enter a valid email address.", 400);
  if (rateLimited(ip)) return json("Too many submissions. Please try again later.", 429);

  const transcript = Array.isArray(body.messages)
    ? body.messages
        .slice(-MAX_MESSAGES)
        .filter(
          (m): m is { role: "user" | "assistant"; content: string } =>
            !!m &&
            typeof m === "object" &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string",
        )
        .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content.slice(0, MAX_CHARS)}`)
        .join("\n\n")
    : "";

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[lead] RESEND_API_KEY is not set");
    return json("This isn't set up yet. Please email directly instead.", 503);
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.LEAD_FROM_EMAIL ?? "Portfolio Chat <onboarding@resend.dev>",
      to: [process.env.LEAD_TO_EMAIL ?? SITE.email],
      reply_to: email,
      subject: `Portfolio chat: ${name} wants to follow up`,
      text: `${name} <${email}> asked you to follow up after chatting on your site.\n\n--- Chat ---\n\n${transcript || "(no transcript)"}\n`,
    }),
  }).catch(() => null);

  if (!res || !res.ok) {
    console.error("[lead] Resend error", res?.status, await res?.text().catch(() => ""));
    return json("Couldn't send that. Please try again or email directly.", 502);
  }

  return Response.json({ ok: true });
}
