import { User } from "lucide-react";
import { AWS_ICONS, AWS_ICON_SIZE } from "@/lib/aws-icons";
import type { Diagram, DiagramNode } from "@/lib/architecture";

const NODE_W = 184;
const NODE_H = 64;
const ICON = 44; // official AWS tile, drawn at this size
const ICON_INSET = (NODE_H - ICON) / 2;
const TEXT_X = ICON_INSET + ICON + 10; // text column start, relative to the node's left edge
const PAD = 3; // gap between an arrow tip and the node edge

type Point = { x: number; y: number };

/** Point where the segment from `from` towards `to` leaves a NODE-sized box centred on `from`. */
function edgePoint(from: Point, to: Point, pad: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const hw = NODE_W / 2 + pad;
  const hh = NODE_H / 2 + pad;
  const sx = dx === 0 ? Infinity : hw / Math.abs(dx);
  const sy = dy === 0 ? Infinity : hh / Math.abs(dy);
  const t = Math.min(sx, sy);
  return { x: from.x + dx * t, y: from.y + dy * t };
}

/** The official AWS tile for a service, or a plain neutral tile with a person glyph for the end user. */
function NodeIcon({ node, x, y }: { node: DiagramNode; x: number; y: number }) {
  if (node.icon === "user") {
    return (
      <g aria-hidden="true">
        <rect x={x} y={y} width={ICON} height={ICON} className="fill-neutral-900 dark:fill-neutral-100" />
        <User
          x={x + 9}
          y={y + 9}
          width={ICON - 18}
          height={ICON - 18}
          strokeWidth={1.6}
          className="text-neutral-50 dark:text-neutral-950"
        />
      </g>
    );
  }

  // Static, trusted markup vendored from the official AWS asset package (see lib/aws-icons.ts).
  return (
    <svg
      x={x}
      y={y}
      width={ICON}
      height={ICON}
      viewBox={`0 0 ${AWS_ICON_SIZE} ${AWS_ICON_SIZE}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: AWS_ICONS[node.icon].body }}
    />
  );
}

function NodeShape({ node }: { node: DiagramNode }) {
  const x = node.x - NODE_W / 2;
  const y = node.y - NODE_H / 2;
  const twoLines = node.sub?.length === 2;

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={NODE_W}
        height={NODE_H}
        className="fill-neutral-50 stroke-neutral-900 dark:fill-neutral-950 dark:stroke-neutral-500"
        strokeWidth={1}
      />
      <NodeIcon node={node} x={x + ICON_INSET} y={y + ICON_INSET} />
      <text
        x={x + TEXT_X}
        y={y + (twoLines ? 24 : 29)}
        className="fill-neutral-900 text-[13px] font-semibold dark:fill-neutral-100"
      >
        {node.label}
      </text>
      {node.sub?.map((line, i) => (
        <text
          key={line}
          x={x + TEXT_X}
          y={y + (twoLines ? 40 : 45) + i * 13}
          className="fill-neutral-600 text-[10.5px] dark:fill-neutral-400"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function Legend({ showAsync }: { showAsync: boolean }) {
  return (
    <ul
      aria-label="Legend"
      className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-wider text-neutral-600 dark:text-neutral-400"
    >
      <li className="flex items-center gap-2">
        <svg width="28" height="8" aria-hidden="true">
          <line x1="0" y1="4" x2="28" y2="4" strokeWidth="1.5" className="stroke-neutral-600 dark:stroke-neutral-400" />
        </svg>
        Direct call
      </li>
      {showAsync && (
        <li className="flex items-center gap-2">
          <svg width="28" height="8" aria-hidden="true">
            <line
              x1="0"
              y1="4"
              x2="28"
              y2="4"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              className="stroke-neutral-600 dark:stroke-neutral-400"
            />
          </svg>
          Async / event-driven
        </li>
      )}
    </ul>
  );
}

/** Pure-SVG architecture diagram with official AWS icons. Theme-aware, no client JS, scrolls sideways on small screens. */
export function ArchitectureDiagram({ diagram, id, label }: { diagram: Diagram; id: string; label: string }) {
  const byId = new Map(diagram.nodes.map((n) => [n.id, n]));
  const arrow = `${id}-arrow`;

  const edges = diagram.edges.map((e) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) throw new Error(`Diagram edge references an unknown node: ${e.from} -> ${e.to}`);
    const start = edgePoint(a, b, 0);
    const end = edgePoint(b, a, PAD);
    const t = e.t ?? 0.5;
    return { ...e, start, end, mid: { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t } };
  });

  return (
    <div>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${diagram.width} ${diagram.height}`}
          role="img"
          aria-label={label}
          className="mx-auto block h-auto w-full min-w-[980px]"
        >
          <title>{label}</title>
          <defs>
            <marker
              id={arrow}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerUnits="userSpaceOnUse"
              markerWidth="10"
              markerHeight="10"
              orient="auto"
            >
              <path d="M0 0 L10 5 L0 10 z" className="fill-neutral-700 dark:fill-neutral-300" />
            </marker>
          </defs>

          {diagram.zones.map((z) => (
            <g key={z.label}>
              <rect
                x={z.x}
                y={z.y}
                width={z.w}
                height={z.h}
                fill="none"
                strokeDasharray="5 4"
                className="stroke-neutral-400 dark:stroke-neutral-600"
                strokeWidth={1}
              />
              <text
                x={z.x + 10}
                y={z.y + 16}
                className="fill-neutral-500 font-mono text-[10px] uppercase tracking-[0.18em] dark:fill-neutral-400"
              >
                {z.label}
              </text>
            </g>
          ))}

          {edges.map((e) => (
            <line
              key={`${e.from}-${e.to}`}
              x1={e.start.x}
              y1={e.start.y}
              x2={e.end.x}
              y2={e.end.y}
              strokeWidth={1.5}
              strokeDasharray={e.dashed ? "5 4" : undefined}
              markerEnd={`url(#${arrow})`}
              className="stroke-neutral-700 dark:stroke-neutral-300"
            />
          ))}

          {diagram.nodes.map((n) => (
            <NodeShape key={n.id} node={n} />
          ))}

          {edges.map((e) =>
            e.label ? (
              <g key={`${e.from}-${e.to}-label`}>
                <rect
                  x={e.mid.x - (e.label.length * 5.5 + 12) / 2}
                  y={e.mid.y - 8}
                  width={e.label.length * 5.5 + 12}
                  height={16}
                  className="fill-neutral-50 dark:fill-neutral-950"
                />
                <text
                  x={e.mid.x}
                  y={e.mid.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-neutral-700 text-[10.5px] dark:fill-neutral-300"
                >
                  {e.label}
                </text>
              </g>
            ) : null,
          )}
        </svg>
      </div>
      <Legend showAsync={diagram.edges.some((e) => e.dashed)} />
    </div>
  );
}
