import type { DiagramSpec } from "@/content/projects";

/** Boxes, arrows and labels as inline SVG. Edges marked `flow` carry moving
    packets, so the direction of data is visible at a glance. */
export function Diagram({ spec, id, title }: { spec: DiagramSpec; id: string; title: string }) {
  const arrow = `${id}-arrow`;
  const d = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  return (
    <svg viewBox={`0 0 ${spec.w} ${spec.h}`} role="img" aria-label={title}>
      <defs>
        <marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path className="dg-arrowhead" d="M0 0 L10 5 L0 10 z" />
        </marker>
      </defs>

      {spec.groups?.map((g) => (
        <g key={g.label}>
          <rect className="dg-group" x={g.x} y={g.y} width={g.w} height={g.h} rx={10} />
          <text className="dg-group-label" x={g.x + 2} y={g.y - 8}>{g.label}</text>
        </g>
      ))}

      {spec.boundaries?.map((b) => (
        <g key={b.label}>
          <line className="dg-boundary" x1={b.x} y1={b.y1} x2={b.x} y2={b.y2} />
          <text className="dg-boundary-label" x={b.x} y={b.y2 + 16} textAnchor="middle">{b.label}</text>
        </g>
      ))}

      {spec.edges.map((e, i) => (
        <g key={i}>
          <path
            className={`dg-edge${e.dashed ? " is-dashed" : ""}`}
            d={d(e.points)}
            markerEnd={e.noArrow ? undefined : `url(#${arrow})`}
            markerStart={e.both ? `url(#${arrow})` : undefined}
          />
          {e.flow ? <path className="dg-flow" d={d(e.points)} /> : null}
        </g>
      ))}

      {spec.nodes.map((n) => {
        const cx = n.x + n.w / 2;
        const ly = n.y + n.h / 2 + (n.sub ? -3 : 5);
        return (
          <g key={n.id} className={`dg-node${n.tone ? ` tone-${n.tone}` : ""}`}>
            <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={8} />
            <text className="dg-label" x={cx} y={ly} textAnchor="middle">{n.label}</text>
            {n.sub ? <text className="dg-sub" x={cx} y={ly + 17} textAnchor="middle">{n.sub}</text> : null}
          </g>
        );
      })}

      {spec.edges.map((e, i) => {
        if (!e.label || e.lx == null || e.ly == null) return null;
        const anchor = e.anchor ?? "middle";
        const width = e.label.length * 6.6 + 10;
        const bx = anchor === "start" ? e.lx - 5 : anchor === "end" ? e.lx - width + 5 : e.lx - width / 2;
        return (
          <g key={`l${i}`}>
            <rect className="dg-edge-label-bg" x={bx} y={e.ly - 11} width={width} height={15} rx={3} />
            <text className="dg-edge-label" x={e.lx} y={e.ly} textAnchor={anchor}>{e.label}</text>
          </g>
        );
      })}

      {spec.notes?.map((n) => (
        <text key={n.text} className="dg-note" x={n.x} y={n.y} textAnchor="middle">{n.text}</text>
      ))}
    </svg>
  );
}
