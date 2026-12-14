import type { ComponentType, SVGProps } from "react";
import {
  AudioLines,
  Archive,
  Bell,
  BrainCircuit,
  Container,
  Database,
  Globe,
  ListOrdered,
  ShieldCheck,
  User,
  Waypoints,
} from "lucide-react";
import type { Diagram, DiagramNode, IconName } from "@/lib/architecture";

const NODE_W = 172;
const NODE_H = 64;
const TILE_W = 38;
const PAD = 3; // gap between an arrow tip and the node edge

type LucideIcon = ComponentType<SVGProps<SVGSVGElement> & { strokeWidth?: number }>;

/** Service → glyph. Lambda is drawn as a lambda character instead (see NodeShape). */
const ICONS: Record<Exclude<IconName, "lambda">, LucideIcon> = {
  user: User,
  auth: ShieldCheck,
  api: Waypoints,
  storage: Archive,
  database: Database,
  queue: ListOrdered,
  audio: AudioLines,
  ai: BrainCircuit,
  container: Container,
  web: Globe,
  bell: Bell,
};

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

function NodeShape({ node }: { node: DiagramNode }) {
  const x = node.x - NODE_W / 2;
  const y = node.y - NODE_H / 2;
  const compute = node.kind === "compute";
  const iconColour = compute ? "text-neutral-50 dark:text-neutral-950" : "text-neutral-900 dark:text-neutral-100";
  const Icon = node.icon === "lambda" ? null : ICONS[node.icon];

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
      <rect
        x={x}
        y={y}
        width={TILE_W}
        height={NODE_H}
        className={
          compute
            ? "fill-neutral-900 stroke-neutral-900 dark:fill-neutral-100 dark:stroke-neutral-100"
            : "fill-neutral-100 stroke-neutral-900 dark:fill-neutral-900 dark:stroke-neutral-500"
        }
        strokeWidth={1}
      />
      {Icon ? (
        <Icon
          x={x + (TILE_W - 20) / 2}
          y={y + (NODE_H - 20) / 2}
          width={20}
          height={20}
          strokeWidth={1.6}
          className={iconColour}
          aria-hidden="true"
        />
      ) : (
        <text
          x={x + TILE_W / 2}
          y={y + NODE_H / 2 + 1}
          textAnchor="middle"
          dominantBaseline="central"
          className={`fill-current text-[24px] font-semibold ${iconColour}`}
          aria-hidden="true"
        >
          λ
        </text>
      )}
      <text
        x={x + TILE_W + 9}
        y={y + (node.sub?.length === 2 ? 24 : 29)}
        className="fill-neutral-900 text-[13px] font-semibold dark:fill-neutral-100"
      >
        {node.label}
      </text>
      {node.sub?.map((line, i) => (
        <text
          key={line}
          x={x + TILE_W + 9}
          y={y + (node.sub?.length === 2 ? 40 : 45) + i * 13}
          className="fill-neutral-600 text-[10.5px] dark:fill-neutral-400"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

/** Pure-SVG architecture diagram. Theme-aware, no client JS, scrolls sideways on small screens. */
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
            markerWidth="9"
            markerHeight="9"
            orient="auto"
          >
            <path d="M0 0 L10 5 L0 10 z" className="fill-neutral-600 dark:fill-neutral-400" />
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
            strokeWidth={1.25}
            strokeDasharray={e.dashed ? "5 4" : undefined}
            markerEnd={`url(#${arrow})`}
            className="stroke-neutral-600 dark:stroke-neutral-400"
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
  );
}
