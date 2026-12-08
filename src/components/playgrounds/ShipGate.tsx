"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/* Severities follow shipcheck/agents/specialists.py; the verdict is report.recommend_verdict():
   any critical or high finding means no-ship. The human gate can override either way. */

type Change = { id: string; label: string; diff: string };
const CHANGES: Change[] = [
  { id: "key-live", label: "Commit an AWS access key", diff: '+AWS_KEY = "AKIA4XQ7RZ2LM8PVWN3E"' },
  { id: "key-example", label: "Commit AWS's documentation example key", diff: '+AWS_KEY = "AKIAIOSFODNN7EXAMPLE"' },
  { id: "gh-token", label: "Commit a GitHub token", diff: '+TOKEN = "ghp_9fK2…"' },
  { id: "test-fail", label: "Edit a test so it fails", diff: "-assert add(1, 2) == 3\n+assert add(1, 2) == 4" },
  { id: "breaking", label: "Rename a public function", diff: "-def add(a, b):\n+def add_numbers(a, b):" },
  { id: "docs", label: "Fix a typo in the README", diff: "-recieve\n+receive" },
];

type Sev = "critical" | "high" | "medium" | "low" | "info";
type Finding = { agent: string; severity: Sev; title: string };

function findingsFor(on: Set<string>): Finding[] {
  const f: Finding[] = [];
  if (on.has("key-live")) f.push({ agent: "security", severity: "high", title: "Possible exposed secret: AWS access key ID" });
  if (on.has("key-example")) f.push({ agent: "security", severity: "low", title: "Documented example credential: AWS access key ID" });
  if (on.has("gh-token")) f.push({ agent: "security", severity: "high", title: "Possible exposed secret: GitHub token" });
  if (on.has("test-fail")) f.push({ agent: "tests", severity: "high", title: "1 test(s) failing" });
  else f.push({ agent: "tests", severity: "info", title: "All tests pass (3 passed)" });
  if (on.has("breaking")) f.push({ agent: "breaking", severity: "medium", title: "Potential breaking change: add() removed" });
  else f.push({ agent: "breaking", severity: "info", title: "No breaking changes detected" });
  return f;
}

function criticNotes(on: Set<string>): string[] {
  const n: string[] = [];
  if (on.has("test-fail")) n.push("test_app.py:3 now expects 4 while app.py is unchanged and returns 3. Fix the test, not the app.");
  if (on.has("key-example")) n.push("AKIAIOSFODNN7EXAMPLE is AWS's public documentation key and nothing imports it. Remove it anyway.");
  if (on.has("breaking")) n.push("Calls search_repo for callers of add() outside the diff, to check the breaking change is real.");
  if (on.has("key-live")) n.push("Reads config.py and file_diff to confirm the key was added in this commit, citing the line.");
  return n;
}

const SEV_TONE: Record<Sev, string> = { critical: "text-red", high: "text-red", medium: "text-amber-ink", low: "text-ink-2", info: "text-muted" };

export function ShipGate() {
  const [on, setOn] = useState<Set<string>>(new Set(["key-example", "test-fail"]));
  const [decision, setDecision] = useState<"ship" | "no-ship" | null>(null);
  const findings = findingsFor(on);
  const rec = findings.some((f) => f.severity === "critical" || f.severity === "high") ? "no-ship" : "ship";
  const notes = criticNotes(on);
  const toolCalls = Math.min(6, 1 + notes.length * 2);

  const toggle = (id: string) => {
    setDecision(null);
    setOn((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <fieldset className="min-w-0">
        <legend className="text-sm text-muted">What&apos;s in the latest commit</legend>
        <div className="mt-2 grid gap-2">
          {CHANGES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={on.has(c.id)}
              onClick={() => toggle(c.id)}
              className={cn("rounded-2xl border px-4 py-3 text-left transition-colors", on.has(c.id) ? "border-amber bg-surface-2" : "border-line hover:border-line-2")}
            >
              <span className="block text-[0.92rem] font-[600]">{c.label}</span>
              <span className="mono mt-1 block whitespace-pre-wrap text-[0.7rem] text-muted">{c.diff}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="min-w-0 space-y-4" aria-live="polite">
        <div className="overflow-x-auto rounded-[22px] border border-line bg-surface" tabIndex={0} role="region" aria-label="Specialist findings">
          <table className="w-full min-w-[420px] text-left text-[0.85rem]">
            <caption className="px-4 pt-4 text-left text-sm text-muted">Specialist findings, run in parallel</caption>
            <thead className="mono text-[0.68rem] text-muted">
              <tr><th className="px-4 py-2 font-[500]">Severity</th><th className="px-2 py-2 font-[500]">Agent</th><th className="px-4 py-2 font-[500]">Finding</th></tr>
            </thead>
            <tbody>
              {findings.map((f, i) => (
                <tr key={i} className="border-t border-line">
                  <td className={cn("mono px-4 py-2.5 text-[0.78rem] font-[600]", SEV_TONE[f.severity])}>{f.severity}</td>
                  <td className="mono px-2 py-2.5 text-[0.78rem]">{f.agent}</td>
                  <td className="px-4 py-2.5">{f.title}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-[22px] border border-[rgb(214_226_230/0.12)] bg-[#06090b] p-5 text-[#cfd6d4]">
          <p className="mono text-[0.68rem] text-[#8f9a98]">critic, {toolCalls} read-only tool call{toolCalls === 1 ? "" : "s"} (cap: 6 steps)</p>
          {notes.length ? (
            <ul className="mt-2 space-y-1.5 text-[0.85rem]">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
          ) : (
            <p className="mt-2 text-[0.85rem]">Nothing to challenge. Notes only; the critic can&apos;t change the verdict.</p>
          )}
          <p className="mt-3 text-[0.72rem] text-[#8f9a98]">The test and example-key notes are from a real run; the others show what the critic checks.</p>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-line bg-line">
          <div className="bg-surface p-5">
            <p className="mono text-[0.68rem] text-muted">Rule-based recommendation</p>
            <p className={cn("mono mt-2 text-[1.5rem] font-[600]", rec === "ship" ? "text-teal" : "text-red")}>{rec}</p>
            <p className="text-sm text-muted">any high or critical finding blocks</p>
          </div>
          <div className="bg-surface p-5">
            <p className="mono text-[0.68rem] text-muted">Human gate, interrupt()</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="chip" aria-pressed={decision === "ship"} onClick={() => setDecision("ship")}>Ship</button>
              <button type="button" className="chip" aria-pressed={decision === "no-ship"} onClick={() => setDecision("no-ship")}>No-ship</button>
            </div>
          </div>
        </div>
        <p className="text-[1rem] text-ink-2">
          {decision === null
            ? "The run is paused at the gate, checkpointed in Postgres. Pick a decision to resume it."
            : decision === rec
              ? `Final verdict: ${decision}. The person agreed with the rules; both are stored on the thread.`
              : `Final verdict: ${decision}, overriding the rules' ${rec}. The override and who made it are kept in the audit trail.`}
        </p>
      </div>
    </div>
  );
}
