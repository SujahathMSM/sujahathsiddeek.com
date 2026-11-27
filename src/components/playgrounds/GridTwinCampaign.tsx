"use client";

import { useState } from "react";
import { Scope } from "@/components/scope/Scope";
import { campaignControllers, rounds } from "@/lib/scope-sim";
import { cn } from "@/lib/cn";

export function GridTwinCampaign() {
  const [n, setN] = useState(2);
  const round = rounds.find((r) => r.n === n) ?? rounds[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8">
      <div role="tablist" aria-label="Campaign rounds" aria-orientation="vertical" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
        {rounds.map((r) => (
          <button
            key={r.n}
            type="button"
            role="tab"
            id={`round-tab-${r.n}`}
            aria-selected={r.n === n}
            aria-controls="round-panel"
            onClick={() => setN(r.n)}
            className={cn(
              "flex min-w-[13rem] flex-col items-start rounded-2xl border px-4 py-3 text-left transition-colors lg:min-w-0",
              r.n === n ? "border-amber bg-surface-2" : "border-line hover:border-line-2",
            )}
          >
            <span className="mono text-[0.68rem] text-muted">Round {r.n}</span>
            <span className="mt-0.5 font-[620] leading-snug">{r.title}</span>
          </button>
        ))}
      </div>

      <div id="round-panel" role="tabpanel" aria-labelledby={`round-tab-${round.n}`} className="min-w-0">
        <Scope
          key={round.scenario.id}
          controllers={campaignControllers}
          scenario={round.scenario}
          initialController={round.scenario.outcomes.before ? "before" : "after"}
          injectLabel={round.scenario.kind === "noise" ? "Add line noise" : "Inject fault"}
          title={round.scenario.label}
          height={280}
        />
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="font-[680]">What the attacker found</h3>
            <p className="mt-2 text-ink-2">{round.finding}</p>
          </div>
          <div>
            <h3 className="font-[680]">The fix</h3>
            <p className="mt-2 text-ink-2">{round.fix}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
