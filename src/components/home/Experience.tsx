"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { certifications, education, experience, languages, writeupName, type Role } from "@/content/profile";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/cn";

/* The career trace: each role is a pulse on a scope screen, on a time axis from
   Jan 2022 to the end of 2026. The tab list under the screen is the accessible
   control; the pulses are a shortcut for pointer users. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const AXIS_START = { y: 2022, m: 0 };
const AXIS_MONTHS = 60; // Jan 2022 .. Dec 2026
const W = 1000;
const H = 190;
const BASE = 138; // y of the baseline
const HIGH = 46; // y of a pulse top

function parse(d: string): { y: number; m: number } {
  if (d === "Now") {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() };
  }
  const [mon, yr] = d.split(" ");
  return { y: Number(yr), m: MONTHS.indexOf(mon) };
}
const monthIndex = (d: { y: number; m: number }) => (d.y - AXIS_START.y) * 12 + (d.m - AXIS_START.m);
const xOf = (i: number) => (Math.max(0, Math.min(AXIS_MONTHS, i)) / AXIS_MONTHS) * W;

function duration(r: Role) {
  const months = monthIndex(parse(r.end)) - monthIndex(parse(r.start)) + 1;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y ? `${y} yr` : "", m ? `${m} mo` : ""].filter(Boolean).join(" ");
}

// oldest first, on the axis and in the tab list
const chronological = [...experience].reverse();

export function Experience() {
  const [selected, setSelected] = useState(0); // index into `experience`
  const reduce = usePrefersReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const screen = useRef<HTMLDivElement | null>(null);
  const [seen, setSeen] = useState(false);

  // on narrow screens the trace scrolls sideways; start at "now"
  useEffect(() => {
    const el = screen.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth;
  }, []);

  // draw the trace the first time it scrolls into view
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const spans = useMemo(() => {
    let prevB = -Infinity;
    return chronological.map((r) => {
      // roles that share a month get a small gap so each pulse reads on its own
      const a = Math.max(xOf(monthIndex(parse(r.start))), prevB + 8);
      const b = r.end === "Now" ? xOf(monthIndex(parse("Now")) + 0.5) : xOf(monthIndex(parse(r.end)) + 1);
      prevB = b;
      return { role: r, a, b, idx: experience.indexOf(r) };
    });
  }, []);

  // keep the selected pulse in view when the trace scrolls sideways
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = screen.current;
    const span = spans.find((x) => x.idx === selected);
    if (!el || !span || el.scrollWidth <= el.clientWidth) return;
    const mid = (((span.a + span.b) / 2) / W) * el.scrollWidth;
    el.scrollTo({ left: mid - el.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }, [selected, spans, reduce]);

  // a square-wave path that rises for every role
  const path = useMemo(() => {
    let d = `M0 ${BASE}`;
    spans.forEach(({ a, b }) => {
      d += ` L${a} ${BASE} L${a} ${HIGH} L${b} ${HIGH} L${b} ${BASE}`;
    });
    return d + ` L${W} ${BASE}`;
  }, [spans]);

  const nowX = xOf(monthIndex(parse("Now")) + 0.5);
  const gradX = xOf(monthIndex({ y: 2024, m: 6 }) + 0.5);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const order = chronological.map((x) => experience.indexOf(x));
    const pos = order.indexOf(selected);
    const last = order.length - 1;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = pos === last ? 0 : pos + 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = pos === 0 ? last : pos - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next >= 0) {
      e.preventDefault();
      const target = order[next];
      setSelected(target);
      tabs.current[target]?.focus();
    }
  };

  const r = experience[selected];

  return (
    <section id="experience" className="border-t border-line py-24 md:py-32" aria-labelledby="exp-title">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <h2 id="exp-title" className="display text-[clamp(2.7rem,6.4vw,6rem)]">Experience</h2>
          <p className="max-w-[46ch] text-lg text-ink-2 md:justify-self-end">
            Two years shipping production software, and the steps before it. Pick a pulse to open a role.
          </p>
        </div>

        {/* the trace */}
        <div className="scope-panel mt-14">
          <div className="scope-head mono text-[0.7rem]">
            <span className="scope-legend">
              <span className="scope-ch"><i style={{ background: "#ffb547" }} />CH1 Career</span>
              <span className="scope-ch"><i style={{ background: "#5fd4c4" }} />CH2 Milestones</span>
            </span>
            <span className="scope-head-right">
              <span className="scope-title">1 yr/div</span>
              <span className="scope-state is-run">Live</span>
            </span>
          </div>
          <div ref={screen} className="scope-screen overflow-x-auto" tabIndex={0} role="group" aria-label="Career trace">
            <div className="relative min-w-[680px]">
            <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Career timeline from 2022 to now, one raised pulse per role">
              {/* year grid */}
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <g key={k}>
                  <line x1={(k / 5) * W} x2={(k / 5) * W} y1={14} y2={BASE + 18} stroke="rgb(214 226 230 / 0.08)" />
                  {k < 5 ? (
                    <text x={(k / 5) * W + 8} y={H - 12} fill="#8e9699" fontSize="13" className="mono">{2022 + k}</text>
                  ) : null}
                </g>
              ))}
              <line x1={0} x2={W} y1={(HIGH + BASE) / 2} y2={(HIGH + BASE) / 2} stroke="rgb(214 226 230 / 0.05)" strokeDasharray="3 6" />

              {/* fill under the selected pulse */}
              {spans.map(({ a, b, idx }) => (
                <rect
                  key={idx}
                  x={a}
                  y={HIGH}
                  width={Math.max(2, b - a)}
                  height={BASE - HIGH}
                  fill="#ffb547"
                  style={{ opacity: idx === selected ? 0.13 : 0, transition: reduce ? undefined : "opacity .35s" }}
                />
              ))}

              <path d={path} fill="none" stroke="#ffb547" strokeWidth="2.2" strokeLinejoin="round" className={reduce ? undefined : seen ? "trace-draw" : "trace-wait"} />

              {/* pulse labels */}
              {spans.map(({ role, a, b, idx }) => (
                <text
                  key={idx}
                  x={(a + b) / 2}
                  y={HIGH - 12}
                  textAnchor="middle"
                  fontSize="13"
                  fill={idx === selected ? "#ffb547" : "#aeb8b6"}
                  className="mono"
                  style={{ fontWeight: idx === selected ? 600 : 400 }}
                >
                  {role.traceLabel ?? role.short}
                </text>
              ))}

              {/* milestones */}
              <g>
                <line x1={gradX} x2={gradX} y1={BASE - 24} y2={BASE + 10} stroke="#5fd4c4" strokeWidth="1.5" />
                <circle cx={gradX} cy={BASE - 24} r="4" fill="#5fd4c4" />
                <text x={gradX - 8} y={BASE - 32} fontSize="12" fill="#5fd4c4" textAnchor="end" className="mono">B.Sc.</text>
              </g>
              <g>
                <line x1={nowX} x2={nowX} y1={20} y2={BASE + 10} stroke="#5fd4c4" strokeWidth="1" strokeDasharray="2 4" />
                <circle cx={nowX} cy={HIGH} r="5" fill="#5fd4c4" className={reduce ? undefined : "trace-now"} />
                <text x={nowX - 8} y={28} fontSize="12" fill="#5fd4c4" textAnchor="end" className="mono">now</text>
              </g>
            </svg>

            {/* pointer shortcuts over each pulse */}
            {spans.map(({ role, a, b, idx }) => (
              <button
                key={idx}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => setSelected(idx)}
                className="absolute top-[6%] h-[70%] cursor-pointer rounded-md transition-colors hover:bg-[rgb(255_181_71/0.06)]"
                style={{ left: `${(a / W) * 100}%`, width: `${Math.max(2.5, ((b - a) / W) * 100)}%` }}
                title={`${role.title}, ${role.short}`}
              />
            ))}
            </div>
          </div>

          <div role="tablist" aria-label="Roles" className="scope-controls flex flex-wrap justify-start gap-1.5">
            {chronological.map((role) => {
              const i = experience.indexOf(role);
              return (
              <button
                key={role.org}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`role-tab-${i}`}
                role="tab"
                type="button"
                aria-selected={selected === i}
                aria-controls="role-panel"
                tabIndex={selected === i ? 0 : -1}
                onClick={() => setSelected(i)}
                onKeyDown={onKey}
                className={cn(
                  "flex min-h-[44px] flex-col items-start justify-center rounded-xl border px-3.5 py-1.5 text-left transition-colors",
                  selected === i
                    ? "border-[#ffb547] bg-[rgb(255_181_71/0.12)] text-white"
                    : "border-[rgb(214_226_230/0.14)] text-[#aeb8b6] hover:border-[rgb(214_226_230/0.4)] hover:text-white",
                )}
              >
                <span className="text-[0.88rem] font-[620] leading-tight">{role.short}</span>
                <span className="mono text-[0.64rem] leading-tight opacity-80">{role.start.split(" ")[1]}–{role.end === "Now" ? "now" : role.end.split(" ")[1]}</span>
              </button>
              );
            })}
          </div>
        </div>

        {/* the selected role */}
        <div id="role-panel" role="tabpanel" aria-labelledby={`role-tab-${selected}`} className="mt-10 min-h-[22rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="grid gap-8 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10"
            >
              <dl className="mono grid grid-cols-2 gap-x-6 gap-y-4 text-[0.75rem] md:grid-cols-1 md:content-start">
                <div>
                  <dt className="text-muted">When</dt>
                  <dd className="mt-0.5 text-ink">{r.start} to {r.end === "Now" ? "now" : r.end}</dd>
                </div>
                <div>
                  <dt className="text-muted">How long</dt>
                  <dd className="mt-0.5 text-ink" suppressHydrationWarning>{duration(r)}</dd>
                </div>
                <div>
                  <dt className="text-muted">Type</dt>
                  <dd className="mt-0.5 text-ink">{r.kind}</dd>
                </div>
                <div>
                  <dt className="text-muted">Where</dt>
                  <dd className="mt-0.5 text-ink">{r.where}</dd>
                </div>
              </dl>

              <div className="min-w-0">
                <h3 className="text-[clamp(1.45rem,2.4vw,2rem)] font-[720] leading-tight tracking-[-0.015em] [font-stretch:110%]">{r.title}</h3>
                <p className="mt-1 text-ink-2">{r.org}</p>
                <p className="mt-5 max-w-[66ch] text-[1.08rem] text-ink-2">{r.summary}</p>

                {r.impact?.length ? (
                  <dl className="mt-8 grid gap-4 border-y border-line py-6 sm:grid-cols-3">
                    {r.impact.map((m) => (
                      <div key={m.label} className="flex flex-col">
                        <dt className="order-2 mt-1.5 text-[0.82rem] leading-snug text-muted">{m.label}</dt>
                        <dd className="mono text-[clamp(1.2rem,2vw,1.65rem)] font-[560] text-amber-ink">{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                <ul className="mt-7 max-w-[70ch] space-y-3">
                  {r.highlights.map((h) => (
                    <li key={h} className="flex gap-4 text-ink-2">
                      <span className="mt-[0.68em] h-1.5 w-1.5 flex-none rounded-full bg-amber" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                {r.stack.length ? (
                  <ul className="mt-7 flex flex-wrap gap-1.5" aria-label="Stack">
                    {r.stack.map((s) => (
                      <li key={s} className="tag">{s}</li>
                    ))}
                  </ul>
                ) : null}
                {r.writeup ? (
                  <Link href={`/work/${r.writeup}/`} className="btn mt-8">
                    {writeupName.cta}
                    <span className="sr-only">: what I built at {r.short}</span>
                  </Link>
                ) : null}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* education, certificates, languages */}
        <div className="mt-20 grid gap-14 border-t border-line pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20">
          <div>
            <h3 className="text-[1.5rem] font-[700] [font-stretch:110%]">Education</h3>
            <ul className="mt-6 space-y-7">
              {education.map((e) => (
                <li key={e.title} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4">
                  <span className="mono pt-1 text-[0.72rem] text-muted">{e.year}</span>
                  <span>
                    <span className="block font-[680] leading-snug [font-stretch:106%]">{e.title}</span>
                    <span className="block text-ink-2">{e.org}</span>
                    {e.note ? <span className="mt-1 block text-[0.95rem] text-muted">{e.note}</span> : null}
                  </span>
                </li>
              ))}
            </ul>

            <h3 className="mt-14 text-[1.5rem] font-[700] [font-stretch:110%]">Languages</h3>
            <ul className="mt-5 flex flex-wrap gap-2">
              {languages.map((l) => (
                <li key={l.name} className="rounded-full border border-line-2 px-4 py-2 text-[0.95rem]">
                  <span className="font-[620]">{l.name}</span> <span className="text-muted">{l.level}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[1.5rem] font-[700] [font-stretch:110%]">Certificates</h3>
            <ul className="mt-6 border-b border-line">
              {certifications.map((c) => (
                <li key={c.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-t border-line py-4">
                  <span>
                    <span className="block font-[620] leading-snug">{c.name}</span>
                    <span className="block text-[0.92rem] text-muted">{c.issuer}, {c.year}</span>
                  </span>
                  <a className="link text-[0.9rem] font-[600]" href={c.href}>
                    Verify<span className="sr-only">: {c.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
