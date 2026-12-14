export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Streams reply text. Both providers implement this so the route doesn't care which is used. */
export type ChatStreamer = (args: {
  system: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
}) => AsyncGenerator<string>;

/** Thrown when the selected provider has no credentials / config, so the route can answer 503. */
export class NotConfiguredError extends Error {}
