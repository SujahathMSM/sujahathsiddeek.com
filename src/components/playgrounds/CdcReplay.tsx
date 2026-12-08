"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

/* The raw consumer's delivery rules from hrflow-cdc: write first, commit the offset after;
   rows are keyed on (topic, partition, offset) with ON CONFLICT DO NOTHING; records that fail
   validation go to hrflow.raw.dlq and the offset is committed once the DLQ write is acknowledged. */

type Event = { offset: number; op: "c" | "u" | "d" | "bad"; table: string; summary: string };
type Row = { offset: number; summary: string; dupe: boolean };

const SAMPLES: Omit<Event, "offset">[] = [
  { op: "c", table: "employees", summary: "hire: Nimali, Finance" },
  { op: "u", table: "employees", summary: "transfer: Nimali → Treasury" },
  { op: "c", table: "leave_requests", summary: "leave: 2 days, family event" },
  { op: "u", table: "employees", summary: "salary band: B3 → B4" },
  { op: "c", table: "attendance", summary: "attendance: 465 minutes" },
  { op: "d", table: "leave_requests", summary: "leave request withdrawn" },
];

export function CdcReplay() {
  const [log, setLog] = useState<Event[]>([
    { offset: 0, ...SAMPLES[0] },
    { offset: 1, ...SAMPLES[1] },
  ]);
  const [committed, setCommitted] = useState(0); // next offset to read
  const [rows, setRows] = useState<Row[]>([]);
  const [dlq, setDlq] = useState<Event[]>([]);
  const [up, setUp] = useState(true);
  const [crashNext, setCrashNext] = useState(false);
  const [idempotent, setIdempotent] = useState(true);
  const [msg, setMsg] = useState("Two changes are waiting in Kafka. Consume them, or kill the consumer mid-write.");
  const [n, setN] = useState(2);

  const produce = (bad = false) => {
    const s = bad ? { op: "bad" as const, table: "employees", summary: "malformed envelope: no 'after' image" } : SAMPLES[n % SAMPLES.length];
    setLog((l) => [...l, { offset: l.length, ...s }]);
    if (!bad) setN((x) => x + 1);
    setMsg(bad ? "A malformed record arrived. Pydantic will reject it." : `MySQL binlog → Debezium → Kafka: ${s.summary}.`);
  };

  const consume = () => {
    if (!up) return;
    const e = log[committed];
    if (!e) {
      setMsg("Caught up. Nothing new to read.");
      return;
    }
    if (e.op === "bad") {
      setDlq((d) => [...d, e]);
      setCommitted(committed + 1);
      setMsg(`Offset ${e.offset} failed validation. Sent to hrflow.raw.dlq with the original bytes and the reason, then committed. The pipeline keeps flowing.`);
      return;
    }
    const exists = rows.some((r) => r.offset === e.offset && !r.dupe);
    let wrote: string;
    if (exists && idempotent) {
      wrote = `Offset ${e.offset} was already in raw.cdc_events. ON CONFLICT DO NOTHING drops it and logs "duplicate".`;
    } else {
      setRows((r) => [...r, { offset: e.offset, summary: e.summary, dupe: exists }]);
      wrote = exists ? `Offset ${e.offset} written again. Without the conflict key, the warehouse now has a duplicate row.` : `Offset ${e.offset} written to raw.cdc_events.`;
    }
    if (crashNext) {
      setUp(false);
      setCrashNext(false);
      setMsg(`${wrote} Then SIGKILL, before the offset was committed. Kafka still thinks offset ${e.offset} is unread.`);
      return;
    }
    setCommitted(committed + 1);
    setMsg(`${wrote} Offset committed.`);
  };

  const restart = () => {
    setUp(true);
    setMsg(`Consumer restarted. Kafka redelivers from offset ${committed}, the last one never committed.`);
  };

  const reset = () => {
    setLog([{ offset: 0, ...SAMPLES[0] }, { offset: 1, ...SAMPLES[1] }]);
    setCommitted(0);
    setRows([]);
    setDlq([]);
    setUp(true);
    setCrashNext(false);
    setN(2);
    setMsg("Reset. Two changes are waiting in Kafka.");
  };

  const dupes = rows.filter((r) => r.dupe).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-sm" onClick={() => produce()}>Change a row in MySQL</button>
        <button type="button" className="btn btn-sm" onClick={() => produce(true)}>Send a malformed event</button>
        <button type="button" className="btn btn-amber btn-sm" disabled={!up} onClick={consume}>Consume next</button>
        <button type="button" className="chip" aria-pressed={crashNext} disabled={!up} onClick={() => setCrashNext((c) => !c)}>Kill it after the next write</button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={up} onClick={restart}>Restart consumer</button>
        <button type="button" className="chip" aria-pressed={idempotent} onClick={() => setIdempotent((x) => !x)}>Idempotent sink</button>
        <button type="button" className="chip" onClick={reset}>Reset</button>
      </div>

      <p className="text-[1rem] text-ink-2" aria-live="polite">{msg}</p>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 rounded-[22px] border border-line bg-surface p-5">
          <p className="mono flex justify-between text-[0.68rem] text-muted">
            <span>Kafka, hrflow.hr.*</span>
            <span className={up ? "text-teal" : "text-red"}>consumer {up ? "up" : "down"}</span>
          </p>
          <ol className="mt-3 space-y-1.5">
            {log.map((e) => (
              <li key={e.offset} className={cn("mono grid grid-cols-[2.2rem_1.4rem_minmax(0,1fr)] items-baseline gap-2 rounded-lg px-2 py-1 text-[0.74rem]", e.offset === committed && "bg-[color-mix(in_srgb,var(--amber)_14%,transparent)]", e.offset < committed && "text-muted")}>
                <span>@{e.offset}</span>
                <span className={e.op === "bad" ? "text-red" : ""}>{e.op === "bad" ? "!" : e.op}</span>
                <span className="truncate font-sans text-[0.8rem]" title={e.summary}>{e.summary}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[0.78rem] text-muted">Highlighted: the next offset Kafka will deliver. Committed offsets are greyed.</p>
        </div>

        <div className="min-w-0 rounded-[22px] border border-line bg-surface p-5">
          <p className="mono flex justify-between text-[0.68rem] text-muted">
            <span>Postgres, raw.cdc_events</span>
            <span className={dupes ? "text-red" : "text-teal"}>{dupes ? `${dupes} duplicate${dupes > 1 ? "s" : ""}` : "no duplicates"}</span>
          </p>
          <ol className="mt-3 space-y-1.5">
            {rows.length === 0 ? <li className="text-[0.85rem] text-muted">Empty.</li> : null}
            {rows.map((r, i) => (
              <li key={i} className={cn("mono grid grid-cols-[2.2rem_minmax(0,1fr)] gap-2 rounded-lg px-2 py-1 text-[0.74rem]", r.dupe && "bg-[color-mix(in_srgb,var(--red)_12%,transparent)] text-red")}>
                <span>@{r.offset}</span>
                <span className="truncate font-sans text-[0.8rem]">{r.summary}{r.dupe ? " (again)" : ""}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="min-w-0 rounded-[22px] border border-line bg-surface p-5">
          <p className="mono text-[0.68rem] text-muted">hrflow.raw.dlq</p>
          <ol className="mt-3 space-y-1.5">
            {dlq.length === 0 ? <li className="text-[0.85rem] text-muted">No dead letters.</li> : null}
            {dlq.map((e) => (
              <li key={e.offset} className="mono rounded-lg px-2 py-1 text-[0.74rem]">
                @{e.offset} <span className="font-sans text-[0.8rem] text-ink-2">{e.summary}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="text-sm text-muted">Try it: kill the consumer after a write, restart, consume again. Then turn the idempotent sink off and repeat.</p>
    </div>
  );
}
