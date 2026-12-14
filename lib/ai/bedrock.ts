import {
  BedrockRuntimeClient,
  ConverseStreamCommand,
  type ContentBlock,
  type Message,
} from "@aws-sdk/client-bedrock-runtime";
import { NotConfiguredError, type ChatMessage } from "@/lib/ai/types";

/**
 * Amazon Bedrock (Converse API) streamer.
 *
 * Config (all server-side env):
 *   BEDROCK_API_KEY | AWS_BEARER_TOKEN_BEDROCK   Bedrock API key (simplest), or
 *   BEDROCK_ACCESS_KEY_ID + BEDROCK_SECRET_ACCESS_KEY  (+ optional BEDROCK_SESSION_TOKEN), or
 *   the standard AWS credential chain (AWS_ACCESS_KEY_ID, profile, IAM role, ...)
 *   BEDROCK_REGION  (falls back to AWS_REGION, then us-east-1)
 *   BEDROCK_MODEL_ID (default amazon.nova-lite-v1:0, using the us./eu. inference profile outside us-east-1)
 */

let cachedClient: BedrockRuntimeClient | null = null;

function region(): string {
  return process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? "us-east-1";
}

function modelId(): string {
  if (process.env.BEDROCK_MODEL_ID) return process.env.BEDROCK_MODEL_ID;
  const r = region();
  if (r === "us-east-1") return "amazon.nova-lite-v1:0";
  if (r.startsWith("us-")) return "us.amazon.nova-lite-v1:0";
  if (r.startsWith("eu-")) return "eu.amazon.nova-lite-v1:0";
  return "amazon.nova-lite-v1:0";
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

export async function* streamBedrock(args: {
  system: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
}): AsyncGenerator<string> {
  const { system, messages, signal } = args;
  const conversation = toBedrockMessages(messages);
  if (conversation.length === 0) throw new Error("No user message to send");

  let response;
  try {
    response = await client().send(
      new ConverseStreamCommand({
        modelId: modelId(),
        system: [{ text: system }],
        messages: conversation,
        inferenceConfig: { maxTokens: 500, temperature: 0.3 },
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

  const filter = new ThinkingFilter();
  for await (const event of response.stream ?? []) {
    const text = event.contentBlockDelta?.delta?.text;
    if (text) {
      const visible = filter.push(text);
      if (visible) yield visible;
    }
  }
  const tail = filter.flush();
  if (tail) yield tail;
}