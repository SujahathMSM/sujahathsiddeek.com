"use client";

import { useEffect, useState } from "react";
import { overlapZones, profile } from "@/content/profile";

/** Minutes east of UTC for a time zone right now (handles summer time). */
function offsetMinutes(tz: string, at: Date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((asUtc - Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate(), at.getUTCHours(), at.getUTCMinutes())) / 60000);
}

const hm = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

type Row = { label: string; time: string; behind: number | null; overlap: number | null };

/** How my working day lines up with the places I'm applying to. */
export function TimeOverlap() {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    const calc = () => {
      const now = new Date();
      const mine = offsetMinutes(profile.timeZone, now);
      setRows(
        overlapZones.map((z) => {
          const behind = mine - offsetMinutes(z.tz, now);
          const day = 9 * 60; // a 9-to-6 working day in both places
          return {
            label: z.label,
            time: new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: z.tz }).format(now),
            behind,
            overlap: Math.max(0, day - Math.abs(behind)),
          };
        }),
      );
    };
    calc();
    const id = setInterval(calc, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="mt-12 max-w-3xl">
      <h3 className="text-[1.2rem] font-[680] [font-stretch:106%]">Working across time zones</h3>
      <p className="mt-2 max-w-[60ch] text-ink-2">
        Sri Lanka is UTC+5:30. Here&apos;s how a 9-to-6 day here lines up with a 9-to-6 day where you are.
      </p>
      <table className="mt-5 w-full border-collapse text-left text-[0.95rem]">
        <caption className="sr-only">Time difference and shared working hours</caption>
        <thead>
          <tr className="mono border-b border-line text-[0.7rem] text-muted">
            <th scope="col" className="py-2 pr-4 font-[500]">Where</th>
            <th scope="col" className="py-2 pr-4 font-[500]">Their time now</th>
            <th scope="col" className="py-2 pr-4 font-[500]">Difference</th>
            <th scope="col" className="py-2 font-[500]">Shared hours</th>
          </tr>
        </thead>
        <tbody>
          {(rows ?? overlapZones.map((z): Row => ({ label: z.label, time: "--:--", behind: null, overlap: null }))).map((r) => (
            <tr key={r.label} className="border-b border-line align-baseline">
              <th scope="row" className="py-3 pr-4 font-[600]">{r.label}</th>
              <td className="mono py-3 pr-4 text-ink-2" suppressHydrationWarning>{r.time}</td>
              <td className="mono py-3 pr-4 text-ink-2" suppressHydrationWarning>{r.behind === null ? "…" : r.behind >= 0 ? `${hm(r.behind)} behind me` : `${hm(-r.behind)} ahead of me`}</td>
              <td className="mono py-3 font-[600] text-amber-ink" suppressHydrationWarning>{r.overlap === null ? "…" : `${hm(r.overlap)} a day`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
