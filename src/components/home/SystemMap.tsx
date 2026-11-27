"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { systemLayers, writeupName } from "@/content/profile";
import { getProject } from "@/content/projects";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/cn";

/* A device-to-AI system, one stop per layer. Pick a layer to see what I built there.
   The flow layers sit in a row; "Shipping" runs underneath all of them. */

const icons: Record<string, ReactNode> = {
  devices: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </>
  ),
  edge: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8" cy="12" r="2" />
      <path d="M13 9h5M13 12h5M13 15h3" />
    </>
  ),
  network: (
    <>
      <path d="M5 12a7 7 0 0 1 14 0" />
      <path d="M8.5 12a3.5 3.5 0 0 1 7 0" />
      <circle cx="12" cy="15.5" r="1.5" />
    </>
  ),
  api: <path d="M8 5 4 12l4 7M16 5l4 7-4 7M13.5 4l-3 16" />,
  data: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.8" />
      <path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6" />
      <path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" />
    </>
  ),
  ai: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" />,
  ship: (
    <>
      <path d="M3 13h18l-2.5 5.5h-13z" />
      <path d="M6 13V9h4v4M10 13V7h4v6M14 13v-3h4v3" />
    </>
  ),
};

function Icon({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[id]}
    </svg>
  );
}

const flow = systemLayers.filter((l) => l.id !== "ship");
const ship = systemLayers.find((l) => l.id === "ship")!;

export function SystemMap() {
  const [selected, setSelected] = useState(5); // start on the AI layer, with the whole path lit
  const reduce = usePrefersReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const layer = systemLayers[selected];
  const flowIndex = flow.findIndex((l) => l.id === layer.id); // -1 for shipping

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = systemLayers.length - 1;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = selected === last ? 0 : selected + 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = selected === 0 ? last : selected - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next >= 0) {
      e.preventDefault();
      setSelected(next);
      tabs.current[next]?.focus();
    }
  };

  const tab = (i: number) => ({
    ref: (el: HTMLButtonElement | null) => {
      tabs.current[i] = el;
    },
    id: `layer-tab-${i}`,
    role: "tab" as const,
    type: "button" as const,
    "aria-selected": selected === i,
    "aria-controls": "layer-panel",
    tabIndex: selected === i ? 0 : -1,
    onClick: () => setSelected(i),
    onKeyDown: onKey,
  });

  return (
    <div className="sysmap panel overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 pt-5 md:px-8 md:pt-7">
        <h2 className="text-[1.15rem] font-[700] [font-stretch:108%]">From a device to an AI answer</h2>
        <p className="text-[0.92rem] text-muted">Every layer is one I&apos;ve built. Pick one to see where.</p>
      </div>

      <div role="tablist" aria-label="System layers" className="px-5 pb-2 pt-6 md:px-8">
        {/* the flow */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:flex lg:items-stretch lg:gap-0">
          {flow.map((l, i) => {
            const lit = flowIndex >= 0 && i <= flowIndex;
            return (
              <div key={l.id} className="contents lg:flex lg:flex-1 lg:items-center">
                <button
                  {...tab(i)}
                  className={cn(
                    "sysmap-node group flex min-h-[4.5rem] w-full flex-col items-start justify-center gap-1.5 rounded-2xl border px-3.5 py-3 text-left transition-[border-color,background-color,box-shadow] lg:min-w-0",
                    selected === i ? "is-selected border-amber bg-amber/10" : lit ? "border-amber/45" : "border-line-2 hover:border-muted",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon id={l.id} className={cn("h-5 w-5 flex-none transition-colors", selected === i || lit ? "text-amber-ink" : "text-muted group-hover:text-ink")} />
                    <span className="font-[680] leading-none [font-stretch:106%]">{l.name}</span>
                  </span>
                  <span className="mono text-[0.68rem] leading-tight text-muted">{l.short}</span>
                </button>
                {i < flow.length - 1 ? (
                  <span aria-hidden="true" className={cn("sysmap-link relative hidden h-[2px] w-5 flex-none lg:block xl:w-7", i < flowIndex ? "bg-amber" : "bg-line-2")}>
                    {!reduce ? <span className="sysmap-packet" style={{ animationDelay: `${i * 0.35}s` }} /> : null}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* the rail every layer ships on */}
        <button
          {...tab(systemLayers.length - 1)}
          className={cn(
            "group mt-2.5 flex w-full items-center gap-3 rounded-2xl border border-dashed px-4 py-3 text-left transition-colors",
            layer.id === "ship" ? "border-solid border-amber bg-amber/10" : "border-line-2 hover:border-muted",
          )}
        >
          <Icon id="ship" className={cn("h-5 w-5 flex-none", layer.id === "ship" ? "text-amber-ink" : "text-muted group-hover:text-ink")} />
          <span className="font-[680] [font-stretch:106%]">{ship.name}</span>
          <span className="mono text-[0.68rem] text-muted">{ship.short}, under every layer</span>
        </button>
      </div>

      {/* the selected layer */}
      <div id="layer-panel" role="tabpanel" aria-labelledby={`layer-tab-${selected}`} className="mt-4 border-t border-line px-5 py-6 md:px-8 md:py-7">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={layer.id}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="grid gap-7 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:gap-12"
          >
            <div className="min-w-0">
              <h3 className="flex items-center gap-2.5 text-[1.35rem] font-[720] [font-stretch:110%]">
                <Icon id={layer.id} className="h-6 w-6 text-amber-ink" />
                {layer.name}
              </h3>
              <p className="mt-3 max-w-[62ch] text-ink-2">{layer.summary}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tools at this layer">
                {layer.stack.map((s) => (
                  <li key={s} className="tag">{s}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-5">
              <p>
                <span className="mono block text-[clamp(1.6rem,2.6vw,2.2rem)] font-[600] leading-none text-amber-ink">{layer.proof.value}</span>
                <span className="mt-2 block text-[0.92rem] leading-snug text-muted">{layer.proof.label}</span>
              </p>
              <div>
                <p className="mono text-[0.7rem] text-muted">Where I built it</p>
                <ul className="mt-2 space-y-1.5">
                  {layer.projects.map((slug) => {
                    const p = getProject(slug);
                    return p ? (
                      <li key={slug}>
                        <Link href={`/work/${slug}/`} className="link font-[600]">
                          {p.title}
                          <span className="sr-only">: {writeupName.cta}</span>
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
