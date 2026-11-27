"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

type At = "browser" | "dns" | "vmIn" | "vm" | "tunnel" | "home" | "cgnat";
type Step = { at: At; title: string; text: string; src?: string; dst?: string; changed?: "src" | "dst" | "both"; note?: string; fail?: boolean; done?: boolean };

// Addresses use the documentation ranges, as in the repo.
// the packet rides the links, so it never covers a node's label
const POS: Record<At, [number, number]> = {
  browser: [142, 92],
  dns: [76, 160],
  vmIn: [212, 92],
  vm: [362, 92],
  tunnel: [430, 92],
  cgnat: [500, 92],
  home: [586, 92],
};

const lookup: Step = { at: "dns", title: "Look up the domain", text: "The browser asks DuckDNS for the domain and gets the Oracle VM's public IP.", note: "A record: 203.0.113.10" };
const atVm: Step = { at: "vmIn", title: "The request reaches the Oracle VM", text: "TCP 443 arrives at the VM's public address. Oracle's Security List and the VM's own iptables both have to allow it: cloud VMs have two firewalls.", src: "192.0.2.50:52114", dst: "203.0.113.10:443" };
const dnat: Step = { at: "vm", title: "DNAT rewrites the destination", text: "A PREROUTING rule sends ports 80 and 443 to the home server's tunnel address.", src: "192.0.2.50:52114", dst: "10.8.0.2:443", changed: "dst" };
const masq: Step = { at: "vm", title: "MASQUERADE rewrites the source", text: "Without it the home server would answer through its own connection and the reply would die. With it, the reply comes back through the tunnel.", src: "10.8.0.1:40312", dst: "10.8.0.2:443", changed: "src" };

function buildSteps(tunnel: boolean, keepalive: boolean): Step[] {
  if (!tunnel) {
    return [
      { at: "browser", title: "Point the domain at home", text: "Without the tunnel, the only address for home is the ISP's shared CGNAT IP.", note: "A record: 198.51.100.23" },
      { at: "cgnat", title: "The request reaches the ISP's CGNAT", text: "", src: "192.0.2.50:52114", dst: "198.51.100.23:443" },
      { at: "cgnat", title: "Dropped", text: "That shared address belongs to many customers. With no mapping for an inbound connection, CGNAT drops it. Router port forwarding can't help.", src: "192.0.2.50:52114", dst: "198.51.100.23:443", fail: true },
    ];
  }
  const common = [lookup, atVm, dnat, masq];
  if (!keepalive) {
    return [
      ...common,
      { at: "cgnat", title: "The tunnel has gone quiet", text: "With no keepalive, the CGNAT mapping for the tunnel expires once it idles. The VM sends into a mapping that no longer exists and the request times out, until the home server sends something again.", src: "10.8.0.1:40312", dst: "10.8.0.2:443", fail: true, note: "that's why it sends a keepalive every 25 s" },
    ];
  }
  return [
    ...common,
    { at: "tunnel", title: "WireGuard carries it home", text: "The packet rides the tunnel the home server opened from behind CGNAT. CGNAT allows outbound connections, and the keepalive every 25 s holds the mapping open.", src: "10.8.0.1:40312", dst: "10.8.0.2:443", note: "encrypted inside UDP 51820" },
    { at: "home", title: "Caddy answers over TLS", text: "Caddy holds a Let's Encrypt certificate for the domain and replies.", src: "10.8.0.2:443", dst: "10.8.0.1:40312", changed: "both" },
    { at: "browser", title: "conntrack reverses both rewrites", text: "The VM remembers the connection and undoes DNAT and MASQUERADE, so the browser sees a normal reply from the public IP.", src: "203.0.113.10:443", dst: "192.0.2.50:52114", changed: "both", done: true },
  ];
}

export function CgnatPath() {
  const [tunnel, setTunnel] = useState(true);
  const [keepalive, setKeepalive] = useState(true);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduce = usePrefersReducedMotion();
  const steps = useMemo(() => buildSteps(tunnel, keepalive), [tunnel, keepalive]);
  const step = steps[Math.min(i, steps.length - 1)];
  const last = i >= steps.length - 1;

  useEffect(() => setI(0), [tunnel, keepalive]);
  useEffect(() => {
    if (!playing) return;
    if (last) {
      setPlaying(false);
      return;
    }
    const id = setTimeout(() => setI((n) => n + 1), 1400);
    return () => clearTimeout(id);
  }, [playing, i, last]);

  const [px, py] = POS[step.at];
  const tunnelUp = tunnel && keepalive;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="chip" aria-pressed={tunnel} onClick={() => setTunnel((t) => !t)}>WireGuard tunnel {tunnel ? "on" : "off"}</button>
        <button type="button" className="chip" aria-pressed={keepalive} disabled={!tunnel} onClick={() => setKeepalive((k) => !k)}>Keepalive {keepalive ? "on" : "off"}</button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="overflow-x-auto rounded-[22px] border border-[rgb(214_226_230/0.12)] bg-[#06090b] p-4 md:p-6">
          <svg viewBox="0 0 740 260" className="w-full min-w-[560px]" role="img" aria-label={`Step ${i + 1} of ${steps.length}: ${step.title}`}>
            <g fontFamily="var(--font-mono)" style={{ fontStretch: "87.5%" }}>
              {/* links */}
              <path d="M76 116 V180" stroke="rgb(214 226 230 / 0.25)" strokeDasharray="3 4" />
              <path d="M126 92 H226" stroke="rgb(214 226 230 / 0.3)" />
              <path d="M346 92 H600" stroke={tunnelUp ? "#5fd4c4" : "rgb(214 226 230 / 0.2)"} strokeWidth={tunnelUp ? 2 : 1.2} strokeDasharray={tunnelUp ? undefined : "4 5"} />
              {tunnelUp ? <path d="M346 92 H600" className="dg-flow" style={{ stroke: "#5fd4c4" }} /> : null}
              <text x="468" y="78" textAnchor="middle" fill={tunnelUp ? "#9fe0d6" : "#7f8b89"} fontSize="11">{tunnel ? (keepalive ? "WireGuard tunnel" : "mapping expired") : "no tunnel"}</text>

              {/* CGNAT boundary */}
              <line x1="500" x2="500" y1="26" y2="232" stroke="#ffb547" strokeDasharray="2 5" opacity="0.8" />
              <text x="500" y="250" textAnchor="middle" fill="#ffb547" fontSize="11">ISP CGNAT, 198.51.100.23</text>

              <Node x={26} y={66} w={100} label="Browser" sub="192.0.2.50" />
              <Node x={26} y={180} w={100} label="DuckDNS" sub="free domain" />
              <Node x={226} y={62} w={120} label="Oracle VM" sub="203.0.113.10" tone="#ffb547" />
              <Node x={600} y={62} w={120} label="Home server" sub="10.8.0.2" tone="#5fd4c4" />

              <motion.circle
                r={9}
                fill={step.fail ? "#ff6b5e" : step.done ? "#5fd4c4" : "#ffb547"}
                initial={false}
                animate={{ cx: px, cy: py }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }}
                style={{ filter: "drop-shadow(0 0 8px currentColor)" }}
              />
              {step.fail ? (
                <path d={`M${px - 16} ${py - 30} l12 12 m0 -12 l-12 12`} stroke="#ff6b5e" strokeWidth="2.4" strokeLinecap="round" />
              ) : null}
            </g>
          </svg>
        </div>

        <div aria-live="polite">
          <p className="mono text-[0.7rem] text-muted">Step {i + 1} of {steps.length}</p>
          <h3 className={cn("mt-1 text-[1.3rem] font-[700] [font-stretch:108%]", step.fail && "text-red")}>{step.title}</h3>
          {step.text ? <p className="mt-2 text-ink-2">{step.text}</p> : null}
          {step.note ? <p className="mono mt-2 text-[0.75rem] text-muted">{step.note}</p> : null}
          {step.src ? (
            <dl className="mono mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line text-[0.82rem]">
              <div className={cn("bg-surface p-3", (step.changed === "src" || step.changed === "both") && "bg-amber/10")}>
                <dt className="text-[0.66rem] text-muted">Source</dt>
                <dd className="mt-1">{step.src}</dd>
              </div>
              <div className={cn("bg-surface p-3", (step.changed === "dst" || step.changed === "both") && "bg-amber/10")}>
                <dt className="text-[0.66rem] text-muted">Destination</dt>
                <dd className="mt-1">{step.dst}</dd>
              </div>
            </dl>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0}>Back</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setI((n) => Math.min(steps.length - 1, n + 1))} disabled={last}>Next hop</button>
            <button
              type="button"
              className="btn btn-amber btn-sm"
              onClick={() => {
                if (last) setI(0);
                setPlaying(true);
              }}
              disabled={playing}
            >
              {last ? "Send it again" : "Play the whole request"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Node({ x, y, w, label, sub, tone }: { x: number; y: number; w: number; label: string; sub: string; tone?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={52} rx={10} fill="#10161a" stroke={tone ?? "rgb(214 226 230 / 0.25)"} strokeWidth={tone ? 1.6 : 1} />
      <text x={x + w / 2} y={y + 23} textAnchor="middle" fill="#f2f4f3" fontSize="14" fontFamily="var(--font-sans)" fontWeight="650">{label}</text>
      <text x={x + w / 2} y={y + 40} textAnchor="middle" fill="#8f9a98" fontSize="10.5">{sub}</text>
    </g>
  );
}
