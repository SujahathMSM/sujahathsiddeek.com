"use client";

import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/cn";

// Illustrative cases for a support bot. The gate logic mirrors evalX.
const CASES = [
  { id: "refund-policy", baseline: 0.92, candidate: 0.4 },
  { id: "shipping-times", baseline: 0.7, candidate: 0.95 },
  { id: "warranty-claim", baseline: 0.55, candidate: 0.9 },
  { id: "order-status", baseline: 0.8, candidate: 0.92 },
  { id: "cancel-plan", baseline: 0.65, candidate: 0.85 },
  { id: "talk-to-a-human", baseline: 0.88, candidate: 0.9 },
];

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function RegressionGate() {
  const [scores, setScores] = useState(CASES.map((c) => c.candidate));
  const [threshold, setThreshold] = useState(0.1);
  const [crash, setCrash] = useState(false);
  const id = useId();

  const effective = scores.map((s, i) => (crash && i === 3 ? 0 : s));
  const baseMean = mean(CASES.map((c) => c.baseline));
  const candMean = mean(effective);
  const drops = CASES.map((c, i) => c.baseline - effective[i]);
  const regressions = CASES.filter((_, i) => drops[i] > threshold + 1e-9 && !(crash && i === 3));
  const errorRate = crash ? 1 / CASES.length : 0;
  const errorGateFails = errorRate > 0.1;
  const meanOnlyPass = candMean >= baseMean;
  const perCasePass = !errorGateFails && regressions.length === 0;

  const verdict = useMemo(() => {
    if (errorGateFails) return "The infrastructure gate fails first: a crashed case scores 0 and counts as an error, so an outage can't pass as a low score.";
    if (perCasePass) return "Every case is within the threshold. The per-case gate passes.";
    return `The mean went ${candMean >= baseMean ? "up" : "down"}, but ${regressions.map((r) => r.id).join(", ")} dropped by more than ${threshold.toFixed(2)}. evalX blocks the merge.`;
  }, [errorGateFails, perCasePass, candMean, baseMean, regressions, threshold]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="min-w-0 rounded-[22px] border border-line bg-surface p-5 md:p-6">
        <div className="mono mb-3 grid grid-cols-[minmax(0,1fr)_auto] text-[0.68rem] text-muted">
          <span>Case, candidate score (drag) against the pinned baseline</span>
          <span>Change</span>
        </div>
        <ul className="space-y-3">
          {CASES.map((c, i) => {
            const s = effective[i];
            const d = s - c.baseline;
            const bad = drops[i] > threshold + 1e-9 && !(crash && i === 3);
            const crashed = crash && i === 3;
            return (
              <li key={c.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <label htmlFor={`${id}-${c.id}`} className="mono text-[0.8rem]">{c.id}</label>
                  <span className={cn("mono text-[0.78rem] font-[600]", crashed ? "text-red" : bad ? "text-red" : d >= 0 ? "text-teal" : "text-muted")}>
                    {crashed ? "error" : `${d >= 0 ? "+" : ""}${d.toFixed(2)}`}
                  </span>
                </div>
                <div className="relative mt-1.5">
                  <div className="pointer-events-none absolute top-1/2 h-4 w-[2px] -translate-y-1/2 rounded bg-ink" style={{ left: `calc(${c.baseline * 100}% - 1px)` }} title="baseline" />
                  <input
                    id={`${id}-${c.id}`}
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={s}
                    disabled={crashed}
                    onChange={(e) => setScores((xs) => xs.map((x, j) => (j === i ? Number(e.target.value) : x)))}
                    className={cn("range w-full", bad && "range-bad")}
                    aria-valuetext={`${s.toFixed(2)}, baseline ${c.baseline.toFixed(2)}`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-th`} className="mono flex justify-between text-[0.72rem] text-muted">
              <span>Max drop allowed per case</span>
              <span className="text-ink">{threshold.toFixed(2)}</span>
            </label>
            <input id={`${id}-th`} type="range" min={0} max={0.6} step={0.01} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="range mt-2 w-full" />
          </div>
          <div className="flex items-end gap-2">
            <button type="button" className="chip" aria-pressed={crash} onClick={() => setCrash((c) => !c)}>Make order-status crash</button>
            <button type="button" className="chip" onClick={() => { setScores(CASES.map((c) => c.candidate)); setThreshold(0.1); setCrash(false); }}>Reset</button>
          </div>
        </div>
      </div>

      <div aria-live="polite">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-line bg-line">
          <div className="bg-surface p-5">
            <p className="mono text-[0.68rem] text-muted">Mean score</p>
            <p className="mono mt-2 text-[1.6rem] font-[560]">{candMean.toFixed(3)}</p>
            <p className="text-sm text-muted">baseline {baseMean.toFixed(3)}</p>
          </div>
          <div className="bg-surface p-5">
            <p className="mono text-[0.68rem] text-muted">Errors</p>
            <p className={cn("mono mt-2 text-[1.6rem] font-[560]", crash && "text-red")}>{crash ? 1 : 0} of {CASES.length}</p>
            <p className="text-sm text-muted">gate at 10%</p>
          </div>
          <Gate title="A mean-only gate" pass={meanOnlyPass} note="what most teams check" />
          <Gate title="evalX, per case" pass={perCasePass} note="errors first, then every case" />
        </div>
        <p className="mt-6 text-[1.02rem] text-ink-2">{verdict}</p>
      </div>
    </div>
  );
}

function Gate({ title, pass, note }: { title: string; pass: boolean; note: string }) {
  return (
    <div className="bg-surface p-5">
      <p className="text-[0.95rem] font-[650]">{title}</p>
      <p className={cn("mono mt-2 text-[1.35rem] font-[600]", pass ? "text-teal" : "text-red")}>{pass ? "Pass" : "Fail"}</p>
      <p className="text-sm text-muted">{note}</p>
    </div>
  );
}
