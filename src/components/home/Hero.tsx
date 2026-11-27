import Link from "next/link";
import { LocalTime } from "@/components/site/LocalTime";
import { profile } from "@/content/profile";
import { CvLink } from "@/components/site/CvLink";
import { ProofStrip } from "./ProofStrip";
import { SystemMap } from "./SystemMap";

export function Hero() {

  return (
    <section id="top" className="relative overflow-hidden pb-20 pt-28 md:pb-28 md:pt-32" aria-labelledby="hero-title">
      {/* bench light: a warm pool behind the instrument */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%]"
        style={{ background: "radial-gradient(60% 55% at 50% 75%, var(--glow), transparent 70%)" }}
      />

      <div className="wrap relative">
        <div className="hero-fade mono flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[0.72rem] text-muted" style={{ ["--d" as string]: "0s" }}>
          <span className="flex items-center gap-2">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal" />
            </span>
            Available for backend and AI roles
          </span>
          <span>
            {profile.location}, <LocalTime />
          </span>
        </div>

        <h1 id="hero-title" className="mt-7 md:mt-8">
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="hero-line block text-[clamp(2.7rem,8.2vw,8.4rem)] font-[280] leading-[0.95] tracking-[-0.035em] text-ink-2 [font-stretch:76%]" style={{ ["--d" as string]: "0.1s" }}>
              Let the model propose.
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="hero-line block text-[clamp(2.5rem,6.9vw,7.1rem)] font-[800] leading-[0.95] tracking-[-0.04em] [font-stretch:114%]" style={{ ["--d" as string]: "0.22s" }}>
              Let code and hardware decide.
            </span>
          </span>
        </h1>

        <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end" style={{ ["--d" as string]: "0.45s" }}>
          <p className="max-w-[54ch] text-[1.12rem] leading-relaxed text-ink-2 md:text-[1.25rem]">
            I&apos;m Sujahath Siddeek, a backend and AI engineer in Sri Lanka. I build FastAPI services, RAG systems and AI agents, and I check
            them against real data and real hardware before I call them done.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/#work" className="btn btn-amber">See the work</Link>
            <CvLink className="btn" />
            <a href={`mailto:${profile.email}`} className="btn">Email me</a>
          </div>
        </div>

        <div className="hero-fade" style={{ ["--d" as string]: "0.5s" }}>
          <ProofStrip />
        </div>

        <div className="hero-fade mt-12 md:mt-14" style={{ ["--d" as string]: "0.6s" }}>
          <SystemMap />
        </div>
      </div>
    </section>
  );
}
