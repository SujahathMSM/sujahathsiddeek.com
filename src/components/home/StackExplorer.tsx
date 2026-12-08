"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projects } from "@/content/projects";
import { experience, skillGroups } from "@/content/profile";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

// Keywords that aren't in a project's or role's own stack list, mapped to where they were used.
type Extra = { projects?: string[]; roles?: string[]; note?: string };
const extra: Record<string, Extra> = {
  JavaScript: { roles: ["CodeScale"], note: "Node.js and Express APIs, React and React Native front ends." },
  Java: { note: "Diploma in Comprehensive Java Development, 2024." },
  Dart: { note: "Pipe Offset Pro, an offline Flutter app for pipefitters." },
  "C/C++": { projects: ["gridtwin"], note: "STM32 firmware on the GridTwin bench, with 25 firmware checks compiled by gcc in CI." },
  SQL: { note: "Every PostgreSQL project here, from full-text search to pgvector." },
  Bash: { roles: ["Blue Brand"] },
  RAG: { projects: ["aerointel"], note: "Answers only from the source, cites the page, and refuses in code when the source doesn't cover the question." },
  "Vector embeddings": { projects: ["aerointel"], note: "Manual passages embedded and stored in pgvector." },
  "Semantic search": { projects: ["aerointel"] },
  "Hybrid search": { projects: ["aerointel"], note: "Postgres full-text search and pgvector merged with Reciprocal Rank Fusion." },
  Reranking: { projects: ["aerointel"], note: "Cross-encoder re-ranking after hybrid retrieval." },
  "AI agents": { projects: ["gridtwin", "vuln-triage", "freightops", "shipcheck", "team-ops-mcp"], note: "Also NexusHunt AI, EDGEOPS AI and the Voice Ordering Agent." },
  "Tool calling": { projects: ["team-ops-mcp"], note: "The Voice Ordering Agent builds orders with tool calls; EDGEOPS AI makes every action a typed tool." },
  "Prompt engineering": { projects: ["bill-extractor", "freightops", "evalx", "gridtwin"] },
  "Structured outputs": { projects: ["bill-extractor", "vuln-triage", "hrflow-cdc", "evalx"], note: "Model output validated against a schema before anything uses it." },
  Guardrails: { projects: ["aerointel", "shipcheck", "freightops", "hrflow-cdc", "gridtwin"], note: "The model proposes, plain code decides. EDGEOPS AI adds a deterministic policy engine." },
  "LLM-as-judge": { projects: ["evalx", "gridtwin"] },
  "Voice agents": { note: "Voice Ordering Agent: menu questions, orders by tool call, kitchen screen." },
  "LLM APIs": { projects: ["bill-extractor", "freightops", "hrflow-cdc"], note: "Claude, OpenAI-compatible APIs or a local model, switched by one setting." },
  Alembic: { projects: ["aerointel"] },
  "REST APIs": { projects: ["battery-platform", "aerointel", "bill-extractor", "hrflow-cdc"], roles: ["Blue Brand", "CodeScale"] },
  WebSocket: { projects: ["battery-platform"], roles: ["Blue Brand"] },
  "SSE streaming": { projects: ["aerointel"] },
  Express: { roles: ["CodeScale"] },
  EMQX: { projects: ["battery-platform"], roles: ["Blue Brand"] },
  "JWT auth": { projects: ["aerointel"] },
  "Rate limiting": { projects: ["aerointel"], note: "Redis token bucket in an atomic Lua script." },
  "Full-text search": { projects: ["aerointel", "team-ops-mcp"] },
  "CI/CD": { projects: ["gridtwin", "evalx", "team-ops-mcp", "shipcheck", "vuln-triage", "hrflow-cdc"], roles: ["Blue Brand", "CodeScale"] },
  Harbor: { roles: ["Blue Brand"] },
  Cloudflare: { note: "This site runs on Cloudflare Workers with a custom domain." },
  Linux: { roles: ["Blue Brand"] },
  Git: { roles: ["CodeScale"], note: "Every project here lives on GitHub." },
  RS485: { roles: ["Blue Brand"], note: "Modbus RTU over RS485 to battery and inverter hardware." },
  "Hardware-in-the-loop": { projects: ["gridtwin"] },
  "Tailwind CSS": { projects: ["battery-platform"], roles: ["Blue Brand"], note: "And this site." },
  React: { note: "WheresNow web app at CodeScale, and the NexusHunt front end." },
  "Next.js": { note: "WheresNow at CodeScale, NexusHunt AI, and this site." },
  Flutter: { note: "Pipe Offset Pro, an offline Android calculator heading to Google Play." },
  "End-to-end tests": { projects: ["evalx", "shipcheck"] },
  "Eval gates in CI": { projects: ["evalx", "vuln-triage", "freightops"], note: "evalX fails CI when any important case breaks, even if the average score rises." },
  "Linting (ruff)": { projects: ["evalx", "hrflow-cdc"] },
};

type Use = { kind: "Project" | "Role" | "Also"; title: string; detail: string; href?: string };

export function StackExplorer() {
  const [selected, setSelected] = useState("RAG");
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
    const x = extra[selected] ?? {};
    const list: Use[] = [];
    projects.forEach((p) => {
      if (p.stack.includes(selected) || x.projects?.includes(p.slug)) list.push({ kind: "Project", title: p.title, detail: p.short, href: `/work/${p.slug}/` });
    });
    experience.forEach((r) => {
      if (r.stack.includes(selected) || x.roles?.includes(r.short)) list.push({ kind: "Role", title: r.org.split(",")[0], detail: r.title });
    });
    if (x.note) list.push({ kind: "Also", title: x.note, detail: "" });
    return list;
  }, [selected]);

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
                  {g.items.map((s) => (
                    <button key={s} type="button" className="chip" aria-pressed={selected === s} onClick={() => pick(s)}>
                      {s}
                    </button>
                  ))}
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
