import Link from "next/link";
import { proof } from "@/content/profile";

/** The three numbers a recruiter should see before scrolling. */
export function ProofStrip() {
  return (
    <ul className="mt-12 grid border-y border-line sm:grid-cols-3 md:mt-14" aria-label="Measured results">
      {proof.map((p, i) => (
        <li key={p.label} className={i > 0 ? "border-t border-line sm:border-l sm:border-t-0" : undefined}>
          <Link href={p.href} className="group block h-full px-1 py-5 transition-colors sm:px-6 sm:first:pl-0 hover:bg-surface/50">
            <span className="mono flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[clamp(1.5rem,2.4vw,2.05rem)] font-[600] leading-none text-amber-ink">{p.after}</span>
              <span className="text-[0.9rem] text-muted">{p.before}</span>
            </span>
            <span className="mt-2.5 block text-[0.95rem] leading-snug text-ink-2">{p.label}</span>
            <span className="mt-1 block text-[0.82rem] text-muted transition-colors group-hover:text-amber-ink">{p.where}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
