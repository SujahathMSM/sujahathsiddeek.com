/* --------------------------------------------------------------------------
   Oscilloscope simulation of the GridTwin bench.
   The controller polls the battery emulator over Modbus (CH1). When it sees
   a fault it raises the trip line (CH2). Trip times come from the measured
   results in the GridTwin README; the waveform itself is drawn, not captured.
   -------------------------------------------------------------------------- */

export type FaultKind = "ov" | "drop" | "frozen" | "noise";

export type Outcome = {
  period: number; // ms between polls for this controller
  tripAfter: number | null; // ms from fault to trip; null = never trips
  measured: boolean; // true = tripAfter is a measured number from the bench
  pass: boolean;
  summary: string;
  drops?: number; // replies lost after the fault
  readout?: string; // text for the Trip readout when the number isn't measured
};

export type Scenario = {
  id: string;
  label: string;
  faultLabel: string;
  kind: FaultKind;
  windowMs: number;
  deadline: number | null; // ms after the fault, null when no trip is expected
  outcomes: Record<string, Outcome | undefined>;
};

export type Controller = { id: string; label: string };

export type Run = {
  scenario: Scenario;
  outcome: Outcome;
  fault: number; // sim time of the fault
  trip: number | null; // sim time of the trip
  dropped: Set<number>; // poll indices whose reply never came
  frozenFrom: number | null; // first poll index with stale data
  freezeAt: number; // sim time at which the display stops
};

const REQ = 8; // ms, request frame
const GAP = 3; // ms, turnaround
export const respLen = (period: number) => (period <= 60 ? 7 : 12);

export function pollStart(k: number, period: number) {
  return k * period;
}
export function replyEnd(k: number, period: number) {
  return pollStart(k, period) + REQ + GAP + respLen(period);
}

/** Start a run: the fault lands right after a reply (worst-case timing). */
export function startRun(simTime: number, scenario: Scenario, outcome: Outcome): Run {
  const P = outcome.period;
  const k = Math.ceil((simTime + 30) / P);
  // the reply of poll k ends here; the fault lands just after it
  const fault = replyEnd(k, P) + 0.5;
  const dropped = new Set<number>();
  if (scenario.kind === "drop" && outcome.drops) {
    for (let i = 1; i <= outcome.drops; i++) dropped.add(k + i);
  }
  if (scenario.kind === "noise") dropped.add(k + 2);
  const frozenFrom = scenario.kind === "frozen" ? k + 1 : null;

  let trip: number | null = null;
  if (outcome.tripAfter != null) trip = fault + outcome.tripAfter;

  const W = scenario.windowMs;
  let freezeAt = fault + 0.84 * W;
  if (trip != null) freezeAt = Math.max(freezeAt, trip + 0.08 * W);
  return { scenario, outcome, fault, trip, dropped, frozenFrom, freezeAt };
}

/** Deterministic pseudo-random density for a frame, so bursts have texture. */
function hash(n: number) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967295;
}

export type Palette = {
  bg: string;
  grid: string;
  axis: string;
  ch1: string;
  ch2: string;
  text: string;
  cursor: string;
  fail: string;
  pass: string;
  font: string;
};

export function draw(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  T: number,
  W: number,
  period: number,
  run: Run | null,
  frozen: boolean,
  pal: Palette,
) {
  const t0 = T - W;
  const pxPerMs = w / W;
  const x = (t: number) => (t - t0) * pxPerMs;

  // background
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);

  // graticule: 10 x 8 divisions with minor ticks on the centre axes
  ctx.lineWidth = 1;
  ctx.strokeStyle = pal.grid;
  ctx.beginPath();
  for (let i = 1; i < 10; i++) {
    const gx = Math.round((w * i) / 10) + 0.5;
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
  }
  for (let j = 1; j < 8; j++) {
    const gy = Math.round((h * j) / 8) + 0.5;
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
  }
  ctx.stroke();
  ctx.strokeStyle = pal.axis;
  ctx.beginPath();
  const cx = Math.round(w / 2) + 0.5;
  const cy = Math.round(h / 2) + 0.5;
  for (let i = 0; i <= 50; i++) {
    const tx = Math.round((w * i) / 50) + 0.5;
    ctx.moveTo(tx, cy - 3);
    ctx.lineTo(tx, cy + 3);
  }
  for (let j = 0; j <= 40; j++) {
    const ty = Math.round((h * j) / 40) + 0.5;
    ctx.moveTo(cx - 3, ty);
    ctx.lineTo(cx + 3, ty);
  }
  ctx.stroke();

  // channel levels
  const ch1Hi = h * 0.2;
  const ch1Lo = h * 0.36;
  const ch2Lo = h * 0.82;
  const ch2Hi = h * 0.62;

  const P = run ? run.outcome.period : period;

  // ---- CH1: Modbus traffic ----
  ctx.save();
  ctx.shadowColor = pal.ch1;
  ctx.shadowBlur = 9;
  ctx.strokeStyle = pal.ch1;
  ctx.fillStyle = pal.ch1;
  ctx.lineWidth = 1.6;
  const kStart = Math.floor(t0 / P) - 1;
  const kEnd = Math.ceil(T / P) + 1;
  ctx.beginPath();
  ctx.moveTo(0, ch1Hi);
  const blocks: [number, number, number][] = [];
  for (let k = kStart; k <= kEnd; k++) {
    const s = pollStart(k, P);
    const reqA = s;
    const reqB = s + REQ;
    const resA = reqB + GAP;
    const resB = resA + respLen(P);
    const dropped = run?.dropped.has(k);
    const segs: [number, number][] = [[reqA, reqB]];
    if (!dropped) segs.push([resA, resB]);
    for (const [a, b] of segs) {
      if (b < t0 || a > T) continue;
      const xa = Math.max(0, x(a));
      const xb = Math.min(w, x(b));
      // frozen data repeats the same pattern, live data varies
      const seed = run && run.frozenFrom != null && k >= run.frozenFrom ? run.frozenFrom : k;
      blocks.push([xa, xb, seed * 7 + (a === reqA ? 1 : 2)]);
      ctx.lineTo(xa, ch1Hi);
      ctx.lineTo(xa, ch1Lo);
      ctx.lineTo(xb, ch1Lo);
      ctx.lineTo(xb, ch1Hi);
    }
  }
  ctx.lineTo(w, ch1Hi);
  ctx.stroke();
  // burst texture: thin bit edges inside each frame
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.55;
  for (const [xa, xb, seed] of blocks) {
    const width = xb - xa;
    const n = Math.max(1, Math.floor(width / 1.6));
    ctx.beginPath();
    for (let i = 1; i < n; i++) {
      if (hash(seed * 131 + i) > 0.45) {
        const bx = Math.round(xa + (width * i) / n) + 0.5;
        ctx.moveTo(bx, ch1Hi);
        ctx.lineTo(bx, ch1Lo);
      }
    }
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  // ---- CH2: trip line ----
  ctx.save();
  ctx.shadowColor = pal.ch2;
  ctx.shadowBlur = 10;
  ctx.strokeStyle = pal.ch2;
  ctx.lineWidth = 2;
  ctx.beginPath();
  const trip = run?.trip ?? null;
  if (trip != null && trip <= T) {
    const xt = x(trip);
    ctx.moveTo(0, trip < t0 ? ch2Hi : ch2Lo);
    if (trip >= t0) {
      ctx.lineTo(xt, ch2Lo);
      ctx.lineTo(xt, ch2Hi - 6);
      ctx.lineTo(xt + 3, ch2Hi + 3);
      ctx.lineTo(xt + 6, ch2Hi - 1.5);
      ctx.lineTo(xt + 10, ch2Hi);
    }
    ctx.lineTo(w, ch2Hi);
  } else {
    ctx.moveTo(0, ch2Lo);
    ctx.lineTo(w, ch2Lo);
  }
  ctx.stroke();
  ctx.restore();

  // channel ground markers
  ctx.fillStyle = pal.ch1;
  tri(ctx, 0, ch1Hi);
  ctx.fillStyle = pal.ch2;
  tri(ctx, 0, ch2Lo);

  if (!run) return;

  // ---- live fault marker while running ----
  ctx.font = `500 12px ${pal.font}`;
  ctx.textBaseline = "alphabetic";
  const xf = x(run.fault);
  if (run.fault >= t0 && run.fault <= T) {
    dashed(ctx, xf, h, pal.cursor);
    label(ctx, run.scenario.faultLabel, xf + 7, 20, pal.text, pal.bg);
  }

  if (!frozen) return;

  // ---- measurements once the display stops ----
  const { deadline } = run.scenario;
  if (deadline != null) {
    const xl = x(run.fault + deadline);
    if (xl > 0 && xl < w) {
      ctx.save();
      ctx.strokeStyle = pal.fail;
      ctx.globalAlpha = 0.75;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(Math.round(xl) + 0.5, 0);
      ctx.lineTo(Math.round(xl) + 0.5, h);
      ctx.stroke();
      ctx.restore();
      ctx.textAlign = "right";
      label(ctx, `${deadline} ms limit`, xl - 7, h - 12, pal.fail, pal.bg);
      ctx.textAlign = "left";
    }
  }

  // lost replies
  run.dropped.forEach((k) => {
    const t = pollStart(k, P) + REQ + GAP + respLen(P) / 2;
    if (t < t0 || t > T) return;
    const xd = x(t);
    ctx.save();
    ctx.strokeStyle = pal.fail;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const y = ch1Lo + 14;
    ctx.moveTo(xd - 4, y - 4);
    ctx.lineTo(xd + 4, y + 4);
    ctx.moveTo(xd + 4, y - 4);
    ctx.lineTo(xd - 4, y + 4);
    ctx.stroke();
    ctx.restore();
  });

  if (trip != null && trip >= t0 && trip <= T) {
    const xt = x(trip);
    dashed(ctx, xt, h, pal.cursor);
    label(ctx, run.scenario.kind === "noise" ? "nuisance trip" : "trip", xt + 7, 40, pal.text, pal.bg);
    if (run.outcome.measured && run.outcome.tripAfter != null) {
      const y = h * 0.5;
      ctx.save();
      ctx.strokeStyle = pal.text;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(xf + 4, y);
      ctx.lineTo(xt - 4, y);
      ctx.moveTo(xf + 9, y - 5);
      ctx.lineTo(xf + 4, y);
      ctx.lineTo(xf + 9, y + 5);
      ctx.moveTo(xt - 9, y - 5);
      ctx.lineTo(xt - 4, y);
      ctx.lineTo(xt - 9, y + 5);
      ctx.stroke();
      ctx.restore();
      ctx.font = `600 13px ${pal.font}`;
      ctx.textAlign = "center";
      label(ctx, `${run.outcome.tripAfter.toFixed(1)} ms`, (xf + xt) / 2, y - 9, run.outcome.pass ? pal.pass : pal.fail, pal.bg);
      ctx.textAlign = "left";
    }
  } else if (trip == null && run.scenario.kind !== "noise") {
    ctx.font = `600 13px ${pal.font}`;
    ctx.textAlign = "right";
    label(ctx, "no trip", w - 12, ch2Lo - 12, pal.fail, pal.bg);
    ctx.textAlign = "left";
  }
}

function tri(ctx: CanvasRenderingContext2D, x0: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x0, y - 6);
  ctx.lineTo(x0 + 8, y);
  ctx.lineTo(x0, y + 6);
  ctx.closePath();
  ctx.fill();
}

function dashed(ctx: CanvasRenderingContext2D, xp: number, h: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(Math.round(xp) + 0.5, 0);
  ctx.lineTo(Math.round(xp) + 0.5, h);
  ctx.stroke();
  ctx.restore();
}

function label(ctx: CanvasRenderingContext2D, text: string, xp: number, y: number, color: string, bg: string) {
  const m = ctx.measureText(text);
  const align = ctx.textAlign;
  let bx = xp - 4;
  if (align === "center") bx = xp - m.width / 2 - 4;
  if (align === "right") bx = xp - m.width - 4;
  ctx.fillStyle = bg;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(bx, y - 13, m.width + 8, 18);
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.fillText(text, xp, y);
}

/* ---------- Scenario data from the GridTwin README ---------- */

export const heroControllers: Controller[] = [
  { id: "original", label: "Original" },
  { id: "round2", label: "After round 2" },
  { id: "final", label: "Final" },
];

export const heroScenario: Scenario = {
  id: "slow-poll",
  label: "Over-voltage at the slowest allowed polling",
  faultLabel: "over-voltage",
  kind: "ov",
  windowMs: 1000,
  deadline: 500,
  outcomes: {
    original: {
      period: 500,
      tripAfter: 503.4,
      measured: true,
      pass: false,
      summary: "The original controller tripped 503.4 ms after the over-voltage: 3.4 ms too late.",
    },
    round2: {
      period: 400,
      tripAfter: 403.3,
      measured: true,
      pass: true,
      summary: "After round 2 the safety check runs at least every 400 ms: a 403.3 ms trip.",
    },
    final: {
      period: 120,
      tripAfter: 123.4,
      measured: true,
      pass: true,
      summary: "The final controller checks every 120 ms and trips in 123.4 ms, with no nuisance trips on a noisy line.",
    },
  },
};

export const campaignControllers: Controller[] = [
  { id: "before", label: "Before the fix" },
  { id: "after", label: "After the fix" },
];

export type Round = { n: number; title: string; finding: string; fix: string; scenario: Scenario };

export const rounds: Round[] = [
  {
    n: 1,
    title: "Frozen data hides an over-voltage",
    finding: "The controller never checked the BMS freshness counter, so frozen data hid a real over-voltage.",
    fix: "Trip if the counter stops changing for 0.35 s.",
    scenario: {
      id: "r1",
      label: "BMS data freezes during an over-voltage",
      faultLabel: "data freezes",
      kind: "frozen",
      windowMs: 3600,
      deadline: 500,
      outcomes: {
        before: { period: 200, tripAfter: null, measured: false, pass: false, readout: "None in 3 s", summary: "No trip in 3 seconds, 4 runs out of 4. The real cell sat at 3795 mV." },
        after: { period: 200, tripAfter: 380, measured: false, pass: true, readout: "Before the limit", summary: "The patched controller trips before the cell crosses the limit." },
      },
    },
  },
  {
    n: 2,
    title: "The fixer's own claim was wrong",
    finding: "At the slowest allowed polling (500 ms), a healthy link misses the 500 ms deadline. The attacker didn't trust the fixer's code comment and measured it.",
    fix: "Cap the safety-check period at 400 ms.",
    scenario: {
      id: "r2",
      label: "Over-voltage at 500 ms polling, worst-case timing",
      faultLabel: "over-voltage",
      kind: "ov",
      windowMs: 1000,
      deadline: 500,
      outcomes: {
        before: { period: 500, tripAfter: 503.4, measured: true, pass: false, summary: "503.4 ms against a 500 ms deadline, 3 runs out of 3. The judge reproduced it at 503.2 ms." },
        after: { period: 400, tripAfter: 403.3, measured: true, pass: true, summary: "With the check capped at 400 ms the trip lands at 403.3 ms." },
      },
    },
  },
  {
    n: 3,
    title: "An attack nobody suggested",
    finding: "At a 220 ms poll, two dropped replies in a row push the fail-safe past the deadline. A healthy control at the same rate trips in 223.4 ms.",
    fix: "Fail safe on the first missed reply, with a 50 ms serial timeout.",
    scenario: {
      id: "r3",
      label: "Two replies lost at 220 ms polling",
      faultLabel: "over-voltage",
      kind: "drop",
      windowMs: 1000,
      deadline: 500,
      outcomes: {
        before: { period: 220, drops: 2, tripAfter: 547.3, measured: true, pass: false, summary: "Two lost replies delay the trip to 547.3 ms." },
        after: { period: 220, drops: 2, tripAfter: 290, measured: false, pass: true, readout: "Safe", summary: "The patched controller fails safe on the first missed reply." },
      },
    },
  },
  {
    n: 4,
    title: "The agents fixed their own over-correction",
    finding: "Round 3's fix trips on a single lost reply, so ordinary line noise, even 1% loss, would shut a site down. The agents weren't told; the attacker found it.",
    fix: "Fail safe only after 0.40 s without fresh data, and run safety checks every 120 ms.",
    scenario: {
      id: "r4",
      label: "1% of replies lost, no over-voltage",
      faultLabel: "line noise",
      kind: "noise",
      windowMs: 1500,
      deadline: null,
      outcomes: {
        before: { period: 50, tripAfter: 170, measured: false, pass: false, readout: "Nuisance trip", summary: "A single lost reply trips a healthy site: 5 runs out of 5." },
        after: { period: 120, tripAfter: null, measured: false, pass: true, readout: "None, correctly", summary: "No nuisance trip, and the worst-case trip for a real fault is 123.4 ms." },
      },
    },
  },
  {
    n: 5,
    title: "Nothing got through",
    finding: "Six more attacks: long delays, a 10-reply burst, and 5% loss with 5% CRC errors together.",
    fix: "No fix needed. All held.",
    scenario: {
      id: "r5",
      label: "A burst of 10 lost replies",
      faultLabel: "over-voltage",
      kind: "drop",
      windowMs: 1000,
      deadline: 500,
      outcomes: {
        after: { period: 120, drops: 10, tripAfter: 408.2, measured: true, pass: true, summary: "The 10-reply burst trips in 408.2 ms, inside the deadline." },
      },
    },
  },
];
