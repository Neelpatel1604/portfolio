import {
  BedrockRuntimeClient,
  ConverseStreamCommand,
  type ContentBlock,
  type Message,
  type ToolConfiguration,
} from "@aws-sdk/client-bedrock-runtime";
import { NotConfiguredError, type ChatMessage } from "@/lib/ai/types";

/**
 * Amazon Bedrock (Converse API) streamer with a small tool-use loop.
 *
 * Config (all server-side env):
 *   BEDROCK_API_KEY | AWS_BEARER_TOKEN_BEDROCK   Bedrock API key (simplest), or
 *   BEDROCK_ACCESS_KEY_ID + BEDROCK_SECRET_ACCESS_KEY  (+ optional BEDROCK_SESSION_TOKEN), or
 *   the standard AWS credential chain (AWS_ACCESS_KEY_ID, profile, IAM role, ...)
 *   BEDROCK_REGION  (falls back to AWS_REGION, then us-east-1)
 *   BEDROCK_MODEL_ID (default amazon.nova-micro-v1:0, using the us./eu. inference profile outside us-east-1)
 */

const MAX_TOOL_ROUNDS = 4;

let cachedClient: BedrockRuntimeClient | null = null;

function region(): string {
  return process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? "us-east-1";
}

function modelId(): string {
  if (process.env.BEDROCK_MODEL_ID) return process.env.BEDROCK_MODEL_ID;
  const r = region();
  if (r === "us-east-1") return "amazon.nova-micro-v1:0";
  if (r.startsWith("us-")) return "us.amazon.nova-micro-v1:0";
  if (r.startsWith("eu-")) return "eu.amazon.nova-micro-v1:0";
  return "amazon.nova-micro-v1:0";
}

function client(): BedrockRuntimeClient {
  if (cachedClient) return cachedClient;

  const token = process.env.BEDROCK_API_KEY ?? process.env.AWS_BEARER_TOKEN_BEDROCK;
  const keyId = process.env.BEDROCK_ACCESS_KEY_ID;
  const secret = process.env.BEDROCK_SECRET_ACCESS_KEY;

  if (token) {
    cachedClient = new BedrockRuntimeClient({
      region: region(),
      token: { token },
      authSchemePreference: ["httpBearerAuth"],
    });
  } else if (keyId && secret) {
    cachedClient = new BedrockRuntimeClient({
      region: region(),
      credentials: { accessKeyId: keyId, secretAccessKey: secret, sessionToken: process.env.BEDROCK_SESSION_TOKEN },
    });
  } else {
    cachedClient = new BedrockRuntimeClient({ region: region() });
  }
  return cachedClient;
}

/** Bedrock needs strictly alternating roles that start with "user". */
function toBedrockMessages(messages: ChatMessage[]): Message[] {
  const out: Message[] = [];
  for (const m of messages) {
    const last = out[out.length - 1];
    if (last && last.role === m.role) {
      (last.content as ContentBlock[]).push({ text: m.content });
    } else if (out.length === 0 && m.role === "assistant") {
      continue;
    } else {
      out.push({ role: m.role, content: [{ text: m.content }] });
    }
  }
  return out;
}

/** Removes <thinking>...</thinking> scratchpad text that Nova sometimes emits around tool calls. */
class ThinkingFilter {
  private buf = "";
  private inside = false;

  push(chunk: string): string {
    this.buf += chunk;
    let out = "";
    while (true) {
      const tag = this.inside ? "</thinking>" : "<thinking>";
      const i = this.buf.indexOf(tag);
      if (i >= 0) {
        if (!this.inside) out += this.buf.slice(0, i);
        this.buf = this.buf.slice(i + tag.length);
        this.inside = !this.inside;
        continue;
      }
      // Hold back a possible partial tag at the end of the buffer.
      let keep = 0;
      for (let k = Math.min(tag.length - 1, this.buf.length); k > 0; k--) {
        if (tag.startsWith(this.buf.slice(-k))) {
          keep = k;
          break;
        }
      }
      if (!this.inside) out += this.buf.slice(0, this.buf.length - keep);
      this.buf = this.buf.slice(this.buf.length - keep);
      return out;
    }
  }

  flush(): string {
    const rest = this.inside ? "" : this.buf;
    this.buf = "";
    return rest;
  }
}

type Block =
  | { kind: "text"; text: string }
  | { kind: "tool"; id: string; name: string; input: string };

export async function* streamBedrock(args: {
  system: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
  tools?: ToolConfiguration["tools"];
  runTool?: (name: string, input: unknown) => Promise<string>;
}): AsyncGenerator<string> {
  const { system, messages, signal, tools, runTool } = args;
  const conversation = toBedrockMessages(messages);
  if (conversation.length === 0) throw new Error("No user message to send");

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    let response;
    try {
      response = await client().send(
        new ConverseStreamCommand({
          modelId: modelId(),
          system: [{ text: system }],
          messages: conversation,
          inferenceConfig: { maxTokens: 700, temperature: 0.3 },
          // No tool config on the last round, so the model has to answer in text.
          toolConfig: tools && runTool && round < MAX_TOOL_ROUNDS ? { tools } : undefined,
        }),
        { abortSignal: signal },
      );
    } catch (err) {
      const name = (err as Error)?.name ?? "";
      if (/Credential|ExpiredToken|UnrecognizedClient|InvalidSignature|AccessDenied|Unauthorized/i.test(name)) {
        console.error("[chat] Bedrock auth/config problem:", name, (err as Error).message);
        throw new NotConfiguredError(name);
      }
      throw err;
    }

    const blocks = new Map<number, Block>();
    const filter = new ThinkingFilter();
    let stopReason: string | undefined;

    for await (const event of response.stream ?? []) {
      const start = event.contentBlockStart;
      if (start?.start?.toolUse) {
        blocks.set(start.contentBlockIndex ?? 0, {
          kind: "tool",
          id: start.start.toolUse.toolUseId ?? "",
          name: start.start.toolUse.name ?? "",
          input: "",
        });
      }

      const delta = event.contentBlockDelta;
      if (delta?.delta) {
        const index = delta.contentBlockIndex ?? 0;
        if (delta.delta.text) {
          const existing = blocks.get(index);
          if (existing?.kind === "text") existing.text += delta.delta.text;
          else blocks.set(index, { kind: "text", text: delta.delta.text });
          const visible = filter.push(delta.delta.text);
          if (visible) yield visible;
        } else if (delta.delta.toolUse?.input) {
          const existing = blocks.get(index);
          if (existing?.kind === "tool") existing.input += delta.delta.toolUse.input;
        }
      }

      if (event.messageStop) stopReason = event.messageStop.stopReason;
    }

    const tail = filter.flush();
    if (tail) yield tail;

    const ordered = [...blocks.entries()].sort((a, b) => a[0] - b[0]).map(([, b]) => b);
    const toolBlocks = ordered.filter((b): b is Extract<Block, { kind: "tool" }> => b.kind === "tool");

    if (stopReason !== "tool_use" || toolBlocks.length === 0 || !runTool) return;

    // Record what the model said (text + tool calls), run the tools, and loop with the results.
    const assistantContent: ContentBlock[] = [];
    for (const b of ordered) {
      if (b.kind === "text") {
        const cleaned = b.text.replace(/<thinking>[\s\S]*?<\/thinking>/g, "").trim();
        if (cleaned) assistantContent.push({ text: cleaned });
      } else {
        let parsed: unknown = {};
        try {
          parsed = b.input ? JSON.parse(b.input) : {};
        } catch {
          // leave as empty object; the tool will reject the missing fields
        }
        assistantContent.push({ toolUse: { toolUseId: b.id, name: b.name, input: parsed as Record<string, never> } });
      }
    }
    conversation.push({ role: "assistant", content: assistantContent });

    const results = await Promise.all(
      toolBlocks.map(async (b) => {
        let parsed: unknown = {};
        try {
          parsed = b.input ? JSON.parse(b.input) : {};
        } catch {
          // handled by the tool
        }
        const text = await runTool(b.name, parsed);
        return { toolResult: { toolUseId: b.id, content: [{ text }] } } as ContentBlock;
      }),
    );
    conversation.push({ role: "user", content: results });
  }
}
