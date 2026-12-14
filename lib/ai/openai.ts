import { NotConfiguredError, type ChatStreamer } from "@/lib/ai/types";

/** Any OpenAI-compatible /chat/completions API (OpenAI, OpenRouter, Groq, ...). No tool use. */
export const streamOpenAI: ChatStreamer = async function* ({ system, messages, signal }) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) throw new NotConfiguredError("AI_API_KEY is not set");

  const baseUrl = (process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const upstream = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: process.env.AI_MODEL ?? "gpt-4o-mini",
      stream: true,
      messages: [{ role: "system", content: system }, ...messages],
    }),
    signal,
  });
  if (!upstream.ok || !upstream.body) {
    throw new Error(`OpenAI-compatible upstream ${upstream.status}: ${await upstream.text().catch(() => "")}`);
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const data = trimmed.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          const delta = JSON.parse(data)?.choices?.[0]?.delta?.content;
          if (typeof delta === "string" && delta) yield delta;
        } catch {
          // ignore keep-alives / malformed chunks
        }
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
};