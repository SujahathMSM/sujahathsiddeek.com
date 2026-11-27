/* A browser version of some of the Energy Bill Extractor's checks.
   The model reads values as printed; these functions decide if they add up. */

export type Bill = {
  supplier: string;
  account: string;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string;
  days: number;
  mpan: string; // 13-digit MPAN core, spaces allowed
  prevReading: number;
  currReading: number;
  usedKwh: number;
  unitRateP: number; // pence per kWh
  standingP: number; // pence per day
  energyCharge: number; // pounds
  standingCharge: number;
  subtotal: number;
  vat: number;
  total: number;
};

// Values printed on one of the project's synthetic sample bills.
export const sampleBill: Bill = {
  supplier: "Tidewell Energy",
  account: "11400047",
  periodStart: "2026-06-15",
  periodEnd: "2026-07-15",
  days: 31,
  mpan: "13 9575 0931 680",
  prevReading: 24725,
  currReading: 25098,
  usedKwh: 373,
  unitRateP: 23.78,
  standingP: 53.35,
  energyCharge: 88.7,
  standingCharge: 16.54,
  subtotal: 105.24,
  vat: 5.26,
  total: 110.5,
};

export type CheckResult = { id: string; label: string; ok: boolean; detail: string; fields: (keyof Bill)[] };

const PRIMES = [3, 5, 7, 13, 17, 19, 23, 29, 31, 37, 41, 43];

/** The MPAN core check digit: weighted sum of the first 12 digits, mod 11, mod 10. */
export function mpanCheck(raw: string): { valid: boolean; expected?: number; reason?: string } {
  const digits = raw.replace(/\s+/g, "");
  if (!/^\d{13}$/.test(digits)) return { valid: false, reason: "An MPAN core has 13 digits." };
  const sum = PRIMES.reduce((acc, p, i) => acc + p * Number(digits[i]), 0);
  const expected = (sum % 11) % 10;
  return { valid: expected === Number(digits[12]), expected };
}

const pounds = (n: number) => `£${n.toFixed(2)}`;
const near = (a: number, b: number) => Math.abs(a - b) <= 0.02 + 1e-9;

function daysBetween(start: string, end: string) {
  const a = Date.parse(`${start}T00:00:00Z`);
  const b = Date.parse(`${end}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return NaN;
  return Math.round((b - a) / 86_400_000) + 1; // both dates included, as printed on UK bills
}

export function runChecks(b: Bill): CheckResult[] {
  const m = mpanCheck(b.mpan);
  const span = daysBetween(b.periodStart, b.periodEnd);
  const diff = b.currReading - b.prevReading;
  const energy = (b.usedKwh * b.unitRateP) / 100;
  const standing = (b.days * b.standingP) / 100;
  return [
    {
      id: "mpan",
      label: "MPAN check digit",
      ok: m.valid,
      detail: m.valid ? "Check digit is valid." : m.reason ?? `The last digit should be ${m.expected}.`,
      fields: ["mpan"],
    },
    {
      id: "period",
      label: "Billing period matches its dates",
      ok: span === b.days,
      detail: span === b.days ? `${b.days} days.` : `The dates span ${Number.isNaN(span) ? "an unreadable range" : `${span} days`}, the bill says ${b.days}.`,
      fields: ["periodStart", "periodEnd", "days"],
    },
    {
      id: "readings",
      label: "Meter readings match usage",
      ok: diff === b.usedKwh,
      detail: diff === b.usedKwh ? `${b.currReading} − ${b.prevReading} = ${b.usedKwh} kWh.` : `Readings differ by ${diff} kWh but usage is ${b.usedKwh} kWh.`,
      fields: ["prevReading", "currReading", "usedKwh"],
    },
    {
      id: "energy",
      label: "Energy charge = usage × unit rate",
      ok: near(energy, b.energyCharge),
      detail: near(energy, b.energyCharge) ? `${pounds(energy)}.` : `${b.usedKwh} kWh × ${b.unitRateP}p is ${pounds(energy)}, the bill says ${pounds(b.energyCharge)}.`,
      fields: ["usedKwh", "unitRateP", "energyCharge"],
    },
    {
      id: "standing",
      label: "Standing charge = days × daily rate",
      ok: near(standing, b.standingCharge),
      detail: near(standing, b.standingCharge) ? `${pounds(standing)}.` : `${b.days} days × ${b.standingP}p is ${pounds(standing)}, the bill says ${pounds(b.standingCharge)}.`,
      fields: ["days", "standingP", "standingCharge"],
    },
    {
      id: "subtotal",
      label: "Charges add up",
      ok: near(b.energyCharge + b.standingCharge, b.subtotal),
      detail: near(b.energyCharge + b.standingCharge, b.subtotal) ? `${pounds(b.subtotal)} before VAT.` : `Charges add to ${pounds(b.energyCharge + b.standingCharge)}, the bill says ${pounds(b.subtotal)}.`,
      fields: ["energyCharge", "standingCharge", "subtotal"],
    },
    {
      id: "vat",
      label: "VAT is 5% of the subtotal",
      ok: near(b.subtotal * 0.05, b.vat),
      detail: near(b.subtotal * 0.05, b.vat) ? `${pounds(b.vat)}.` : `5% of ${pounds(b.subtotal)} is ${pounds(b.subtotal * 0.05)}, the bill says ${pounds(b.vat)}.`,
      fields: ["subtotal", "vat"],
    },
    {
      id: "total",
      label: "Total = subtotal + VAT",
      ok: near(b.subtotal + b.vat, b.total),
      detail: near(b.subtotal + b.vat, b.total) ? `${pounds(b.total)}.` : `Subtotal plus VAT is ${pounds(b.subtotal + b.vat)}, the bill says ${pounds(b.total)}.`,
      fields: ["subtotal", "vat", "total"],
    },
  ];
}
