import nodemailer from "nodemailer";
import { SITE } from "@/lib/site";

/**
 * Receives the optional "follow up with me" form from the chat and emails it to the site owner via Gmail SMTP.
 *
 *   SMTP_USER          Gmail address that sends the mail (required)
 *   SMTP_APP_PASSWORD  16-character Google App Password for that account (required, needs 2-Step Verification)
 *   LEAD_TO_EMAIL      where leads are delivered (default: SITE.email)
 */
export const runtime = "nodejs";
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

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) {
    console.error("[lead] SMTP_USER / SMTP_APP_PASSWORD are not set");
    return json("This isn't set up yet. Please email directly instead.", 503);
  }

  try {
    const transporter = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
    await transporter.sendMail({
      from: `Portfolio Chat <${user}>`,
      to: process.env.LEAD_TO_EMAIL ?? SITE.email,
      replyTo: `${name.replace(/[<>"]/g, "")} <${email}>`,
      subject: `Portfolio chat: ${name} wants to follow up`,
      text: `${name} <${email}> asked you to follow up after chatting on your site.\n\n--- Chat ---\n\n${transcript || "(no transcript)"}\n`,
    });
  } catch (err) {
    console.error("[lead] SMTP error", err);
    return json("Couldn't send that. Please try again or email directly.", 502);
  }
  return Response.json({ ok: true });
}
