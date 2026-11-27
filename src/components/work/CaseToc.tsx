"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export function CaseToc({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[1]?.id);
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <div className="sticky top-28">
        <p className="mono text-[0.7rem] text-muted">On this page</p>
        <ul className="mt-4 space-y-1 border-l border-line">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? "true" : undefined}
                className={cn(
                  "-ml-px block border-l-2 py-1.5 pl-4 text-[0.92rem] transition-colors",
                  active === s.id ? "border-amber text-ink" : "border-transparent text-muted hover:text-ink",
                )}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
