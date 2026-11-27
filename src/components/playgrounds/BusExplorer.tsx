"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type Wiring = "shared" | "split";

export function BusExplorer() {
  const [wiring, setWiring] = useState<Wiring>("shared");
  const [baud, setBaud] = useState<9600 | 115200>(9600);

  const meterOk = wiring === "split" || baud === 9600;
  const bmsOk = wiring === "split" || baud === 115200;

  const status =
    wiring === "split"
      ? "Two buses, each at its device's speed. Both answer."
      : baud === 9600
        ? "At 9600 baud the meter answers, but the BMS speaks its own protocol at 115200, so it never gets a frame it understands."
        : "At 115200 the BMS answers, but the meter is fixed at 9600 in its standard firmware and goes silent.";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="overflow-hidden rounded-[22px] border border-[rgb(214_226_230/0.12)] bg-[#06090b] p-4 md:p-6">
        <svg viewBox="0 0 600 300" className="w-full" role="img" aria-label={status}>
          <g fontFamily="var(--font-mono)" style={{ fontStretch: "87.5%" }}>
            <rect x="20" y="108" width="150" height="84" rx="12" fill="#10161a" stroke="#5fd4c4" strokeWidth="1.6" />
            <text x="95" y="146" textAnchor="middle" fill="#f2f4f3" fontSize="15" fontFamily="var(--font-sans)" fontWeight="650">Raspberry Pi 5</text>
            <text x="95" y="167" textAnchor="middle" fill="#8f9a98" fontSize="11">Modbus master</text>

            {wiring === "shared" ? (
              <>
                <path d="M170 150 H300" stroke="#aeb8b6" strokeWidth="1.6" fill="none" />
                <path d="M300 70 V230" stroke="#aeb8b6" strokeWidth="1.6" fill="none" />
                <text x="184" y="140" fill="#aeb8b6" fontSize="12">{baud} baud</text>
                <path d="M300 70 H400" stroke={meterOk ? "#5fd4c4" : "#ff6b5e"} strokeWidth="1.6" strokeDasharray={meterOk ? undefined : "4 4"} fill="none" />
                <path d="M300 230 H400" stroke={bmsOk ? "#5fd4c4" : "#ff6b5e"} strokeWidth="1.6" strokeDasharray={bmsOk ? undefined : "4 4"} fill="none" />
              </>
            ) : (
              <>
                <path d="M170 130 H300 V70 H400" stroke="#5fd4c4" strokeWidth="1.6" fill="none" />
                <path d="M170 170 H300 V230 H400" stroke="#5fd4c4" strokeWidth="1.6" fill="none" />
                <text x="184" y="120" fill="#aeb8b6" fontSize="12">9600</text>
                <text x="184" y="190" fill="#aeb8b6" fontSize="12">115200</text>
                <path d="M170 130 H300 V70 H400" className="dg-flow" />
                <path d="M170 170 H300 V230 H400" className="dg-flow" />
              </>
            )}

            <rect x="400" y="40" width="176" height="60" rx="12" fill="#10161a" stroke={meterOk ? "rgb(214 226 230 / 0.25)" : "#ff6b5e"} />
            <text x="488" y="66" textAnchor="middle" fill="#f2f4f3" fontSize="14" fontFamily="var(--font-sans)" fontWeight="650">DTSU666 meter</text>
            <text x="488" y="85" textAnchor="middle" fill={meterOk ? "#5fd4c4" : "#ff8a7f"} fontSize="11">{meterOk ? "replying" : "no reply"}</text>

            <rect x="400" y="200" width="176" height="60" rx="12" fill="#10161a" stroke={bmsOk ? "rgb(214 226 230 / 0.25)" : "#ff6b5e"} />
            <text x="488" y="226" textAnchor="middle" fill="#f2f4f3" fontSize="14" fontFamily="var(--font-sans)" fontWeight="650">JK BMS</text>
            <text x="488" y="245" textAnchor="middle" fill={bmsOk ? "#5fd4c4" : "#ff8a7f"} fontSize="11">{bmsOk ? "replying" : "can't parse frames"}</text>
          </g>
        </svg>
      </div>

      <div aria-live="polite">
        <div className="flex flex-wrap items-center gap-3">
          <div className="segmented" role="radiogroup" aria-label="Wiring">
            <button type="button" role="radio" aria-checked={wiring === "shared"} className="segmented-item" onClick={() => setWiring("shared")}>One shared bus</button>
            <button type="button" role="radio" aria-checked={wiring === "split"} className="segmented-item" onClick={() => setWiring("split")}>Separate buses</button>
          </div>
          {wiring === "shared" ? (
            <div className="segmented" role="radiogroup" aria-label="Bus speed">
              <button type="button" role="radio" aria-checked={baud === 9600} className="segmented-item" onClick={() => setBaud(9600)}>9600</button>
              <button type="button" role="radio" aria-checked={baud === 115200} className="segmented-item" onClick={() => setBaud(115200)}>115200</button>
            </div>
          ) : null}
        </div>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          <li className="flex items-center justify-between py-3">
            <span className="font-[620]">DTSU666 meter</span>
            <span className={cn("mono text-[0.8rem]", meterOk ? "text-teal" : "text-red")}>{meterOk ? "OK" : "Silent"}</span>
          </li>
          <li className="flex items-center justify-between py-3">
            <span className="font-[620]">JK BMS</span>
            <span className={cn("mono text-[0.8rem]", bmsOk ? "text-teal" : "text-red")}>{bmsOk ? "OK" : "Unreadable"}</span>
          </li>
        </ul>
        <p className="mt-5 text-[1.02rem] text-ink-2">{status}</p>
        <p className="mt-4 text-sm text-muted">Found on the hardware before deployment, alongside an architecture review of the control loop.</p>
      </div>
    </div>
  );
}
