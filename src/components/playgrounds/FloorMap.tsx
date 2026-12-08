"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/* The mapping from floortrace/processor/yolox_demo/floor_tracking.py: four camera pixels map to the
   corners of a 0–100 square (cv2.getPerspectiveTransform), and a foot point is only mapped while it
   lies inside that polygon (cv2.pointPolygonTest). The frame is OpenCV's vtest.avi sample. */

type P = [number, number];
const W = 768, H = 576;
const CALIB: P[] = [[258, 213], [702, 238], [684, 452], [170, 258]];
const MAP: P[] = [[0, 0], [100, 0], [100, 100], [0, 100]];
const LABELS = ["A", "C", "B", "D"];
const PEOPLE0: P[] = [[334, 238], [463, 294], [487, 304], [512, 290], [663, 186]];

// Solve the 8 unknowns of a homography from 4 point pairs (Gaussian elimination).
function homography(src: P[], dst: P[]): number[] | null {
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-9) return null;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k];
    }
  }
  return [...A.map((row, i) => row[8] / row[i]), 1];
}
const apply = (h: number[], [x, y]: P): P => {
  const w = h[6] * x + h[7] * y + h[8];
  return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
};
function inside(poly: P[], [x, y]: P) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function FloorMap() {
  const [calib, setCalib] = useState<P[]>(CALIB);
  const [people, setPeople] = useState<P[]>(PEOPLE0);
  const svg = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{ kind: "c" | "p"; i: number } | null>(null);
  const h = useMemo(() => homography(calib, MAP), [calib]);

  const toSvg = (e: React.PointerEvent): P => {
    const r = svg.current!.getBoundingClientRect();
    return [clamp(((e.clientX - r.left) / r.width) * W, 0, W), clamp(((e.clientY - r.top) / r.height) * H, 0, H)];
  };
  const move = (kind: "c" | "p", i: number, p: P) => {
    if (kind === "c") setCalib((c) => c.map((q, j) => (j === i ? p : q)));
    else setPeople((c) => c.map((q, j) => (j === i ? p : q)));
  };
  const onKey = (kind: "c" | "p", i: number, cur: P) => (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const d: Record<string, P> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (!d[e.key]) return;
    e.preventDefault();
    move(kind, i, [clamp(cur[0] + d[e.key][0], 0, W), clamp(cur[1] + d[e.key][1], 0, H)]);
  };
  const handlers = (kind: "c" | "p", i: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      (e.target as Element).setPointerCapture(e.pointerId);
      drag.current = { kind, i };
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (drag.current?.kind === kind && drag.current.i === i) move(kind, i, toSvg(e));
    },
    onPointerUp: () => (drag.current = null),
  });

  const mapped = people.map((p) => (h && inside(calib, p) ? apply(h, p) : null));
  const onMap = mapped.filter(Boolean).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <figure className="min-w-0">
        <div className="relative overflow-hidden rounded-[22px] border border-line">
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block w-full select-none" role="group" aria-label="Camera frame with the mapped pavement and draggable foot points">
            <image href="/media/floortrace-frame.webp" width={W} height={H} />
            <polygon points={calib.map((p) => p.join(",")).join(" ")} fill="rgb(255 181 71 / 0.12)" stroke="#ffb547" strokeWidth={2.5} strokeDasharray="8 6" />
            {calib.map((p, i) => (
              <g key={`c${i}`}>
                <circle
                  cx={p[0]} cy={p[1]} r={11} fill="#ffb547" stroke="#06090b" strokeWidth={2.5}
                  className="drag-handle" tabIndex={0} role="button"
                  aria-label={`Calibration point ${LABELS[i]} at pixel ${Math.round(p[0])}, ${Math.round(p[1])}. Use arrow keys to move.`}
                  onKeyDown={onKey("c", i, p)} {...handlers("c", i)}
                />
                <text x={p[0] + 14} y={p[1] - 12} fill="#fff" fontSize={18} fontWeight={700} stroke="#06090b" strokeWidth={4} paintOrder="stroke" pointerEvents="none">{LABELS[i]}</text>
              </g>
            ))}
            {people.map((p, i) => {
              const on = !!mapped[i];
              return (
                <g key={`p${i}`}>
                  <circle
                    cx={p[0]} cy={p[1]} r={10} fill={on ? "#5fd4c4" : "#ff6b5e"} stroke="#06090b" strokeWidth={2.5}
                    className="drag-handle" tabIndex={0} role="button"
                    aria-label={`Foot point #${i + 1}, ${on ? "on the map" : "outside the mapped area"}. Use arrow keys to move.`}
                    onKeyDown={onKey("p", i, p)} {...handlers("p", i)}
                  />
                  <text x={p[0] + 12} y={p[1] + 22} fill="#fff" fontSize={17} fontWeight={700} stroke="#06090b" strokeWidth={4} paintOrder="stroke" pointerEvents="none">#{i + 1}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <figcaption className="mt-3 text-sm text-muted">Drag the numbered foot points, or the four corners A–D. Arrow keys work too.</figcaption>
      </figure>

      <div className="min-w-0" aria-live="polite">
        <div className="rounded-[22px] border border-line bg-surface p-5">
          <p className="mono flex justify-between text-[0.68rem] text-muted"><span>Overhead map, 0–100 units</span><span>{onMap} on map</span></p>
          <svg viewBox="-8 -8 116 116" className="mt-3 block w-full" role="img" aria-label={`Overhead map with ${onMap} people`}>
            <rect x={0} y={0} width={100} height={100} fill="none" stroke="var(--line-2)" strokeWidth={0.6} />
            {[25, 50, 75].map((g) => (
              <g key={g}>
                <line x1={g} y1={0} x2={g} y2={100} stroke="var(--line)" strokeWidth={0.4} />
                <line x1={0} y1={g} x2={100} y2={g} stroke="var(--line)" strokeWidth={0.4} />
              </g>
            ))}
            {["A", "C", "B", "D"].map((l, i) => (
              <text key={l} x={MAP[i][0] + (i === 1 || i === 2 ? 2 : -6)} y={MAP[i][1] + (i < 2 ? -2 : 6)} fontSize={5} fill="var(--muted)">{l}</text>
            ))}
            {mapped.map((m, i) =>
              m ? (
                <g key={i}>
                  <circle cx={m[0]} cy={m[1]} r={2.4} fill="#d4493b" />
                  <text x={m[0] + 3} y={m[1] - 2} fontSize={4.5} fill="var(--text)">#{i + 1}</text>
                </g>
              ) : null,
            )}
          </svg>
        </div>
        <ul className="mono mt-4 space-y-1 rounded-2xl border border-line bg-surface p-4 text-[0.75rem]">
          {people.map((p, i) => (
            <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)] gap-2">
              <span>#{i + 1}</span>
              <span className="text-muted">({Math.round(p[0])}, {Math.round(p[1])}) px</span>
              <span className={cn(mapped[i] ? "text-ink" : "text-red")}>{mapped[i] ? `(${mapped[i]![0].toFixed(2)}, ${mapped[i]![1].toFixed(2)})` : "not on map"}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="chip mt-4" onClick={() => { setCalib(CALIB); setPeople(PEOPLE0); }}>Reset</button>
      </div>
    </div>
  );
}
