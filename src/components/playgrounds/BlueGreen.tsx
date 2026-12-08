"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/* Mirrors oci-deploy-kit/server/deploy-app.sh: start the new image in the idle slot,
   wait for /healthz, switch Caddy only if it passes, keep the previous slot for rollback. */

type Slot = "blue" | "green";
type SlotState = { image: string | null; status: "running" | "exited" | "failed" | "empty"; healthy: boolean };
const PORT: Record<Slot, number> = { blue: 8081, green: 8082 };
const other = (s: Slot): Slot => (s === "blue" ? "green" : "blue");
const sha = (n: number) => ["97e9723451c9", "0fca00a013a4", "5b31c8e2d7aa", "c04f9e61b2d3", "8ad2e7f05c19", "e41b6d93a7f2"][n % 6];

export function BlueGreen() {
  const [slots, setSlots] = useState<Record<Slot, SlotState>>({
    blue: { image: sha(0), status: "running", healthy: true },
    green: { image: null, status: "empty", healthy: false },
  });
  const [live, setLive] = useState<Slot>("blue");
  const [version, setVersion] = useState(1);
  const [liveVersion, setLiveVersion] = useState<Record<Slot, number>>({ blue: 1, green: 0 });
  const [broken, setBroken] = useState(false);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<string[]>(["blue  port 8081  running  oci-deploy-kit:97e9723451c9  <- LIVE"]);
  const [served, setServed] = useState(0);
  const reduce = usePrefersReducedMotion();
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const t = window.setInterval(() => setServed((n) => n + 1), 400);
    return () => {
      window.clearInterval(t);
      timers.current.forEach(window.clearTimeout);
    };
  }, []);

  const run = (steps: Array<() => void>) => {
    setBusy(true);
    const gap = reduce ? 0 : 650;
    steps.forEach((s, i) => timers.current.push(window.setTimeout(s, gap * i)));
    timers.current.push(window.setTimeout(() => setBusy(false), gap * steps.length));
  };
  const say = (l: string) => setLog((x) => [...x, l].slice(-9));

  const push = () => {
    const v = version + 1;
    const image = sha(v - 1);
    const idle = other(live);
    const willFail = broken;
    const parked = slots[idle];
    const parkedVersion = liveVersion[idle];
    setVersion(v);
    setLog([]);
    run([
      () => say(`git push → GitHub Actions builds oci-deploy-kit:${image}`),
      () => say(`pushed to GHCR, tagged with the commit`),
      () => {
        if (parked.image) say(`[deploy-app] parking the previous release in app-${idle} as app-${idle}-parked`);
        say(`[deploy-app] starting ${image} in app-${idle} (port ${PORT[idle]})`);
        setSlots((s) => ({ ...s, [idle]: { image, status: "running", healthy: false } }));
        setLiveVersion((lv) => ({ ...lv, [idle]: v }));
      },
      () => say(`[deploy-app] waiting up to 60s for http://127.0.0.1:${PORT[idle]}/healthz`),
      () => {
        if (willFail) {
          say(`[deploy-app] health check FAILED (500). app-${idle} removed.`);
          if (parked.image) say(`[deploy-app] restored app-${idle}-parked, still the rollback target`);
          say(`[deploy-app] deploy aborted; ${live} is still live with v${liveVersion[live]}`);
          setSlots((s) => ({ ...s, [idle]: parked }));
          setLiveVersion((lv) => ({ ...lv, [idle]: parkedVersion }));
        } else {
          say(`[deploy-app] app-${idle} is healthy`);
          say(`[deploy-app] caddy -> ${PORT[idle]}. LIVE: v${v} (slot ${idle})`);
          setSlots((s) => ({ ...s, [idle]: { image, status: "running", healthy: true }, [live]: { ...s[live], status: "exited" } }));
          setLive(idle);
        }
      },
    ]);
  };

  const rollback = () => {
    const prev = other(live);
    if (slots[prev].status !== "exited" || !slots[prev].image) {
      setLog((x) => [...x, "[deploy-app] nothing healthy to roll back to"].slice(-9));
      return;
    }
    setLog([]);
    run([
      () => say(`[deploy-app] rolling back to ${slots[prev].image} (slot ${prev})`),
      () => say(`[deploy-app] waiting up to 60s for http://127.0.0.1:${PORT[prev]}/healthz`),
      () => {
        say(`[deploy-app] app-${prev} is healthy`);
        say(`[deploy-app] LIVE: v${liveVersion[prev]} (slot ${prev})`);
        setSlots((s) => ({ ...s, [prev]: { ...s[prev], status: "running", healthy: true }, [live]: { ...s[live], status: "exited" } }));
        setLive(prev);
      },
    ]);
  };

  const canRollback = slots[other(live)].status === "exited" && !!slots[other(live)].image;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="min-w-0">
        <div className="grid grid-cols-2 gap-3">
          {(["blue", "green"] as Slot[]).map((s) => {
            const st = slots[s];
            const isLive = live === s;
            return (
              <div key={s} className={cn("rounded-[22px] border p-5 transition-colors", isLive ? "border-teal bg-surface-2" : "border-line bg-surface")}>
                <p className="mono flex items-center justify-between text-[0.72rem] text-muted">
                  <span>app-{s} :{PORT[s]}</span>
                  {isLive ? <span className="font-[600] text-teal">LIVE</span> : null}
                </p>
                <p className="mono mt-3 text-[1.5rem] font-[560]">{st.image ? `v${liveVersion[s]}` : "–"}</p>
                <p className={cn("mono mt-1 text-[0.75rem]", st.status === "failed" ? "text-red" : st.status === "running" ? "text-ink" : "text-muted")}>
                  {st.status === "empty" ? "no release yet" : st.status === "exited" ? "stopped, kept for rollback" : st.status}
                </p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 rounded-[22px] border border-line bg-surface p-5">
          <p className="mono text-[0.68rem] text-muted">Caddy, https://68-233-115-151.sslip.io</p>
          <p className="mt-2 text-[1.05rem]">
            Visitors get <span className="font-[650] text-teal">v{liveVersion[live]}</span> from app-{live}.
          </p>
          <p className="mono mt-1 text-[0.75rem] text-muted" aria-hidden="true">{served} requests served, 0 errors</p>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-amber" disabled={busy} onClick={push}>Push v{version + 1}</button>
          <button type="button" className="chip" aria-pressed={broken} onClick={() => setBroken((b) => !b)}>Break /healthz in it</button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={busy || !canRollback} onClick={rollback}>deploy-app rollback</button>
        </div>
      </div>

      <div className="min-w-0 rounded-[22px] border border-[rgb(214_226_230/0.12)] bg-[#06090b] p-5 text-[#cfd6d4]" aria-live="polite">
        <p className="mono text-[0.68rem] text-[#8f9a98]">ubuntu@deploykit</p>
        <pre className="mono mt-3 min-h-[13rem] whitespace-pre-wrap break-words text-[0.78rem] leading-relaxed">
          {log.map((l, i) => (
            <span key={i} className={cn("block", /FAILED|aborted/.test(l) ? "text-[#ff8a7f]" : /LIVE:|still live/.test(l) ? "text-[#5fd4c4]" : "")}>{l}</span>
          ))}
        </pre>
        <p className="mt-3 text-[0.8rem] text-[#8f9a98]">Push a release, then break one. The broken release never gets traffic, and the request counter never shows an error.</p>
      </div>
    </div>
  );
}
