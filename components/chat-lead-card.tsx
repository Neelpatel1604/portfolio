"use client";

import { useState } from "react";
import { B, BTN_PRIMARY, BTN_SECONDARY } from "@/lib/styles";

type Props = {
  messages: { role: "user" | "assistant"; content: string }[];
  onSent: () => void;
  onDismiss: () => void;
};

const FIELD = `w-full border bg-transparent px-3 py-2 text-sm outline-none placeholder:text-neutral-500 focus:border-neutral-900 dark:focus:border-neutral-100 ${B}`;

/** Optional "want Neel to follow up?" form. The server saves it; the AI never claims to. */
export function ChatLeadCard({ messages, onSent, onDismiss }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, website, messages }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong. Please try again.");
      }
      onSent();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={submit} className={`space-y-3 border bg-neutral-100 p-3 dark:bg-neutral-900 ${B}`}>
      <div>
        <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">Want Neel to follow up?</p>
        <p className="mt-0.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
          Optional. Leave your name and email and he&apos;ll get this chat so he can reply. Only used for that.
        </p>
      </div>

      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        aria-label="Your name"
        autoComplete="name"
        maxLength={100}
        required
        className={FIELD}
      />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        aria-label="Your email"
        autoComplete="email"
        maxLength={200}
        required
        className={FIELD}
      />
      <input
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {error && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className={`flex-1 border px-3 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors disabled:opacity-50 ${BTN_PRIMARY} ${B}`}
        >
          {status === "sending" ? "Sending..." : "Send"}
        </button>
        <button
          type="button"
          onClick={onDismiss}
          className={`border px-3 py-2 font-mono text-[11px] uppercase tracking-widest transition-colors ${BTN_SECONDARY}`}
        >
          No thanks
        </button>
      </div>
    </form>
  );
}
