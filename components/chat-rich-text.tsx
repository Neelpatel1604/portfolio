import { Fragment } from "react";

const URL_RE = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;

/** Turns URLs and emails in plain text into links. */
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

/** **bold** + links. Unfinished markers (mid-stream) just show as text until they close. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*\n]+\*\*)/g).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <strong key={i} className="font-semibold">
            <Linkified text={part.slice(2, -2)} />
          </strong>
        ) : (
          <Linkified key={i} text={part} />
        ),
      )}
    </>
  );
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "ul" | "ol"; items: string[] };

const BULLET = /^\s*[-*•]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;
const HEADING = /^\s*#{1,6}\s+(.*)$/;

function parse(text: string): Block[] {
  const blocks: Block[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const bullet = line.match(BULLET);
    const numbered = line.match(NUMBERED);
    const kind = bullet ? "ul" : numbered ? "ol" : null;
    if (kind) {
      const item = (bullet ?? numbered)![1];
      const last = blocks[blocks.length - 1];
      if (last && last.kind === kind) last.items.push(item);
      else blocks.push({ kind, items: [item] });
      continue;
    }
    const heading = line.match(HEADING);
    blocks.push({ kind: "p", text: heading ? `**${heading[1].replace(/\*\*/g, "")}**` : line.trim() });
  }
  return blocks;
}

/** Renders a model reply (light markdown: bold, bullets, numbered lists, headings, links) without a dependency. */
export function RichText({ text }: { text: string }) {
  const blocks = parse(text);
  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.kind === "p" ? (
          <p key={i}>
            <Inline text={b.text} />
          </p>
        ) : b.kind === "ul" ? (
          <ul key={i} className="list-disc space-y-1 pl-4 marker:text-neutral-500">
            {b.items.map((item, j) => (
              <li key={j}>
                <Inline text={item} />
              </li>
            ))}
          </ul>
        ) : (
          <ol key={i} className="list-decimal space-y-1 pl-4 marker:text-neutral-500">
            {b.items.map((item, j) => (
              <li key={j}>
                <Inline text={item} />
              </li>
            ))}
          </ol>
        ),
      )}
    </div>
  );
}
