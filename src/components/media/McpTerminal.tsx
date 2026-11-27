"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

type Line = { kind: "cmd" | "out" | "prompt" | "tool" | "deny" | "ok" | "table"; text: string };

// Replayed from the Team Ops MCP README demo.
const LINES: Line[] = [
  { kind: "cmd", text: "claude mcp list" },
  { kind: "ok", text: "team-ops: http://127.0.0.1:8000/mcp (HTTP) - Connected" },
  { kind: "prompt", text: "Search our team incidents for postgres deadlock and give me the runbook steps." },
  { kind: "tool", text: "team-ops › incidents_search(\"postgres deadlock\")" },
  { kind: "out", text: "INC-1008  SEV1  inventory-service deadlock during a flash sale (40P01)" },
  { kind: "prompt", text: "Use team-ops to create a GitHub issue titled \"Test from AI client\"." },
  { kind: "tool", text: "team-ops › create_issue(repo=\"SujahathMSM/teams-ops-mcp\")" },
  { kind: "deny", text: "Permission denied: tool 'create_issue' requires role 'editor' or 'admin' (user 'alice' has role 'viewer')." },
  { kind: "cmd", text: "psql -c \"select id, tool_name, status, latency_ms from tool_calls\"" },
  { kind: "table", text: " 7 | create_issue     | denied |    0" },
  { kind: "table", text: " 6 | github_open_prs  | ok     | 3343" },
  { kind: "table", text: " 5 | incidents_search | ok     |  108" },
];

export function McpTerminal({ active = true }: { active?: boolean }) {
  const reduce = usePrefersReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduce) {
      setCount(LINES.length);
      return;
    }
    if (!active) return;
    setCount(0);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= LINES.length) clearInterval(id);
    }, 520);
    return () => clearInterval(id);
  }, [active, reduce]);

  return (
    <div className="mono flex h-full min-h-[340px] flex-col bg-[#06090b] p-5 text-[0.74rem] leading-relaxed text-[#cfd6d4] md:p-7 md:text-[0.8rem]" aria-label="Terminal replay of the Team Ops MCP demo">
      <div className="mb-4 flex items-center gap-2 text-[#7f8b89]">
        <span className="h-2 w-2 rounded-full bg-[#5fd4c4]" aria-hidden="true" />
        team-ops-mcp, connected as alice (viewer)
      </div>
      <div className="space-y-1.5">
        {LINES.slice(0, count).map((l, i) => (
          <p key={i} className={lineClass(l.kind)}>
            {l.kind === "cmd" ? <span className="text-[#7f8b89]">$ </span> : null}
            {l.kind === "prompt" ? <span className="text-[#ffb547]">› </span> : null}
            {l.text}
          </p>
        ))}
        {count < LINES.length ? <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-[#cfd6d4]" aria-hidden="true" /> : null}
      </div>
    </div>
  );
}

function lineClass(kind: Line["kind"]) {
  switch (kind) {
    case "prompt":
      return "pt-2 text-[#f2f4f3]";
    case "tool":
      return "text-[#5fd4c4]";
    case "deny":
      return "text-[#ff8a7f]";
    case "ok":
      return "text-[#9fe0c9]";
    case "table":
      return "whitespace-pre text-[#aeb8b6]";
    default:
      return "";
  }
}
