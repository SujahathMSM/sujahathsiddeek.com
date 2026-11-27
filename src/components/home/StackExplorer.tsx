"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projects } from "@/content/projects";
import { experience, skillGroups } from "@/content/profile";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

// Where a skill shows up outside the project write-ups.
const elsewhere: Record<string, string> = {
  Java: "Diploma in Comprehensive Java Development, 2024.",
  Dart: "Pipe Offset Pro, an offline Flutter app for pipefitters.",
  Flutter: "Pipe Offset Pro, an offline Android calculator heading to Google Play.",
  "C/C++": "STM32 firmware on the GridTwin bench, with 25 firmware checks compiled by gcc in CI.",
  SQL: "Every PostgreSQL project here, from full-text search to pgvector.",
  React: "WheresNow web app at CodeScale, and the NexusHunt front end.",
  "Next.js": "WheresNow at CodeScale, NexusHunt AI, and this site.",
};

type Use = { kind: "Project" | "Role" | "Also"; title: string; detail: string; href?: string };

export function StackExplorer() {
  const [selected, setSelected] = useState("Python");
  const reduce = usePrefersReducedMotion();
  const panel = useRef<HTMLDivElement | null>(null);
  const tools = useRef<HTMLDivElement | null>(null);

  // on one-column layouts the answer sits below every tool, so bring it into view
  const pick = (s: string) => {
    setSelected(s);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      panel.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  };

  const uses = useMemo<Use[]>(() => {
    const list: Use[] = [];
    projects.forEach((p) => {
      if (p.stack.includes(selected)) list.push({ kind: "Project", title: p.title, detail: p.short, href: `/work/${p.slug}/` });
    });
    experience.forEach((r) => {
      if (r.stack.includes(selected)) list.push({ kind: "Role", title: r.org.split(",")[0], detail: r.title });
    });
    if (elsewhere[selected]) list.push({ kind: "Also", title: elsewhere[selected], detail: "" });
    return list;
  }, [selected]);

  const count = (s: string) => projects.filter((p) => p.stack.includes(s)).length + experience.filter((r) => r.stack.includes(s)).length;

  return (
    <section id="stack" className="border-t border-line py-24 md:py-32" aria-labelledby="stack-title">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <h2 id="stack-title" className="display text-[clamp(2.7rem,6.4vw,6rem)]">Stack</h2>
          <p className="max-w-[46ch] text-lg text-ink-2 md:justify-self-end">Pick a tool to see exactly where I&apos;ve used it.</p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
          <div ref={tools} className="scroll-mt-28 space-y-8">
            {skillGroups.map((g) => (
              <div key={g.name}>
                <h3 className="mb-3 text-[0.95rem] font-[650] text-ink [font-stretch:108%]">{g.name}</h3>
                <div className="flex flex-wrap gap-2">
                  {g.items.map((s) => {
                    const n = count(s);
                    return (
                      <button key={s} type="button" className="chip" aria-pressed={selected === s} onClick={() => pick(s)}>
                        {s}
                        {n ? <span className="chip-count mono" aria-hidden="true">{n}</span> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div ref={panel} className="scroll-mt-24 lg:sticky lg:top-28 lg:self-start">
            <div className="panel p-6 md:p-8" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selected}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <p className="mono text-[0.72rem] text-muted">Where I&apos;ve used</p>
                  <p className="display mt-2 text-[clamp(2rem,3.4vw,3rem)]">{selected}</p>
                  <ul className="mt-6 divide-y divide-line border-y border-line">
                    {uses.map((u, i) => (
                      <li key={i} className="grid gap-1 py-4 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-4">
                        <span className="mono pt-0.5 text-[0.7rem] text-muted">{u.kind}</span>
                        <span>
                          {u.href ? (
                            <Link href={u.href} className="font-[650] transition-colors hover:text-amber-ink">{u.title}</Link>
                          ) : (
                            <span className={u.kind === "Also" ? "text-ink-2" : "font-[650]"}>{u.title}</span>
                          )}
                          {u.detail ? <span className="block text-[0.92rem] text-muted">{u.detail}</span> : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
              <button
                type="button"
                className="link mt-6 text-[0.92rem] font-[600] lg:hidden"
                onClick={() => tools.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })}
              >
                Pick another tool
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
