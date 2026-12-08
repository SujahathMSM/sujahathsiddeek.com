import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { ProjectMedia } from "@/components/media/ProjectMedia";
import { Diagram } from "@/components/work/Diagram";
import { Playground } from "@/components/playgrounds/Playground";
import { CaseToc } from "@/components/work/CaseToc";
import { writeupName } from "@/content/profile";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.pitch,
    alternates: { canonical: `/work/${p.slug}/` },
    openGraph: { title: `${p.title}: a ${writeupName.one} by Sujahath Siddeek`, description: p.pitch, images: [{ url: "/og-image.png", width: 1200, height: 630 }] },
  };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const index = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(index + 1) % projects.length];

  const sections = [
    ...(p.playground ? [{ id: "playground", label: p.playground.title }] : []),
    { id: "problem", label: "The problem" },
    { id: "approach", label: "How I built it" },
    { id: "results", label: "What happened" },
    { id: "architecture", label: "Architecture" },
  ];

  return (
    <article className="pt-28 md:pt-36">
      <div className="wrap">
        <Link href="/#work" className="mono inline-flex items-center gap-2 text-[0.75rem] text-muted transition-colors hover:text-ink">
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          All work
        </Link>

        <header className="mt-8">
          <p className="mono flex flex-wrap gap-x-4 text-[0.75rem] text-muted">
            <span className="text-amber-ink">{writeupName.one[0].toUpperCase() + writeupName.one.slice(1)}</span>
            <span>{p.when}</span>
            <span>{p.role}</span>
          </p>
          <h1 className="display mt-4 text-[clamp(2.9rem,7.6vw,7.4rem)] [hyphens:manual]">{p.title}</h1>
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
            <div>
              <p className="max-w-[52ch] text-[1.15rem] leading-relaxed text-ink-2 md:text-[1.3rem]">{p.pitch}</p>
              {p.context ? <p className="mt-3 text-[0.95rem] text-muted">{p.context}</p> : null}
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              {p.links.map((l, i) => (
                <a key={l.href} href={l.href} className={i === 0 ? "btn btn-amber" : "btn"}>{l.label}</a>
              ))}
              {p.privateNote ? <span className="btn pointer-events-none border-dashed text-muted">{p.privateNote}</span> : null}
            </div>
          </div>
        </header>

        <div className="mt-14 md:mt-20">
          <ProjectMedia media={p.media} priority />
        </div>

        <dl className="mt-14 grid gap-8 border-y border-line py-10 sm:grid-cols-3">
          {p.metrics.map((m) => (
            <div key={m.label} className="flex flex-col">
              <dt className="order-2 mt-2 max-w-[30ch] text-[0.95rem] text-muted">{m.label}</dt>
              <dd className="mono text-[clamp(1.8rem,3.4vw,3rem)] font-[560] leading-none text-amber-ink">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {p.playground ? (
      <section id="playground" className="mt-20 border-y border-line bg-bg-2 py-20 md:mt-28 md:py-28" aria-labelledby="pg-title">
        <div className="wrap">
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end">
            <h2 id="pg-title" className="display text-[clamp(2.2rem,4.8vw,4.4rem)]">{p.playground.title}</h2>
            <p className="max-w-[56ch] text-ink-2 md:justify-self-end">{p.playground.intro}</p>
          </div>
          <div className="mt-12">
            <Playground id={p.playground.id} />
          </div>
        </div>
      </section>
      ) : null}

      <div className={`wrap grid gap-12 py-20 md:py-28 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20${p.playground ? "" : " mt-6"}`}>
        <CaseToc sections={sections} />
        <div className="min-w-0 max-w-[74ch] space-y-20">
          <section id="problem" aria-labelledby="h-problem">
            <h2 id="h-problem" className="text-[clamp(1.7rem,3vw,2.4rem)] font-[740] tracking-[-0.02em] [font-stretch:112%]">The problem</h2>
            <div className="mt-5 space-y-4 text-[1.08rem] leading-relaxed text-ink-2">
              {p.problem.map((t) => <p key={t}>{t}</p>)}
            </div>
          </section>

          <section id="approach" aria-labelledby="h-approach">
            <h2 id="h-approach" className="text-[clamp(1.7rem,3vw,2.4rem)] font-[740] tracking-[-0.02em] [font-stretch:112%]">How I built it</h2>
            <div className="mt-5 space-y-4 text-[1.08rem] leading-relaxed text-ink-2">
              {p.approach.map((t) => <p key={t}>{t}</p>)}
            </div>
          </section>

          <section id="results" aria-labelledby="h-results">
            <h2 id="h-results" className="text-[clamp(1.7rem,3vw,2.4rem)] font-[740] tracking-[-0.02em] [font-stretch:112%]">What happened</h2>
            <ul className="mt-6 space-y-4">
              {p.results.map((t) => (
                <li key={t} className="flex gap-4 text-[1.05rem] leading-relaxed text-ink-2">
                  <span className="mt-[0.62em] h-1.5 w-1.5 flex-none rounded-full bg-amber" aria-hidden="true" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            {p.pullQuote ? (
              <figure className="mt-12 border-l-2 border-amber pl-6">
                <blockquote className="text-[clamp(1.6rem,3vw,2.3rem)] font-[300] leading-tight tracking-[-0.02em] [font-stretch:84%]">{p.pullQuote.text}</blockquote>
                <figcaption className="mono mt-3 text-[0.72rem] text-muted">{p.pullQuote.source}</figcaption>
              </figure>
            ) : null}
          </section>

          <section id="architecture" aria-labelledby="h-arch">
            <h2 id="h-arch" className="text-[clamp(1.7rem,3vw,2.4rem)] font-[740] tracking-[-0.02em] [font-stretch:112%]">Architecture</h2>
            <div className="diagram panel mt-6 p-4 md:p-6" tabIndex={0} aria-label="Architecture diagram, scrolls sideways on small screens">
              <Diagram spec={p.diagram} id={`d-${p.slug}`} title={`Architecture of ${p.title}`} />
            </div>
            {p.extraMedia?.length ? (
              <div className="mt-10 space-y-10">
                {p.extraMedia.map((m, i) => <ProjectMedia key={i} media={m} />)}
              </div>
            ) : null}
            <ul className="mt-10 flex flex-wrap gap-1.5" aria-label="Stack">
              {p.stack.map((s) => <li key={s} className="tag">{s}</li>)}
            </ul>
          </section>
        </div>
      </div>

      <Link href={`/work/${next.slug}/`} className="group block border-t border-line transition-colors hover:bg-bg-2">
        <div className="wrap flex flex-col gap-3 py-16 md:flex-row md:items-end md:justify-between md:py-24">
          <div>
            <p className="mono text-[0.75rem] text-muted">Next {writeupName.one}</p>
            <p className="display mt-3 text-[clamp(2.4rem,6vw,5.6rem)] transition-colors group-hover:text-amber-ink">{next.title}</p>
          </div>
          <p className="max-w-[40ch] text-ink-2">{next.short}</p>
        </div>
      </Link>
    </article>
  );
}
