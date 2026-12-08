"use client";

import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/cn";

/* Ported from freightops-agent: packages/core/src/containers.ts, validate.ts and policy.ts.
   The invoice and agreed rates are inv-007 and shipment FLX-10237 from the project's eval dataset. */

const LETTERS: Record<string, number> = (() => {
  const v: Record<string, number> = {};
  let n = 10;
  for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    if (n % 11 === 0) n++;
    v[ch] = n++;
  }
  return v;
})();

function checkDigit(first10: string): number | null {
  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const ch = first10[i];
    const val = i < 4 ? LETTERS[ch] : Number(ch);
    if (val === undefined || Number.isNaN(val)) return null;
    sum += val * 2 ** i;
  }
  return (sum % 11) % 10;
}
const normalise = (s: string) => s.replace(/[\s-]/g, "").toUpperCase();
function containerOk(raw: string) {
  const n = normalise(raw);
  if (!/^[A-Z]{3}[UJZ]\d{7}$/.test(n)) return false;
  return checkDigit(n.slice(0, 10)) === Number(n[10]);
}

const CODES = ["OCEAN_FREIGHT", "BAF", "THC_ORIGIN", "THC_DEST", "DOC_FEE", "ISPS", "CUSTOMS_CLEARANCE", "DRAYAGE", "DEMURRAGE", "DETENTION", "UNKNOWN"] as const;
type Code = (typeof CODES)[number];
type Line = { description: string; code: Code; amount: number };

const SHIPMENT = {
  id: "FLX-10237",
  container: "KCLU2575148",
  currency: "USD",
  rates: [
    { code: "OCEAN_FREIGHT", amount: 1841 },
    { code: "BAF", amount: 400 },
    { code: "THC_ORIGIN", amount: 165 },
    { code: "THC_DEST", amount: 206 },
    { code: "DOC_FEE", amount: 78 },
    { code: "ISPS", amount: 23 },
  ] as { code: Code; amount: number }[],
};
const PRIOR = ["KCL-26-97411", "KCL-26-97520"];
const AUTO_APPROVE_MAX = 10_000;

const CLEAN: Line[] = [
  { description: "Ocean Freight (FCL)", code: "OCEAN_FREIGHT", amount: 1841 },
  { description: "Bunker Adj. Factor", code: "BAF", amount: 400 },
  { description: "Origin Terminal Handling", code: "THC_ORIGIN", amount: 165 },
  { description: "THC - Port of Discharge", code: "THC_DEST", amount: 206 },
  { description: "B/L Fee", code: "DOC_FEE", amount: 78 },
  { description: "Port Security Fee", code: "ISPS", amount: 23 },
];

type Inv = { number: string; container: string; currency: "USD" | "EUR"; lines: Line[]; total: number | null };
const base = (): Inv => ({ number: "KCL-26-97628", container: "KCLU2575148", currency: "USD", lines: CLEAN.map((l) => ({ ...l })), total: null });

const PLANTS: { id: string; label: string; apply: (i: Inv) => Inv }[] = [
  { id: "clean", label: "Clean invoice", apply: () => base() },
  { id: "container", label: "Typo in the container no.", apply: (i) => ({ ...i, container: "KCLU2575184" }) },
  { id: "dup-inv", label: "Invoice already received", apply: (i) => ({ ...i, number: "KCL-26-97520" }) },
  { id: "rate", label: "Freight overbilled", apply: (i) => ({ ...i, lines: i.lines.map((l) => (l.code === "OCEAN_FREIGHT" ? { ...l, amount: 1912 } : l)) }) },
  { id: "unagreed", label: "Demurrage added", apply: (i) => ({ ...i, lines: [...i.lines, { description: "Demurrage 4 days", code: "DEMURRAGE", amount: 480 }] }) },
  { id: "dup-charge", label: "Same charge, new wording", apply: (i) => ({ ...i, lines: [...i.lines, { description: "Terminal handling (origin)", code: "THC_ORIGIN", amount: 165 }] }) },
  { id: "unmapped", label: "Charge it can't classify", apply: (i) => ({ ...i, lines: [...i.lines, { description: "Container cleaning fee", code: "UNKNOWN", amount: 194.8 }] }) },
  { id: "total", label: "Printed total is wrong", apply: (i) => ({ ...i, total: 2731 }) },
  { id: "eur", label: "Billed in EUR", apply: (i) => ({ ...i, currency: "EUR" }) },
];

type Finding = { type: string; severity: "error" | "warning"; message: string; line?: number };
const money = (n: number) => n.toFixed(2);

function validate(inv: Inv): Finding[] {
  const f: Finding[] = [];
  const total = inv.total ?? inv.lines.reduce((s, l) => s + l.amount, 0);
  if (PRIOR.includes(inv.number)) f.push({ type: "DUPLICATE_INVOICE", severity: "error", message: `Invoice ${inv.number} was already received from this carrier.` });
  const sum = inv.lines.reduce((s, l) => s + l.amount, 0);
  if (Math.abs(sum - total) > 0.01) f.push({ type: "TOTAL_MISMATCH", severity: "error", message: `Lines add up to ${money(sum)} but the printed total is ${money(total)}.` });
  inv.lines.forEach((l, i) => {
    if (l.code === "UNKNOWN") f.push({ type: "UNMAPPED_CHARGE", severity: "warning", line: i, message: `"${l.description}" does not map to a known charge type.` });
  });
  const seen = new Set<string>();
  const dup = new Set<number>();
  inv.lines.forEach((l, i) => {
    if (l.code === "UNKNOWN") return;
    if (seen.has(l.code)) {
      dup.add(i);
      f.push({ type: "DUPLICATE_CHARGE", severity: "error", line: i, message: `${l.code} is charged more than once ("${l.description}").` });
    }
    seen.add(l.code);
  });
  if (!containerOk(inv.container)) {
    f.push({ type: "CONTAINER_INVALID", severity: "error", message: `Container ${normalise(inv.container)} fails the ISO 6346 check digit, so the shipment lookup stops here.` });
    return f;
  }
  if (normalise(inv.container) !== SHIPMENT.container) {
    f.push({ type: "SHIPMENT_NOT_FOUND", severity: "error", message: `No shipment found for container ${normalise(inv.container)}.` });
    return f;
  }
  if (inv.currency !== SHIPMENT.currency) {
    f.push({ type: "CURRENCY_MISMATCH", severity: "error", message: `Invoice is in ${inv.currency}; ${SHIPMENT.id} was quoted in ${SHIPMENT.currency}.` });
    return f;
  }
  inv.lines.forEach((l, i) => {
    if (l.code === "UNKNOWN" || dup.has(i)) return;
    const agreed = SHIPMENT.rates.find((r) => r.code === l.code);
    if (!agreed) {
      f.push({ type: "UNAGREED_CHARGE", severity: "warning", line: i, message: `${l.code} (${money(l.amount)}) isn't in the agreed rates. Needs supporting evidence.` });
      return;
    }
    if (Math.abs(l.amount - agreed.amount) > Math.max(1, agreed.amount * 0.005)) {
      f.push({ type: "RATE_MISMATCH", severity: "error", line: i, message: `${l.code} billed ${money(l.amount)}, agreed ${money(agreed.amount)}.` });
    }
  });
  return f;
}

export function InvoiceChecker() {
  const [inv, setInv] = useState<Inv>(base);
  const [last, setLast] = useState("clean");
  const id = useId();

  const total = inv.total ?? inv.lines.reduce((s, l) => s + l.amount, 0);
  const findings = useMemo(() => validate(inv), [inv]);
  const overLimit = total > AUTO_APPROVE_MAX;
  const auto = findings.length === 0 && !overLimit;
  const n = normalise(inv.container);
  const cd = /^[A-Z]{3}[UJZ]\d{6}/.test(n) ? checkDigit(n.slice(0, 10)) : null;
  const flagged = new Set(findings.map((x) => x.line).filter((x) => x !== undefined));

  const plant = (p: (typeof PLANTS)[number]) => {
    setLast(p.id);
    setInv((cur) => (p.id === "clean" ? base() : p.apply(cur)));
  };
  const setLine = (i: number, patch: Partial<Line>) => setInv((c) => ({ ...c, lines: c.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="min-w-0 rounded-[22px] border border-line bg-surface p-5 md:p-6">
        <p className="text-sm text-muted">Plant a problem (they stack), or edit any field</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PLANTS.map((p) => (
            <button key={p.id} type="button" className="chip" aria-pressed={last === p.id && p.id !== "clean" ? true : undefined} onClick={() => plant(p)}>
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mono text-[0.68rem] text-muted">Invoice no.</span>
            <input className="field mono mt-1 w-full" value={inv.number} onChange={(e) => setInv({ ...inv, number: e.target.value })} />
          </label>
          <label className="block">
            <span className="mono text-[0.68rem] text-muted">Container</span>
            <input className="field mono mt-1 w-full" value={inv.container} onChange={(e) => setInv({ ...inv, container: e.target.value })} />
          </label>
          <label className="block">
            <span className="mono text-[0.68rem] text-muted">Currency</span>
            <select className="field mono mt-1 w-full" value={inv.currency} onChange={(e) => setInv({ ...inv, currency: e.target.value as Inv["currency"] })}>
              <option>USD</option>
              <option>EUR</option>
            </select>
          </label>
        </div>
        <p className="mono mt-2 text-[0.72rem] text-muted">
          ISO 6346 check digit for {n.slice(0, 10) || "…"}: <span className="text-ink">{cd ?? "–"}</span>, printed <span className="text-ink">{n[10] ?? "–"}</span>{" "}
          <span className={containerOk(inv.container) ? "text-teal" : "text-red"}>{containerOk(inv.container) ? "valid" : "invalid"}</span>
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[0.85rem]">
            <caption className="sr-only">Invoice lines</caption>
            <thead className="mono text-[0.68rem] text-muted">
              <tr>
                <th className="pb-2 font-[500]">Line on the invoice</th>
                <th className="pb-2 font-[500]">Charge type</th>
                <th className="pb-2 text-right font-[500]">Amount</th>
                <th className="pb-2 text-right font-[500]">Agreed</th>
              </tr>
            </thead>
            <tbody>
              {inv.lines.map((l, i) => {
                const agreed = SHIPMENT.rates.find((r) => r.code === l.code);
                return (
                  <tr key={i} className={cn("border-t border-line", flagged.has(i) && "bg-[color-mix(in_srgb,var(--red)_8%,transparent)]")}>
                    <td className="py-2 pr-2">{l.description}</td>
                    <td className="py-2 pr-2">
                      <select aria-label={`Charge type for ${l.description}`} className="field mono w-full text-[0.75rem]" value={l.code} onChange={(e) => setLine(i, { code: e.target.value as Code })}>
                        {CODES.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </td>
                    <td className="py-2 text-right">
                      <input
                        aria-label={`Amount for ${l.description}`}
                        type="number"
                        step="0.01"
                        className="field mono w-24 text-right"
                        value={l.amount}
                        onChange={(e) => setLine(i, { amount: Number(e.target.value) || 0 })}
                      />
                    </td>
                    <td className="mono py-2 text-right text-muted">{agreed ? money(agreed.amount) : "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <label className="mt-4 flex items-center justify-end gap-3">
          <span className="mono text-[0.72rem] text-muted">Printed total</span>
          <input
            id={`${id}-total`}
            type="number"
            step="0.01"
            className="field mono w-28 text-right"
            value={total}
            onChange={(e) => setInv({ ...inv, total: Number(e.target.value) || 0 })}
          />
        </label>
      </div>

      <div aria-live="polite" className="min-w-0">
        <div className="rounded-[22px] border border-line bg-surface p-5 md:p-6">
          <p className="mono text-[0.68rem] text-muted">Route</p>
          <p className={cn("mt-2 text-[1.6rem] font-[700] tracking-[-0.01em]", auto ? "text-teal" : "text-amber-ink")}>{auto ? "Auto-approve" : "Operator review"}</p>
          <p className="mt-1 text-sm text-muted">
            {auto ? "No findings and under the 10,000 limit, so the agent acts alone." : "Any finding, warning or error, sends it to a person with the reasons below."}
          </p>
        </div>
        <ul className="mt-4 space-y-2">
          {findings.length === 0 && !overLimit ? (
            <li className="rounded-2xl border border-line bg-surface px-4 py-3 text-[0.92rem] text-ink-2">No findings. Every line matches an agreed rate within 0.5%.</li>
          ) : null}
          {findings.map((f, i) => (
            <li key={i} className="rounded-2xl border border-line bg-surface px-4 py-3">
              <span className={cn("mono text-[0.72rem] font-[600]", f.severity === "error" ? "text-red" : "text-amber-ink")}>{f.type}</span>
              <p className="mt-1 text-[0.9rem] text-ink-2">{f.message}</p>
            </li>
          ))}
          {overLimit ? <li className="rounded-2xl border border-line bg-surface px-4 py-3 text-[0.9rem] text-ink-2">Total {money(total)} is above the auto-approve limit of 10,000.</li> : null}
        </ul>
        <p className="mt-4 text-sm text-muted">The model only read the document. Everything on this side is the project&apos;s own TypeScript, ported to run in your browser.</p>
      </div>
    </div>
  );
}
