import type { Metadata } from "next";
import Link from "next/link";
import { process, services, servicesIntro, type Service } from "@/content/services";
import { getProject } from "@/content/projects";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Services",
  description: "Freelance backend, AI, IoT and DevOps work by Sujahath Siddeek, plus AI videos and social media posts.",
  alternates: { canonical: "/services/" },
};

const enquiry = `mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(
  "Hi Sujahath,\n\nWhat I need:\n\nRough timeline:\n\nAnything else:\n",
)}`;

function ServiceRow({ s }: { s: Service }) {
  return (
    <li className="grid gap-6 border-t border-line py-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] md:gap-12 md:py-12">
      <div>
        <h3 id={`svc-${s.id}`} className="text-[clamp(1.5rem,2.4vw,2.1rem)] font-[720] leading-tight tracking-[-0.015em] [font-stretch:110%]">
          {s.name}
        </h3>
        <p className="mt-3 max-w-[40ch] text-ink-2">{s.forWho}</p>
      </div>
      <div className="min-w-0">
        <ul className="space-y-2.5" aria-label={`What ${s.name.toLowerCase()} includes`}>
          {s.includes.map((x) => (
            <li key={x} className="flex gap-3.5 text-ink-2">
              <span className="mt-[0.62em] h-1.5 w-1.5 flex-none rounded-full bg-amber" aria-hidden="true" />
              <span>{x}</span>
            </li>
          ))}
        </ul>
        {s.proof?.length ? (
          <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <span className="mono text-[0.72rem] text-muted">Done before in</span>
            {s.proof.map((slug) => {
              const p = getProject(slug);
              return p ? (
                <Link key={slug} href={`/work/${slug}/`} className="link font-[600]">
                  {p.title}
                </Link>
              ) : null;
            })}
          </div>
        ) : null}
        {s.background ? <p className="mt-6 max-w-[60ch] text-[0.95rem] text-muted">{s.background}</p> : null}
      </div>
    </li>
  );
}

export default function ServicesPage() {
  const engineering = services.filter((s) => s.group === "engineering");
  const content = services.filter((s) => s.group === "content");

  return (
    <>
      <section className="pb-12 pt-32 md:pb-16 md:pt-40" aria-labelledby="services-title">
        <div className="wrap">
          <h1 id="services-title" className="display text-[clamp(2.9rem,7.4vw,7rem)]">Work with me</h1>
          <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <p className="max-w-[56ch] text-[1.15rem] leading-relaxed text-ink-2 md:text-[1.25rem]">{servicesIntro}</p>
            <div className="flex flex-wrap gap-3">
              <a href={enquiry} className="btn btn-amber">Tell me about your project</a>
              <Link href="/#work" className="btn">See the work</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-8" aria-labelledby="eng-title">
        <div className="wrap">
          <h2 id="eng-title" className="mono text-[0.78rem] text-muted">Engineering</h2>
          <ul className="mt-4 border-b border-line">
            {engineering.map((s) => (
              <ServiceRow key={s.id} s={s} />
            ))}
          </ul>
        </div>
      </section>

      {content.length ? (
        <section className="pb-8 pt-12" aria-labelledby="content-title">
          <div className="wrap">
            <h2 id="content-title" className="mono text-[0.78rem] text-muted">Content</h2>
            <ul className="mt-4 border-b border-line">
              {content.map((s) => (
                <ServiceRow key={s.id} s={s} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="border-t border-line py-20 md:py-28" aria-labelledby="process-title">
        <div className="wrap">
          <h2 id="process-title" className="display text-[clamp(2.2rem,4.6vw,4rem)]">How a project runs</h2>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {process.map((step, i) => (
              <li key={step.title} className="bg-bg p-6 md:p-7">
                <span className="mono text-[0.78rem] text-amber-ink">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-[1.15rem] font-[700] leading-snug [font-stretch:106%]">{step.title}</h3>
                <p className="mt-2.5 text-[0.95rem] text-ink-2">{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-[60ch] text-[0.95rem] text-muted">Every project is quoted after we agree the scope, so the price matches the work.</p>
        </div>
      </section>

      <section className="border-t border-line py-20 md:py-28" aria-labelledby="start-title">
        <div className="wrap grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <h2 id="start-title" className="display text-[clamp(2.2rem,4.6vw,4rem)]">Have a project in mind?</h2>
            <p className="mt-5 max-w-[52ch] text-lg text-ink-2">
              Send a few lines about what you need and roughly when. I reply from {profile.location} (UTC+5:30).
            </p>
          </div>
          <a href={enquiry} className="btn btn-amber">Tell me about your project</a>
        </div>
      </section>
    </>
  );
}
