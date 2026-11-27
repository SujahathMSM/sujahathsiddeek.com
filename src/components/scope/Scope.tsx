"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { draw, startRun, type Controller, type Palette, type Run, type Scenario } from "@/lib/scope-sim";
import { cn } from "@/lib/cn";

type Props = {
  controllers: Controller[];
  scenario: Scenario;
  initialController?: string;
  injectLabel?: string;
  className?: string;
  height?: number;
  /** Shown above the canvas, left of the timebase */
  title?: string;
  onResult?: (run: Run) => void;
  /** Inject once by itself the first time the scope is on screen, so visitors see what it does. */
  autoDemo?: boolean;
};

const PALETTE: Omit<Palette, "font"> = {
  bg: "#06090B",
  grid: "rgba(196, 214, 222, 0.065)",
  axis: "rgba(196, 214, 222, 0.16)",
  ch1: "#FFB547",
  ch2: "#5FD4C4",
  text: "#E8ECEA",
  cursor: "rgba(232, 236, 234, 0.5)",
  fail: "#FF6B5E",
  pass: "#5FD4C4",
};

export function Scope({ controllers, scenario, initialController, injectLabel = "Inject fault", className, height = 300, title, onResult, autoDemo = false }: Props) {
  const available = useMemo(() => controllers.filter((c) => scenario.outcomes[c.id]), [controllers, scenario]);
  const [controllerId, setControllerId] = useState(initialController && scenario.outcomes[initialController] ? initialController : available[0]?.id);
  const [state, setState] = useState<"run" | "armed" | "stopped">("run");
  const [result, setResult] = useState<Run | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sim = useRef({ T: 2400, run: null as Run | null, frozen: false, visible: true, reduced: false, raf: 0, last: 0, font: "monospace" });
  const outcome = controllerId ? scenario.outcomes[controllerId] : undefined;
  const period = outcome?.period ?? 200;

  // keep the selected controller valid when the scenario changes
  useEffect(() => {
    if (!controllerId || !scenario.outcomes[controllerId]) setControllerId(available[available.length - 1]?.id);
  }, [scenario, controllerId, available]);

  const paint = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = c.width / dpr;
    const h = c.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = sim.current;
    draw(ctx, w, h, s.T, scenario.windowMs, period, s.run, s.frozen, { ...PALETTE, font: s.font });
  }, [scenario.windowMs, period]);

  // size the canvas to its box
  useEffect(() => {
    const c = canvasRef.current;
    const wrap = wrapRef.current;
    if (!c || !wrap) return;
    const ro = new ResizeObserver(() => {
      const dpr = window.devicePixelRatio || 1;
      const r = wrap.getBoundingClientRect();
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
      paint();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [paint]);

  // font for canvas labels comes from the CSS variable set by next/font
  useEffect(() => {
    const f = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim();
    if (f) sim.current.font = f;
    document.fonts?.ready.then(() => paint());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    sim.current.reduced = mq.matches;
    const onChange = () => (sim.current.reduced = mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [paint]);

  // pause when off screen; optionally run one demo the first time it's seen
  const interacted = useRef(false);
  const injectRef = useRef<() => void>(() => {});
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let demoed = false;
    const io = new IntersectionObserver(
      ([e]) => {
        sim.current.visible = e.isIntersecting;
        if (autoDemo && e.isIntersecting && !demoed && !sim.current.reduced) {
          demoed = true;
          timer = setTimeout(() => {
            if (!interacted.current) injectRef.current();
          }, 1900);
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [autoDemo]);

  // animation loop
  useEffect(() => {
    const s = sim.current;
    const tick = (now: number) => {
      const dt = s.last ? Math.min(now - s.last, 50) : 16;
      s.last = now;
      if (s.visible && !s.frozen && !s.reduced) {
        s.T += dt;
        if (s.run && s.T >= s.run.freezeAt) {
          s.T = s.run.freezeAt;
          s.frozen = true;
          setState("stopped");
          setResult(s.run);
          onResult?.(s.run);
        }
        paint();
      }
      s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(s.raf);
  }, [paint, onResult]);

  // repaint immediately when inputs change while stopped or reduced
  useEffect(() => {
    paint();
  }, [paint, controllerId, scenario]);

  const reset = useCallback(() => {
    const s = sim.current;
    s.run = null;
    s.frozen = false;
    setResult(null);
    setState("run");
    paint();
  }, [paint]);

  // switching controller or scenario returns to live view
  useEffect(() => {
    reset();
  }, [controllerId, scenario, reset]);

  const inject = () => {
    if (!outcome || sim.current.run) return;
    const s = sim.current;
    s.frozen = false;
    s.run = startRun(s.T, scenario, outcome);
    setResult(null);
    setState("armed");
    if (s.reduced) {
      s.T = s.run.freezeAt;
      s.frozen = true;
      setState("stopped");
      setResult(s.run);
      onResult?.(s.run);
      paint();
    }
  };

  injectRef.current = inject;
  const userInject = () => {
    interacted.current = true;
    if (sim.current.frozen) {
      sim.current.run = null;
      sim.current.frozen = false;
    }
    inject();
  };
  const shown = result?.outcome;
  const tripText = shown
    ? shown.measured && shown.tripAfter != null
      ? `${shown.tripAfter.toFixed(1)} ms`
      : shown.readout ?? (shown.tripAfter == null ? "None" : "Yes")
    : "–";

  return (
    <div className={cn("scope-panel", className)}>
      <div className="scope-head">
        <div className="scope-legend" aria-hidden="true">
          <span className="scope-ch"><i className="bg-[#FFB547]" />CH1 Modbus</span>
          <span className="scope-ch"><i className="bg-[#5FD4C4]" />CH2 Trip line</span>
        </div>
        {title ? <span className="scope-title">{title}</span> : null}
        <div className="scope-head-right">
          <span className="scope-timebase">{scenario.windowMs / 10} ms/div</span>
          <span className={cn("scope-state", state === "stopped" ? "is-stop" : "is-run")} aria-hidden="true">
            {state === "stopped" ? "Stop" : state === "armed" ? "Trig'd" : "Run"}
          </span>
        </div>
      </div>

      <div ref={wrapRef} className="scope-screen" style={{ height }}>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      </div>

      <div className="scope-controls">
        {available.length > 1 ? (
          <div className="segmented" role="radiogroup" aria-label="Controller version">
            {available.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={c.id === controllerId}
                className="segmented-item"
                onClick={() => {
                  interacted.current = true;
                  setControllerId(c.id);
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="scope-only">{available[0]?.label}</span>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {state === "stopped" ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { interacted.current = true; reset(); }}>
              Run again
            </button>
          ) : null}
          <button type="button" className="btn btn-amber btn-sm" onClick={userInject} disabled={state === "armed"}>
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5"><path d="M9.5 1 3 9h4.5L6 15l7-8.5H8.5L9.5 1z" fill="currentColor" /></svg>
            {injectLabel}
          </button>
        </div>
      </div>

      <dl className="scope-readout">
        <div>
          <dt>Trip</dt>
          <dd>{tripText}</dd>
        </div>
        <div>
          <dt>Limit</dt>
          <dd>{scenario.deadline != null ? `${scenario.deadline} ms` : "No trip allowed"}</dd>
        </div>
        <div>
          <dt>Result</dt>
          <dd className={shown ? (shown.pass ? "text-[#5FD4C4]" : "text-[#FF6B5E]") : undefined}>{shown ? (shown.pass ? "Pass" : "Fail") : "–"}</dd>
        </div>
      </dl>
      <p className="scope-summary" aria-live="polite">
        {shown ? shown.summary : state === "armed" ? "Fault injected. Waiting for the trip line." : "Polling the battery emulator. Inject a fault to measure the trip."}
      </p>
    </div>
  );
}
