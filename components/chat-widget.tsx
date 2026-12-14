"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ArrowUp, MessageSquare, X } from "lucide-react";
import { ChatLeadCard } from "@/components/chat-lead-card";
import { bookingAnchorProps } from "@/lib/site";
import { B, BTN_PRIMARY, BTN_SECONDARY } from "@/lib/styles";

type Message = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "What does Neel work on at Moorcheh?",
  "Tell me about Memanto",
  "What's his strongest tech stack?",
  "Is he open to new roles?",
  "How can I book a call with Neel?",
];

const URL_RE = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;

/** Turns URLs and emails in a plain-text reply into links. */
function Linkified({ text }: { text: string }) {
  const parts = text.split(URL_RE);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
        // Keep sentence punctuation out of the link
        const trailing = part.match(/[.,;:!?]+$/)?.[0] ?? "";
        const label = trailing ? part.slice(0, -trailing.length) : part;
        const href = label.includes("@") && !label.startsWith("http") ? `mailto:${label}` : label;
        return (
          <Fragment key={i}>
            <a
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="break-all underline underline-offset-2"
            >
              {label}
            </a>
            {trailing}
          </Fragment>
        );
      })}
    </>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lead, setLead] = useState<"pending" | "sent" | "dismissed">("pending");

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<Message[]>([]);
  const loadingRef = useRef(false);
  useEffect(() => {
    messagesRef.current = messages;
    loadingRef.current = loading;
  }, [messages, loading]);

  const send = useCallback(async (text: string) => {
    const content = text.trim();
    if (!content || loadingRef.current) return;

    loadingRef.current = true;
    const history: Message[] = [...messagesRef.current, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setError(null);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong. Please try again.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: reply }]);
      }
      if (!reply.trim()) throw new Error("No response. Please try again.");
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setMessages(history); // drop the empty assistant bubble
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const userCount = messages.filter((m) => m.role === "user").length;
  const showLead = lead === "pending" && !loading && !error && userCount >= 4;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, error, showLead, lead]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Chat with Neel's AI assistant"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-x-3 bottom-3 z-[60] flex h-[min(34rem,calc(100dvh-1.5rem))] flex-col border bg-neutral-50 shadow-2xl dark:bg-neutral-950 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[24rem] ${B}`}
          >
            {/* Header */}
            <div className={`flex items-stretch border-b bg-neutral-100 dark:bg-neutral-900 ${B}`}>
              <div className="flex flex-1 items-center gap-2.5 px-4 py-3">
                <MessageSquare className="size-4" strokeWidth={1.5} />
                <div className="leading-tight">
                  <p className="font-mono text-xs font-semibold uppercase tracking-widest">Ask about me</p>
                  <p className="font-mono text-[10px] text-neutral-600 dark:text-neutral-400">
                    AI assistant · answers from this site
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className={`flex items-center border-l px-4 transition-colors hover:bg-neutral-200 dark:hover:bg-neutral-800 ${B}`}
              >
                <X className="size-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
                    Hi, I&apos;m Neel&apos;s assistant. Ask me about his experience, projects or stack.
                  </p>
                  <div className="flex flex-col gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className={`border px-3 py-2 text-left text-sm transition-colors ${BTN_SECONDARY}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m, i) => (
                  <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                    <div
                      className={`max-w-[88%] whitespace-pre-wrap border px-3 py-2 text-sm leading-relaxed ${B} ${
                        m.role === "user"
                          ? "bg-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:text-neutral-950"
                          : "bg-neutral-100 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
                      }`}
                    >
                      {m.content ? (
                        <Linkified text={m.content} />
                      ) : (
                        <span className="inline-flex gap-1" aria-label="Thinking">
                          <span className="size-1.5 animate-pulse rounded-full bg-current" />
                          <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:150ms]" />
                          <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:300ms]" />
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
              {error && (
                <p role="alert" className="border border-red-700/40 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
                  {error}
                </p>
              )}
              {showLead && (
                <ChatLeadCard
                  messages={messages}
                  onSent={() => setLead("sent")}
                  onDismiss={() => setLead("dismissed")}
                />
              )}
              {lead === "sent" && (
                <p className={`border bg-neutral-100 px-3 py-2 text-sm dark:bg-neutral-900 ${B}`}>
                  Thanks! Neel got your details and will be in touch.
                </p>
              )}
            </div>

            {/* Book a call */}
            <a
              {...bookingAnchorProps}
              className={`flex items-center justify-center gap-2 border-t px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest transition-colors ${BTN_SECONDARY}`}
            >
              <CalendarDays className="size-3.5" strokeWidth={1.5} />
              Prefer to talk? Book a call
            </a>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
              className={`flex items-stretch border-t ${B}`}
            >
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send(input);
                  }
                }}
                rows={1}
                maxLength={1000}
                placeholder="Ask a question..."
                aria-label="Your message"
                className="max-h-28 min-h-11 flex-1 resize-none bg-transparent px-4 py-3 text-sm outline-none placeholder:text-neutral-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className={`flex items-center border-l px-4 transition-colors disabled:opacity-40 ${BTN_PRIMARY} ${B}`}
              >
                <ArrowUp className="size-4" strokeWidth={1.5} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open chat" title="Chat"
          className={`fixed bottom-4 right-4 z-[60] inline-flex items-center justify-center border p-3.5 shadow-lg transition-colors sm:bottom-5 sm:right-5 ${BTN_PRIMARY} ${B}`}
        >
          <MessageSquare className="size-5" strokeWidth={1.5} />
        </button>
      )}
    </>
  );
}
