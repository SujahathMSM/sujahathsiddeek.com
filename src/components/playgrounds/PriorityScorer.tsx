"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";

/* Ported from vuln-triage-agent: src/vuln_triage/scoring.py (POLICY and score()).
   Presets use the project's bundled KEV, EPSS and NVD snapshot and its demo CMDB. */

type Intel = { kev: boolean; ransomware: boolean; epss: number | null; cvss: number | null; cwe506: boolean };
type Asset = { inCmdb: boolean; criticality: 1 | 2 | 3 | 4; internet: boolean; artifacts: boolean };
type Preset = { id: string; cve: string; host: string; what: string; intel: Intel; asset: Asset; analyst: string; note?: string };

const PRESETS: Preset[] = [
  {
    id: "apache-kev", cve: "CVE-2021-41773", host: "srv-pay-web-01", what: "Apache path traversal, on CISA's exploited list",
    intel: { kev: true, ransomware: true, epss: 0.99992, cvss: 9.8, cwe506: false }, asset: { inCmdb: true, criticality: 1, internet: true, artifacts: false }, analyst: "P1",
  },
  {
    id: "apache-9-8", cve: "CVE-2024-38474", host: "srv-pay-web-01", what: "CVSS 9.8, but rarely exploited",
    intel: { kev: false, ransomware: false, epss: 0.02456, cvss: 9.8, cwe506: false }, asset: { inCmdb: true, criticality: 1, internet: true, artifacts: false }, analyst: "P2",
  },
  {
    id: "regresshion", cve: "CVE-2024-6387", host: "srv-pay-web-01", what: "OpenSSH regreSSHion, not in KEV",
    intel: { kev: false, ransomware: false, epss: 0.99506, cvss: 8.1, cwe506: false }, asset: { inCmdb: true, criticality: 1, internet: true, artifacts: false }, analyst: "P1",
    note: "One of the two reported disagreements: an analyst calls it P1, the policy scores 80, just under the P1 line.",
  },
  {
    id: "terrapin", cve: "CVE-2023-48795", host: "srv-pay-web-01", what: "Terrapin: high EPSS, needs a man-in-the-middle",
    intel: { kev: false, ransomware: false, epss: 0.94013, cvss: 5.9, cwe506: false }, asset: { inCmdb: true, criticality: 1, internet: true, artifacts: false }, analyst: "P3",
    note: "The other reported disagreement: EPSS overstates an attack that needs a position in the network path.",
  },
  {
    id: "xz", cve: "CVE-2024-3094", host: "srv-build-01", what: "xz backdoor on the build server",
    intel: { kev: false, ransomware: false, epss: 0.909, cvss: 10, cwe506: true }, asset: { inCmdb: true, criticality: 3, internet: false, artifacts: true }, analyst: "P1",
  },
  {
    id: "curl", cve: "CVE-2023-38545", host: "srv-build-01", what: "curl overflow, same host, same score as xz",
    intel: { kev: false, ransomware: false, epss: 0.78317, cvss: 9.8, cwe506: false }, asset: { inCmdb: true, criticality: 3, internet: false, artifacts: true }, analyst: "P3",
  },
];

const EPSS_STEPS: [number, number][] = [[0.5, 30], [0.1, 20], [0.01, 10]];
const CVSS_STEPS: [number, number][] = [[9, 20], [7, 15], [4, 8], [0, 3]];
const CRIT: Record<number, number> = { 1: 20, 2: 14, 3: 8, 4: 3 };
const TIERS: [number, string][] = [[85, "P1"], [65, "P2"], [45, "P3"], [0, "P4"]];
const SLA: Record<string, number> = { P1: 7, P2: 14, P3: 30, P4: 90 };

function score(intel: Intel, asset: Asset) {
  const b: [string, number][] = [];
  const rules: string[] = [];
  if (intel.kev) {
    b.push(["On CISA's KEV list", 50]);
    if (intel.ransomware) b.push(["Used in ransomware", 10]);
  } else if (intel.epss !== null) {
    b.push([`EPSS ${(intel.epss * 100).toFixed(1)}%`, EPSS_STEPS.find(([f]) => intel.epss! >= f)?.[1] ?? 0]);
  } else {
    b.push(["No EPSS data", 0]);
    rules.push("no_epss_data");
  }
  if (intel.cvss === null) {
    b.push(["CVSS unknown, assumed high", 15]);
    rules.push("cvss_unknown_assumed_high");
  } else b.push([`CVSS ${intel.cvss.toFixed(1)}`, CVSS_STEPS.find(([f]) => intel.cvss! >= f)![1]]);
  if (!asset.inCmdb) {
    b.push(["Host not in the CMDB", 14]);
    rules.push("asset_not_in_cmdb");
  } else {
    b.push([`Criticality ${asset.criticality}`, CRIT[asset.criticality]]);
    if (asset.internet) b.push(["Internet-facing", 15]);
  }
  const total = b.reduce((s, [, p]) => s + p, 0);
  let priority = TIERS.find(([t]) => total >= t)![1];
  if (intel.cwe506) {
    rules.push("embedded_malicious_code");
    if (asset.inCmdb && asset.artifacts && priority !== "P1") {
      priority = "P1";
      rules.push("override_compromise_on_artifact_producer");
    }
  }
  if (intel.kev && asset.inCmdb && asset.internet && priority !== "P1") {
    priority = "P1";
    rules.push("override_kev_internet_facing");
  }
  return { b, total, priority, rules };
}

function Toggle({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return <button type="button" className="chip" aria-pressed={on} onClick={() => set(!on)}>{label}</button>;
}

export function PriorityScorer() {
  const [presetId, setPresetId] = useState(PRESETS[1].id);
  const preset = PRESETS.find((p) => p.id === presetId);
  const [intel, setIntel] = useState<Intel>(PRESETS[1].intel);
  const [asset, setAsset] = useState<Asset>(PRESETS[1].asset);
  const id = useId();
  const r = score(intel, asset);
  const edited = preset && (JSON.stringify(preset.intel) !== JSON.stringify(intel) || JSON.stringify(preset.asset) !== JSON.stringify(asset));

  const pick = (p: Preset) => {
    setPresetId(p.id);
    setIntel(p.intel);
    setAsset(p.asset);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        <fieldset>
          <legend className="text-sm text-muted">Real findings from the bundled scan</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === presetId}
                onClick={() => pick(p)}
                className={cn("rounded-2xl border px-4 py-3 text-left transition-colors", p.id === presetId ? "border-amber bg-surface-2" : "border-line hover:border-line-2")}
              >
                <span className="mono block text-[0.78rem] font-[600]">{p.cve} <span className="font-[400] text-muted">on {p.host}</span></span>
                <span className="mt-0.5 block text-[0.85rem] text-ink-2">{p.what}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="rounded-[22px] border border-line bg-surface p-5 md:p-6">
          <p className="text-sm text-muted">Change the signals</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Toggle on={intel.kev} set={(v) => setIntel({ ...intel, kev: v, ransomware: v && intel.ransomware })} label="On CISA's KEV list" />
            <Toggle on={intel.ransomware} set={(v) => setIntel({ ...intel, ransomware: v, kev: v || intel.kev })} label="Used in ransomware" />
            <Toggle on={intel.cwe506} set={(v) => setIntel({ ...intel, cwe506: v })} label="Malicious code (CWE-506)" />
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${id}-epss`} className="mono flex justify-between text-[0.72rem] text-muted">
                <span>EPSS, chance of exploitation in 30 days</span>
                <span className="text-ink">{intel.epss === null ? "none" : `${(intel.epss * 100).toFixed(1)}%`}</span>
              </label>
              <input id={`${id}-epss`} type="range" min={0} max={1} step={0.005} value={intel.epss ?? 0} disabled={intel.kev}
                onChange={(e) => setIntel({ ...intel, epss: Number(e.target.value) })} className="range mt-1 w-full" />
              {intel.kev ? <p className="text-[0.75rem] text-muted">Ignored: KEV already proves exploitation.</p> : null}
            </div>
            <div>
              <label htmlFor={`${id}-cvss`} className="mono flex justify-between text-[0.72rem] text-muted">
                <span>CVSS base score</span>
                <span className="text-ink">{intel.cvss === null ? "unknown" : intel.cvss.toFixed(1)}</span>
              </label>
              <input id={`${id}-cvss`} type="range" min={0} max={10} step={0.1} value={intel.cvss ?? 0}
                onChange={(e) => setIntel({ ...intel, cvss: Number(e.target.value) })} className="range mt-1 w-full" />
            </div>
          </div>
          <div className="mt-5 border-t border-line pt-5">
            <p className="text-sm text-muted">The asset, from the CMDB</p>
            <div className="segmented segmented-chips mt-2" role="radiogroup" aria-label="Business criticality">
              {([1, 2, 3, 4] as const).map((c) => (
                <button key={c} type="button" role="radio" aria-checked={asset.inCmdb && asset.criticality === c} className="segmented-item" onClick={() => setAsset({ ...asset, inCmdb: true, criticality: c })}>
                  Criticality {c}
                </button>
              ))}
              <button type="button" role="radio" aria-checked={!asset.inCmdb} className="segmented-item" onClick={() => setAsset({ ...asset, inCmdb: false })}>Not in CMDB</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Toggle on={asset.internet} set={(v) => setAsset({ ...asset, internet: v })} label="Internet-facing" />
              <Toggle on={asset.artifacts} set={(v) => setAsset({ ...asset, artifacts: v })} label="Builds software others run" />
            </div>
          </div>
        </div>
      </div>

      <div aria-live="polite" className="min-w-0">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-line bg-line">
          <div className="bg-surface p-5">
            <p className="mono text-[0.68rem] text-muted">Score</p>
            <p className="mono mt-2 text-[2rem] font-[560]">{r.total}</p>
            <p className="text-sm text-muted">P1 ≥ 85, P2 ≥ 65, P3 ≥ 45</p>
          </div>
          <div className="bg-surface p-5">
            <p className="mono text-[0.68rem] text-muted">Priority</p>
            <p className={cn("mono mt-2 text-[2rem] font-[600]", r.priority === "P1" ? "text-red" : r.priority === "P2" ? "text-amber-ink" : "text-teal")}>{r.priority}</p>
            <p className="text-sm text-muted">patch within {SLA[r.priority]} days</p>
          </div>
        </div>
        <ul className="mt-4 space-y-1.5">
          {r.b.map(([label, pts]) => (
            <li key={label} className="grid grid-cols-[minmax(0,1fr)_3rem] items-center gap-3">
              <span className="relative overflow-hidden rounded-lg border border-line px-3 py-1.5 text-[0.85rem]">
                <span className="absolute inset-y-0 left-0 bg-[color-mix(in_srgb,var(--amber)_16%,transparent)]" style={{ width: `${(pts / 60) * 100}%` }} aria-hidden="true" />
                <span className="relative">{label}</span>
              </span>
              <span className="mono text-right text-[0.85rem]">+{pts}</span>
            </li>
          ))}
        </ul>
        {r.rules.length ? (
          <p className="mono mt-4 text-[0.72rem] text-muted">Rules fired: <span className="text-ink">{r.rules.join(", ")}</span></p>
        ) : null}
        {preset && !edited ? (
          <p className="mt-4 text-[0.95rem] text-ink-2">
            An analyst labelled this <span className="font-[650] text-ink">{preset.analyst}</span>.{" "}
            {preset.note ?? (preset.analyst === r.priority ? "The policy agrees." : "")}
          </p>
        ) : null}
        <p className="mt-4 text-sm text-muted">These points are the project&apos;s POLICY table. The model never sees this step; it only writes the ticket text afterwards.</p>
      </div>
    </div>
  );
}
