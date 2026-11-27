"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

type User = { id: string; name: string; role: "viewer" | "editor" | "admin" | null; note: string };
const USERS: User[] = [
  { id: "alice", name: "alice", role: "viewer", note: "viewer" },
  { id: "bob", name: "bob", role: "editor", note: "editor" },
  { id: "admin", name: "admin", role: "admin", note: "admin" },
  { id: "old", name: "carol", role: null, note: "deactivated token" },
];

type Tool = { id: string; label: string; args: string; needs: Array<"viewer" | "editor" | "admin">; kind: "tool" | "http" };
const TOOLS: Tool[] = [
  { id: "incidents_search", label: "incidents_search", args: '{"query": "postgres deadlock"}', needs: ["viewer", "editor", "admin"], kind: "tool" },
  { id: "incidents_search_secret", label: "incidents_search, with a token pasted in", args: '{"query": "deadlock, token tomcp_9f2c41ab"}', needs: ["viewer", "editor", "admin"], kind: "tool" },
  { id: "github_open_prs", label: "github_open_prs", args: '{"repo": "encode/httpx", "limit": 3}', needs: ["viewer", "editor", "admin"], kind: "tool" },
  { id: "create_issue", label: "create_issue", args: '{"repo": "SujahathMSM/teams-ops-mcp", "title": "Test from AI client"}', needs: ["editor", "admin"], kind: "tool" },
  { id: "usage", label: "GET /usage", args: "?days=1", needs: ["admin"], kind: "http" },
];

type Row = { id: number; user: string; tool: string; status: "ok" | "denied"; latency: number | null; tokens: number | null; args: string };

const redact = (s: string) => s.replace(/tomcp_[A-Za-z0-9_-]+/g, "[REDACTED]").replace(/gh[pousr]_[A-Za-z0-9]+/g, "[REDACTED]");

export function McpRoles() {
  const [userId, setUserId] = useState("alice");
  const [toolId, setToolId] = useState("create_issue");
  const [rows, setRows] = useState<Row[]>([]);
  const [response, setResponse] = useState<{ code: string; text: string; tone: "ok" | "deny" | "info" } | null>(null);
  const reduce = usePrefersReducedMotion();
  const user = USERS.find((u) => u.id === userId)!;
  const tool = TOOLS.find((t) => t.id === toolId)!;

  const call = () => {
    if (!user.role) {
      setResponse({ code: "401", tone: "deny", text: "Missing, invalid or deactivated token. Rejected by the auth middleware before any MCP code runs, so nothing reaches the tools." });
      return;
    }
    if (tool.kind === "http") {
      if (user.role !== "admin") {
        setResponse({ code: "403", tone: "deny", text: "/usage is admin-only." });
        return;
      }
      const ok = rows.filter((r) => r.status === "ok");
      const lat = ok.filter((r) => r.latency != null);
      const summary = {
        window_days: 1,
        total_calls: rows.length,
        ok_calls: ok.length,
        denied_count: rows.filter((r) => r.status === "denied").length,
        avg_latency_ms: lat.length ? Math.round((lat.reduce((a, r) => a + (r.latency ?? 0), 0) / lat.length) * 100) / 100 : 0,
        total_est_tokens: rows.reduce((a, r) => a + (r.tokens ?? 0), 0),
      };
      setResponse({ code: "200", tone: "info", text: JSON.stringify(summary, null, 2) });
      return;
    }
    const allowed = tool.needs.includes(user.role);
    const nextId = (rows[0]?.id ?? 4) + 1;
    let row: Row;
    if (!allowed) {
      row = { id: nextId, user: user.name, tool: tool.id.replace("_secret", ""), status: "denied", latency: 0, tokens: 0, args: redact(tool.args) };
      setResponse({ code: "denied", tone: "deny", text: `Permission denied: tool '${row.tool}' requires role 'editor' or 'admin' (user '${user.name}' has role '${user.role}').` });
    } else if (tool.id.startsWith("incidents_search")) {
      row = { id: nextId, user: user.name, tool: "incidents_search", status: "ok", latency: 108, tokens: 210, args: redact(tool.args) };
      setResponse({ code: "ok", tone: "ok", text: "INC-1008, SEV1: deadlock on the inventory-service reservation table during a flash sale (SQLSTATE 40P01). Runbook: inspect the ShareLock wait chain, sort sku_ids before SELECT … FOR UPDATE, retry 40P01 up to 3 times." });
    } else if (tool.id === "github_open_prs") {
      row = { id: nextId, user: user.name, tool: "github_open_prs", status: "ok", latency: 3343, tokens: 2534, args: tool.args };
      setResponse({ code: "ok", tone: "ok", text: "The 3 newest open PRs in encode/httpx, with author, age in days and requested reviewers." });
    } else {
      row = { id: nextId, user: user.name, tool: "create_issue", status: "ok", latency: null, tokens: null, args: tool.args };
      setResponse({ code: "ok", tone: "ok", text: "Issue created as the server's GitHub identity. (Every write uses one shared token, a limitation the README lists.)" });
    }
    setRows((r) => [row, ...r].slice(0, 6));
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div>
        <fieldset>
          <legend className="text-sm text-muted">Connect as</legend>
          <div className="segmented mt-2" role="radiogroup" aria-label="User">
            {USERS.map((u) => (
              <button key={u.id} type="button" role="radio" aria-checked={u.id === userId} className="segmented-item" onClick={() => setUserId(u.id)}>
                {u.name} <span className="text-[0.85em] opacity-90">({u.note})</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-6">
          <legend className="text-sm text-muted">Call</legend>
          <div className="mt-2 grid gap-2">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === toolId}
                onClick={() => setToolId(t.id)}
                className={cn("flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition-colors", t.id === toolId ? "border-amber bg-surface-2" : "border-line hover:border-line-2")}
              >
                <span className="mono text-[0.82rem]">{t.label}</span>
                <span className="mono text-[0.65rem] text-muted">{t.needs.length === 3 ? "any role" : t.needs.join(" or ")}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <button type="button" className="btn btn-amber mt-6" onClick={call}>Send the request</button>
      </div>

      <div className="min-w-0 space-y-4">
        <div className="rounded-[22px] border border-[rgb(214_226_230/0.12)] bg-[#06090b] p-5 text-[#cfd6d4]" aria-live="polite">
          <p className="mono text-[0.68rem] text-[#7f8b89]">Response</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={response?.text ?? "empty"} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              {response ? (
                <div className="mt-2">
                  <span className={cn("mono rounded px-1.5 py-0.5 text-[0.68rem] font-[600]", response.tone === "deny" ? "bg-[#ff6b5e]/15 text-[#ff8a7f]" : response.tone === "ok" ? "bg-[#5fd4c4]/15 text-[#5fd4c4]" : "bg-white/10 text-white")}>{response.code}</span>
                  <pre className="mono mt-3 whitespace-pre-wrap break-words text-[0.8rem] leading-relaxed">{response.text}</pre>
                </div>
              ) : (
                <p className="mt-2 text-[0.9rem] text-[#8f9a98]">Pick a user and a tool, then send the request.</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="overflow-x-auto rounded-[22px] border border-line bg-surface">
          <table className="mono w-full min-w-[520px] text-left text-[0.72rem]">
            <caption className="px-4 pt-4 text-left font-sans text-sm text-muted">tool_calls, newest first</caption>
            <thead className="text-muted">
              <tr>
                <th className="px-4 py-2 font-[500]">id</th>
                <th className="px-2 py-2 font-[500]">user</th>
                <th className="px-2 py-2 font-[500]">tool</th>
                <th className="px-2 py-2 font-[500]">status</th>
                <th className="px-2 py-2 font-[500]">ms</th>
                <th className="px-4 py-2 font-[500]">arguments, as stored</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 pb-4 pt-1 font-sans text-[0.85rem] text-muted">No calls yet. Denied calls are logged too.</td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="px-4 py-2.5">{r.id}</td>
                    <td className="px-2 py-2.5">{r.user}</td>
                    <td className="px-2 py-2.5">{r.tool}</td>
                    <td className={cn("px-2 py-2.5", r.status === "denied" ? "text-red" : "text-teal")}>{r.status}</td>
                    <td className="px-2 py-2.5">{r.latency ?? "–"}</td>
                    <td className="max-w-[16rem] truncate px-4 py-2.5 text-ink-2" title={r.args}>{r.args}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted">Latencies are the ones recorded in the README demo; a dash means it wasn&apos;t recorded.</p>
      </div>
    </div>
  );
}
