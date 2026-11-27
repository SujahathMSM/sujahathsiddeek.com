"use client";

import { useId, useState } from "react";
import { DistanceGateVisual } from "@/components/media/DistanceGateVisual";

const NEAR_LO = 0.33;
const NEAR_HI = 0.47;
const WELD_CLOSEST = 0.422;
const WELD_ANSWER = 0.495;
const READ_LIMIT = 0.52;

export function RefusalGate() {
  const [gate, setGate] = useState(0.48);
  const [model, setModel] = useState<"haiku" | "qwen">("haiku");
  const id = useId();

  const readTo = Math.max(gate, READ_LIMIT);
  const weldPasses = WELD_CLOSEST <= gate;
  const weldAnswered = weldPasses && WELD_ANSWER <= readTo;
  const nearFrac = Math.min(1, Math.max(0, (gate - NEAR_LO) / (NEAR_HI - NEAR_LO)));
  const nearPct = Math.round(nearFrac * 100);
  const caught = model === "haiku" ? "17 of 17" : "16 of 17";

  let takeaway: string;
  if (gate < WELD_CLOSEST && gate <= NEAR_LO) {
    takeaway = "Low enough to block every near-topic question, but it also refuses the weld question, which the manual does answer. A gate this strict throws away right answers.";
  } else if (gate < WELD_CLOSEST) {
    takeaway = "This gate already refuses the weld question, a right answer, and some near-topic questions still get through. Distance alone can't separate them.";
  } else if (gate < NEAR_HI) {
    takeaway = "The weld question passes, but so do most near-topic questions. They sit closer to the manual than many right answers.";
  } else {
    takeaway = "At AeroIntel's 0.48 every near-topic question passes the gate. They're caught by the answer check, which reads the passages and asks whether they answer the question.";
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-[22px] border border-[rgb(214_226_230/0.12)] bg-[#06090b] p-4 md:p-6">
          <DistanceGateVisual gate={gate} compact />
          <div className="mt-4 px-1">
            <label htmlFor={`${id}-gate`} className="mono flex items-center justify-between text-[0.72rem] text-[#aeb8b6]">
              <span>Distance gate</span>
              <span className="text-[#ffb547]">{gate.toFixed(3)}</span>
            </label>
            <input
              id={`${id}-gate`}
              type="range"
              min={0.3}
              max={0.56}
              step={0.002}
              value={gate}
              onChange={(e) => setGate(Number(e.target.value))}
              className="range mt-2 w-full"
              aria-valuetext={`${gate.toFixed(3)}`}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGate(0.48)}>AeroIntel&apos;s 0.48</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGate(0.32)}>Strict enough to block near-topic</button>
            </div>
          </div>
        </div>
      </div>

      <div aria-live="polite">
        <ul className="divide-y divide-line border-y border-line">
          <Row
            label="Weld question"
            detail="closest chunk 0.422, answer chunk 0.495"
            status={weldAnswered ? "ok" : "bad"}
            result={weldAnswered ? "Answered from the right page" : "Refused: a right answer lost"}
          />
          <Row
            label="Near-topic questions"
            detail="the manual covers the subject, not the figure asked"
            status={nearPct === 0 ? "ok" : "warn"}
            result={nearPct === 0 ? "All refused at the gate" : `${nearPct}% pass the gate, then the answer check catches ${caught}`}
          />
          <Row
            label="Closest chunk at 0.495"
            detail="the README's example of a refusal"
            status={0.495 > gate ? "ok" : "warn"}
            result={0.495 > gate ? "Refused, the model is never called" : "Passes the gate"}
          />
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted">Answer check model</span>
          <div className="segmented" role="radiogroup" aria-label="Answer check model">
            <button type="button" role="radio" aria-checked={model === "haiku"} className="segmented-item" onClick={() => setModel("haiku")}>Claude Haiku 5.5</button>
            <button type="button" role="radio" aria-checked={model === "qwen"} className="segmented-item" onClick={() => setModel("qwen")}>Local Qwen3 4B</button>
          </div>
        </div>
        <p className="mt-6 text-[1.02rem] text-ink-2">{takeaway}</p>
      </div>
    </div>
  );
}

function Row({ label, detail, status, result }: { label: string; detail: string; status: "ok" | "warn" | "bad"; result: string }) {
  const color = status === "ok" ? "bg-teal" : status === "warn" ? "bg-amber" : "bg-red";
  return (
    <li className="grid gap-1 py-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-[650]">{label}</span>
        <span className="mono text-[0.68rem] text-muted">{detail}</span>
      </div>
      <p className="flex items-center gap-2 text-ink-2">
        <span className={`h-2 w-2 flex-none rounded-full ${color}`} aria-hidden="true" />
        {result}
      </p>
    </li>
  );
}
