import Link from "next/link";
import { now, principles } from "@/content/profile";

export function Approach() {
  return (
    <section id="approach" className="border-t border-line bg-bg-2 py-24 md:py-32" aria-labelledby="approach-title">
      <div className="wrap">
        <h2 id="approach-title" className="display text-[clamp(2.7rem,6.4vw,6rem)]">How I build</h2>
        <div className="mt-14 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line md:grid-cols-2">
          {principles.map((p) => (
            <article key={p.title} className="flex flex-col bg-bg-2 p-7 md:p-10">
              <h3 className="text-[clamp(1.35rem,2.2vw,1.85rem)] font-[720] leading-tight tracking-[-0.015em] [font-stretch:112%]">{p.title}</h3>
              <p className="mt-4 text-[1.05rem] text-ink-2">{p.body}</p>
              <p className="mt-4 border-l-2 border-teal pl-4 text-[0.95rem] text-muted">{p.example}</p>
              <Link href={p.href} className="link mt-6 self-start text-[0.95rem] font-[600]">See it in a project</Link>
            </article>
          ))}
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10">
          <h3 className="text-[1.15rem] font-[700] [font-stretch:108%]">Working on now</h3>
          <ul className="space-y-2 text-ink-2">
            {now.map((n) => (
              <li key={n} className="flex gap-3">
                <span className="mt-[0.7em] h-1.5 w-1.5 flex-none rounded-full bg-teal" aria-hidden="true" />
                {n}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
