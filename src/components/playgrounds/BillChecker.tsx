"use client";

import { useMemo, useState } from "react";
import { runChecks, sampleBill, type Bill } from "@/lib/bill-checks";
import { cn } from "@/lib/cn";

type FieldDef = { key: keyof Bill; label: string; type: "text" | "number" | "date"; step?: string; prefix?: string; suffix?: string; wide?: boolean };

const SECTIONS: { title: string; fields: FieldDef[] }[] = [
  {
    title: "Account",
    fields: [
      { key: "supplier", label: "Supplier", type: "text" },
      { key: "account", label: "Account number", type: "text" },
      { key: "mpan", label: "Supply number (MPAN)", type: "text", wide: true },
      { key: "periodStart", label: "Period from", type: "date" },
      { key: "periodEnd", label: "Period to", type: "date" },
      { key: "days", label: "Days", type: "number", step: "1" },
    ],
  },
  {
    title: "Usage",
    fields: [
      { key: "prevReading", label: "Previous reading", type: "number", step: "1" },
      { key: "currReading", label: "Current reading", type: "number", step: "1" },
      { key: "usedKwh", label: "Used", type: "number", step: "1", suffix: "kWh" },
    ],
  },
  {
    title: "Charges",
    fields: [
      { key: "unitRateP", label: "Unit rate", type: "number", step: "0.01", suffix: "p/kWh" },
      { key: "standingP", label: "Standing charge", type: "number", step: "0.01", suffix: "p/day" },
      { key: "energyCharge", label: "Energy", type: "number", step: "0.01", prefix: "£" },
      { key: "standingCharge", label: "Standing", type: "number", step: "0.01", prefix: "£" },
      { key: "subtotal", label: "Before VAT", type: "number", step: "0.01", prefix: "£" },
      { key: "vat", label: "VAT", type: "number", step: "0.01", prefix: "£" },
      { key: "total", label: "Total", type: "number", step: "0.01", prefix: "£" },
    ],
  },
];

const PLANTS: { label: string; apply: (b: Bill) => Bill }[] = [
  { label: "Swap the meter readings", apply: (b) => ({ ...b, prevReading: b.currReading, currReading: b.prevReading }) },
  { label: "Misread a 0 as an 8 in the MPAN", apply: (b) => ({ ...b, mpan: "13 9575 8931 680" }) },
  { label: "Misread the unit rate", apply: (b) => ({ ...b, unitRateP: 28.78 }) },
  { label: "Drop a digit from the total", apply: (b) => ({ ...b, total: 11.5 }) },
];

const MONEY: (keyof Bill)[] = ["energyCharge", "standingCharge", "subtotal", "vat", "total", "unitRateP", "standingP"];

function toRaw(b: Bill): Record<keyof Bill, string> {
  const out = {} as Record<keyof Bill, string>;
  (Object.keys(b) as (keyof Bill)[]).forEach((k) => {
    const v = b[k];
    out[k] = typeof v === "number" ? (MONEY.includes(k) ? v.toFixed(2) : String(v)) : v;
  });
  return out;
}

function fromRaw(r: Record<keyof Bill, string>): Bill {
  const num = (k: keyof Bill) => (r[k].trim() === "" ? NaN : Number(r[k].replace(/,/g, "")));
  return {
    supplier: r.supplier,
    account: r.account,
    periodStart: r.periodStart,
    periodEnd: r.periodEnd,
    days: num("days"),
    mpan: r.mpan,
    prevReading: num("prevReading"),
    currReading: num("currReading"),
    usedKwh: num("usedKwh"),
    unitRateP: num("unitRateP"),
    standingP: num("standingP"),
    energyCharge: num("energyCharge"),
    standingCharge: num("standingCharge"),
    subtotal: num("subtotal"),
    vat: num("vat"),
    total: num("total"),
  };
}

export function BillChecker() {
  const [raw, setRaw] = useState(() => toRaw(sampleBill));
  const bill = useMemo(() => fromRaw(raw), [raw]);
  const setBill = (b: Bill) => setRaw(toRaw(b));
  const checks = useMemo(() => runChecks(bill), [bill]);
  const failed = checks.filter((c) => !c.ok);
  const flagged = Array.from(new Set(failed.flatMap((c) => c.fields)));

  const set = (key: keyof Bill, value: string) => setRaw((r) => ({ ...r, [key]: value }));

  const json = JSON.stringify({ needs_review: failed.length > 0, flagged_fields: flagged, checks_passed: `${checks.length - failed.length}/${checks.length}` }, null, 2);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* the "bill" as the model read it */}
      <div className="relative overflow-hidden rounded-[22px] border border-line bg-[#f7f6f2] p-5 text-[#16201f] shadow-[var(--shadow)] md:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#16201f]/15 pb-4">
          <div>
            <p className="text-[1.25rem] font-[760] [font-stretch:112%]">{bill.supplier || "Supplier"}</p>
            <p className="text-sm text-[#16201f]/75">Synthetic sample. What the model read, field by field.</p>
          </div>
          <span className="mono rounded-md bg-[#16201f] px-2 py-1 text-[0.65rem] text-[#f7f6f2]">model output, editable</span>
        </div>

        <div className="mt-4 space-y-5">
          {SECTIONS.map((s) => (
            <fieldset key={s.title}>
              <legend className="mono mb-2 text-[0.68rem] text-[#16201f]/75">{s.title}</legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {s.fields.map((f) => {
                  const bad = flagged.includes(f.key);
                  const value = raw[f.key];
                  return (
                    <label key={f.key} className={cn("flex flex-col rounded-xl border px-3 py-2 transition-colors", f.wide && "col-span-2", bad ? "border-[#c2362b] bg-[#c2362b]/[0.07]" : "border-[#16201f]/12 bg-white")}>
                      <span className="flex items-center justify-between text-[0.7rem] text-[#16201f]/75">
                        {f.label}
                        {bad ? <span className="mono text-[0.6rem] font-[600] text-[#c2362b]">check</span> : null}
                      </span>
                      <span className="mt-0.5 flex items-baseline gap-1">
                        {f.prefix ? <span className="mono text-[0.85rem] text-[#16201f]/75">{f.prefix}</span> : null}
                        <input
                          type={f.type === "date" ? "date" : "text"}
                          inputMode={f.type === "number" ? "decimal" : undefined}
                          value={value}
                          onChange={(e) => set(f.key, e.target.value)}
                          className="mono w-full min-w-0 bg-transparent text-[0.9rem] font-[520] text-[#16201f] outline-none"
                          aria-invalid={bad || undefined}
                        />
                        {f.suffix ? <span className="mono whitespace-nowrap text-[0.68rem] text-[#16201f]/75">{f.suffix}</span> : null}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>

      {/* what code concludes */}
      <div className="min-w-0">
        <p className="text-sm text-muted">Plant an error from the evaluation:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PLANTS.map((p) => (
            <button key={p.label} type="button" className="chip" onClick={() => setBill(p.apply(sampleBill))}>
              {p.label}
            </button>
          ))}
          <button type="button" className="chip" onClick={() => setBill(sampleBill)}>Reset</button>
        </div>

        <div className="mt-5 rounded-[22px] border border-line bg-surface p-5" aria-live="polite">
          <div className="flex items-center justify-between gap-4">
            <p className="font-[680]">{failed.length ? `Needs review: ${failed.length} check${failed.length > 1 ? "s" : ""} failed` : "All checks passed"}</p>
            <span className={cn("mono rounded-full px-2.5 py-1 text-[0.68rem] font-[600]", failed.length ? "bg-red/15 text-red" : "bg-teal/15 text-teal")}>
              {checks.length - failed.length}/{checks.length}
            </span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {checks.map((c) => (
              <li key={c.id} className="flex gap-3">
                <span className={cn("mt-1.5 grid h-4 w-4 flex-none place-items-center rounded-full", c.ok ? "bg-teal/20 text-teal" : "bg-red/20 text-red")} aria-hidden="true">
                  {c.ok ? (
                    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5"><path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  ) : (
                    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5"><path d="M3 3l6 6M9 3 3 9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.95rem] font-[580]">
                    <span className="sr-only">{c.ok ? "Passed: " : "Failed: "}</span>
                    {c.label}
                  </span>
                  <span className="block text-[0.86rem] text-muted">{c.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <pre className="mono mt-4 overflow-x-auto rounded-2xl border border-line bg-[#06090b] p-4 text-[0.75rem] leading-relaxed text-[#cfd6d4]">
          <code>{json}</code>
        </pre>
        <p className="mt-3 text-sm text-muted">8 of the project&apos;s 11 checks, running in your browser.</p>
      </div>
    </div>
  );
}
