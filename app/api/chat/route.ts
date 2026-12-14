import { buildSystemPrompt } from "@/lib/chat-context";
import { streamBedrock } from "@/lib/ai/bedrock";
import { streamOpenAI } from "@/lib/ai/openai";
import { BOOKING_TOOLS, runTool } from "@/lib/ai/tools";
import { NotConfiguredError, type ChatMessage } from "@/lib/ai/types";
import { getCalTarget, safeTimeZone } from "@/lib/cal";

/**
 * Streaming chat endpoint for the portfolio assistant.
 *
 * AI_PROVIDER=bedrock (default)  Amazon Bedrock, amazon.nova-micro-v1:0, can book calls via Cal.com
 * AI_PROVIDER=openai             any OpenAI-compatible API (AI_API_KEY / AI_MODEL / AI_BASE_URL), chat only
 *
 * See lib/ai/bedrock.ts for the Bedrock env vars.
 */
export const maxDuration = 30;

const MAX_MESSAGES = 12;
const MAX_CHARS = 1000;

// Best-effort per-IP limiter. In-memory, so on serverless it is per-instance, not global.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;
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

function parseBody(body: unknown): { messages: ChatMessage[]; timeZone: string } | null {
  if (!body || typeof body !== "object" || !("messages" in body)) return null;
  const { messages: raw, timeZone } = body as { messages: unknown; timeZone?: unknown };
  if (!Array.isArray(raw) || raw.length === 0) return null;

  const messages: ChatMessage[] = [];
  for (const m of raw.slice(-MAX_MESSAGES)) {
    if (
      !m ||
      typeof m !== "object" ||
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string"
    ) {
      return null;
    }
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (content) messages.push({ role: m.role, content });
  }
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") return null;
  return { messages, timeZone: safeTimeZone(timeZone) };
}

function json(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return json("Too many messages. Please try again in a few minutes.", 429);
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return json("Invalid request.", 400);
  }
  const parsed = parseBody(rawBody);
  if (!parsed) return json("Invalid request.", 400);
  const { messages, timeZone } = parsed;

  const provider = process.env.AI_PROVIDER === "openai" ? "openai" : "bedrock";
  const target = provider === "bedrock" ? getCalTarget() : null;
  const system = buildSystemPrompt({ timeZone, canBook: !!target });
  const signal = request.signal;

  const source =
    provider === "bedrock"
      ? streamBedrock({
          system,
          messages,
          signal,
          tools: target ? BOOKING_TOOLS : undefined,
          runTool: target ? (name, input) => runTool(name, input, { target, timeZone, ip }) : undefined,
        })
      : streamOpenAI({ system, messages, signal });

  // Wait for the first token so config/auth/upstream errors become a proper HTTP error.
  const iterator = source[Symbol.asyncIterator]();
  let first: IteratorResult<string>;
  try {
    first = await iterator.next();
  } catch (err) {
    if (err instanceof NotConfiguredError) {
      return json("The AI assistant isn't configured yet.", 503);
    }
    console.error("[chat] upstream error", err);
    return json("The AI service returned an error.", 502);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        let result = first;
        while (!result.done) {
          controller.enqueue(encoder.encode(result.value));
          result = await iterator.next();
        }
        controller.close();
      } catch (err) {
        console.error("[chat] stream error", err);
        controller.error(err);
      }
    },
    cancel() {
      iterator.return?.(undefined);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
