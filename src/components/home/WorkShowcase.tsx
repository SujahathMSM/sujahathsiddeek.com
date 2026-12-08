"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { focusOrder, projects, type Category, type Project } from "@/content/projects";
import { writeupName } from "@/content/profile";
import { ProjectMedia } from "@/components/media/ProjectMedia";
import { copyText } from "@/components/site/copy";
import { FOCUS_EVENT } from "@/lib/work-events";
import { cn } from "@/lib/cn";

export type Focus = Category | "all";
type View = "story" | "index";


const isFocus = (v: string | null): v is Focus => v === "all" || v === "ai" || v === "backend" || v === "hardware" || v === "infra";

const focuses: { id: Focus; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "ai", label: "AI engineering" },
  { id: "backend", label: "Backend" },
  { id: "hardware", label: "Hardware and IoT" },
  { id: "infra", label: "Infrastructure and DevOps" },
];

export function WorkShowcase() {
  const [active, setActive] = useState(0);
  const [focus, setFocus] = useState<Focus>("all");
  const [view, setView] = useState<View>("story");

  // read ?hiring=ai&view=index on load, and listen for the palette
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const h = q.get("hiring");
    if (isFocus(h)) setFocus(h);
    if (q.get("view") === "index") setView("index");
    const onFocus = (e: Event) => {
      const v = (e as CustomEvent<string>).detail;
      if (isFocus(v)) {
        setFocus(v);
        setActive(0);
      }
    };
    window.addEventListener(FOCUS_EVENT, onFocus);
    return () => window.removeEventListener(FOCUS_EVENT, onFocus);
  }, []);

  // keep the address bar in step, so the current filter can be shared
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const url = new URL(window.location.href);
    if (focus === "all") url.searchParams.delete("hiring");
    else url.searchParams.set("hiring", focus);
    if (view === "story") url.searchParams.delete("view");
    else url.searchParams.set("view", view);
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, [focus, view]);

  const shareLink = () => {
    const url = new URL(window.location.origin + window.location.pathname);
    if (focus !== "all") url.searchParams.set("hiring", focus);
    if (view === "index") url.searchParams.set("view", "index");
    url.hash = "work";
    copyText(url.toString(), "Link copied");
  };
  const matches = (p: Project) => focus === "all" || p.cats.includes(focus);
  const focusLabel = focus === "all" ? null : focuses.find((f) => f.id === focus)!.label;
  const matchCount = projects.filter(matches).length;

  // most relevant project first for the chosen role, then the rest in site order
  const ordered = useMemo(() => {
    if (focus === "all") return [...projects];
    const rank = (p: Project) => {
      const i = focusOrder[focus].indexOf(p.slug);
      if (i >= 0) return i;
      return p.cats.includes(focus) ? 100 : 1000;
    };
    return [...projects].sort((a, b) => rank(a) - rank(b) || projects.indexOf(a) - projects.indexOf(b));
  }, [focus]);

  // a new role starts the story at its top project
  const pickFocus = (f: Focus) => {
    setFocus(f);
    setActive(0);
  };
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const jump = (i: number) => items.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <section id="work" className="relative border-t border-line py-24 md:py-32" aria-labelledby="work-title">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <h2 id="work-title" className="display text-[clamp(2.7rem,6.4vw,6rem)]">Selected work</h2>
          <p className="max-w-[50ch] text-lg text-ink-2 md:justify-self-end">
            {projects.length} projects. Each {writeupName.one} takes the build apart: the design, the measured results, and on most of them a demo you can run in your browser.
          </p>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-y border-line py-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <p id="focus-label" className="flex-none font-[640] [font-stretch:106%]">What are you hiring for?</p>
            <div className="segmented segmented-chips" role="group" aria-labelledby="focus-label">
              {focuses.map((f) => (
                <button key={f.id} type="button" className="segmented-item" aria-pressed={focus === f.id} onClick={() => pickFocus(f.id)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="mono text-[0.75rem] text-muted" aria-live="polite">
              {focus === "all" ? `${projects.length} projects` : `${matchCount} of ${projects.length} projects match`}
            </p>
            {focus !== "all" ? (
              <button type="button" className="link text-[0.9rem] font-[600]" onClick={shareLink}>
                Copy link to this view
              </button>
            ) : null}
            <div className="segmented sm:ml-auto" role="group" aria-label="Layout">
              <button type="button" className="segmented-item" aria-pressed={view === "story"} onClick={() => setView("story")}>Story</button>
              <button type="button" className="segmented-item" aria-pressed={view === "index"} onClick={() => setView("index")}>Index</button>
            </div>
          </div>
        </div>

        {view === "index" ? <WorkIndex list={ordered} matches={matches} focusLabel={focusLabel} /> : null}

        <div className={cn("mt-14 lg:mt-16 lg:grid lg:grid-cols-[minmax(0,1.32fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24", view === "index" && "hidden lg:hidden")}>
          {/* sticky stage (large screens) */}
          <div className="hidden lg:block">
            <div className="sticky top-28 flex h-[min(calc(100vh-9.5rem),720px)] flex-col">
              <div className="relative min-h-0 flex-1">
                {ordered.map((p, i) => (
                  <div
                    key={p.slug}
                    aria-hidden={i !== active}
                    className={cn(
                      "absolute inset-0 transition-[opacity,transform] duration-700 [transition-timing-function:cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none",
                      i === active ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0",
                    )}
                  >
                    <ProjectMedia media={p.media} active={i === active} layout="stage" />
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-1.5" role="group" aria-label="Jump to a project">
                {ordered.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => jump(i)}
                    aria-label={`Show ${p.title}`}
                    aria-current={i === active ? "true" : undefined}
                    className="group flex h-6 flex-1 items-center"
                  >
                    <span
                      className={cn(
                        "h-[3px] w-full rounded-full transition-[background-color,opacity] duration-300",
                        i === active ? "bg-amber" : "bg-line-2 group-hover:bg-muted",
                        !matches(p) && "opacity-30",
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <ol className="space-y-20 lg:space-y-0">
            {ordered.map((p, i) => (
              <li
                key={p.slug}
                ref={(el) => {
                  items.current[i] = el;
                }}
                data-index={i}
                className="lg:flex lg:min-h-[82vh] lg:items-center"
              >
                <Blurb project={p} dim={i !== active} faded={!matches(p)} matchLabel={focusLabel && matches(p) ? focusLabel : null} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function MatchTag({ label }: { label: string }) {
  return (
    <span className="mono inline-flex items-center gap-1.5 rounded-full border border-amber/60 bg-amber/10 px-2.5 py-0.5 text-[0.7rem] font-[600] text-amber-ink">
      <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
      Matches {label}
    </span>
  );
}

function Blurb({ project: p, dim, faded, matchLabel }: { project: Project; dim: boolean; faded: boolean; matchLabel: string | null }) {
  return (
    <article
      className={cn(
        "transition-[border-color,opacity] duration-500 motion-reduce:transition-none lg:border-l-2 lg:pl-10",
        dim ? "lg:border-line" : "lg:border-amber",
      )}
      aria-labelledby={`w-${p.slug}`}
    >
      <div className="mb-8 lg:hidden">
        <ProjectMedia media={p.media} showCaption={false} />
      </div>
      {matchLabel ? <p className="mb-4"><MatchTag label={matchLabel} /></p> : null}
      <p className="mono flex flex-wrap gap-x-4 text-[0.72rem] text-muted">
        <span>{p.when}</span>
        <span>{p.role}</span>
      </p>
      <h3 id={`w-${p.slug}`} className={cn("display mt-3 text-[clamp(2.1rem,3.5vw,3.4rem)] transition-colors", faded && "text-ink-2")}>
        <Link href={`/work/${p.slug}/`} className="transition-colors hover:text-amber-ink">{p.title}</Link>
      </h3>
      <p className="mt-5 max-w-[46ch] text-[1.08rem] text-ink-2">{p.pitch}</p>
      <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6">
        {p.metrics.map((m) => (
          <div key={m.label} className="flex min-w-0 flex-col">
            <dt className="order-2 mt-1.5 text-[0.8rem] leading-snug text-muted">{m.label}</dt>
            <dd className={cn("mono text-[clamp(1.05rem,1.6vw,1.55rem)] font-[560]", faded ? "text-ink-2" : "text-amber-ink")}>{m.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Built with">
        {p.stack.slice(0, 6).map((s) => (
          <li key={s} className="tag">{s}</li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link href={`/work/${p.slug}/`} className="btn">
          {writeupName.cta}
          <span className="sr-only">: {p.title}</span>
        </Link>
        {p.links[0] ? (
          <a href={p.links[0].href} className="link text-[0.95rem] font-[600]">{p.links[0].label}</a>
        ) : (
          <span className="text-[0.95rem] text-muted">{p.privateNote}</span>
        )}
      </div>
    </article>
  );
}

/** Every project on one screen: what it is, the headline number, the stack.
    With a filter on, the matches come first and the rest sit under "Other projects". */
function WorkIndex({ list, matches, focusLabel }: { list: Project[]; matches: (p: Project) => boolean; focusLabel: string | null }) {
  const groups = focusLabel
    ? [
        { name: `Matches ${focusLabel}`, items: list.filter(matches), dim: false },
        { name: "Other projects", items: list.filter((p) => !matches(p)), dim: true },
      ]
    : [{ name: null as string | null, items: projects, dim: false }];

  return (
    <div className="mt-10">
      {/* table on wider screens */}
      <table className="hidden w-full border-collapse text-left md:table">
        <caption className="sr-only">All projects at a glance</caption>
        <thead>
          <tr className="mono border-b border-line-2 text-[0.72rem] text-muted">
            <th scope="col" className="py-3 pr-6 font-[500]">Project</th>
            <th scope="col" className="py-3 pr-6 font-[500]">Headline result</th>
            <th scope="col" className="py-3 pr-6 font-[500]">Built with</th>
            <th scope="col" className="py-3 font-[500]"><span className="sr-only">Links</span></th>
          </tr>
        </thead>
        {groups.map((g) =>
          g.items.length ? (
            <tbody key={g.name ?? "all"}>
              {g.name ? (
                <tr>
                  <th colSpan={4} scope="rowgroup" className={cn("mono pb-1 pt-7 text-left text-[0.75rem] font-[600]", g.dim ? "text-muted" : "text-amber-ink")}>
                    {g.name}
                  </th>
                </tr>
              ) : null}
              {g.items.map((p) => {
                const m = p.metrics[0];
                return (
                  <tr key={p.slug} className="border-b border-line align-top">
                    <th scope="row" className="max-w-[24rem] py-5 pr-6 font-normal">
                      <Link href={`/work/${p.slug}/`} className={cn("text-[1.15rem] font-[700] leading-tight [font-stretch:108%] hover:text-amber-ink", g.dim && "text-ink-2")}>
                        {p.title}
                      </Link>
                      <span className="mt-1 block text-[0.92rem] text-muted">{p.short}</span>
                    </th>
                    <td className="py-5 pr-6">
                      <span className={cn("mono block text-[1.15rem] font-[600]", g.dim ? "text-ink-2" : "text-amber-ink")}>{m.value}</span>
                      <span className="block max-w-[22ch] text-[0.85rem] leading-snug text-muted">{m.label}</span>
                    </td>
                    <td className="py-5 pr-6">
                      <ul className="flex max-w-[22rem] flex-wrap gap-1.5" aria-label={`${p.title} stack`}>
                        {p.stack.slice(0, 5).map((s) => (
                          <li key={s} className="tag">{s}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="whitespace-nowrap py-5 text-right">
                      <Link href={`/work/${p.slug}/`} className="link text-[0.92rem] font-[600]">
                        {writeupName.cta}
                        <span className="sr-only">: {p.title}</span>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          ) : null,
        )}
      </table>

      {/* compact list on phones */}
      <div className="md:hidden">
        {groups.map((g) =>
          g.items.length ? (
            <section key={g.name ?? "all"} aria-label={g.name ?? "All projects"}>
              {g.name ? (
                <h3 className={cn("mono pb-2 pt-6 text-[0.75rem] font-[600]", g.dim ? "text-muted" : "text-amber-ink")}>{g.name}</h3>
              ) : null}
              <ul className="border-t border-line">
                {g.items.map((p) => {
                  const m = p.metrics[0];
                  return (
                    <li key={p.slug} className="border-b border-line py-5">
                      <Link href={`/work/${p.slug}/`} className="block">
                        <span className={cn("block text-[1.15rem] font-[700] [font-stretch:108%]", g.dim && "text-ink-2")}>{p.title}</span>
                        <span className="mt-0.5 block text-[0.92rem] text-muted">{p.short}</span>
                        <span className="mt-3 flex items-baseline gap-2.5">
                          <span className={cn("mono text-[1.1rem] font-[600]", g.dim ? "text-ink-2" : "text-amber-ink")}>{m.value}</span>
                          <span className="text-[0.85rem] leading-snug text-muted">{m.label}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null,
        )}
      </div>
    </div>
  );
}
