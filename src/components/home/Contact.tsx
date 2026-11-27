"use client";

import Link from "next/link";
import { profile } from "@/content/profile";
import { copyText } from "@/components/site/copy";
import { LocalTime } from "@/components/site/LocalTime";
import { DownloadIcon } from "@/components/site/CvLink";
import { TimeOverlap } from "./TimeOverlap";

export function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden border-t border-line py-24 md:py-36" aria-labelledby="contact-title">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(50% 60% at 15% 100%, var(--glow), transparent 70%)" }} />
      <div className="wrap relative">
        <h2 id="contact-title" className="display text-[clamp(2.7rem,6.4vw,6rem)]">Get in touch</h2>
        <p className="mt-6 max-w-[56ch] text-lg text-ink-2">
          I&apos;m looking for backend and AI engineering roles: remote, in the UAE and GCC, or in Europe with relocation. I also take on{" "}
          <Link href="/services/" className="link font-[600]">freelance projects</Link>. Email is the fastest way to reach me.
        </p>
        <p className="mt-12">
          <a
            href={`mailto:${profile.email}`}
            className="text-[clamp(1.5rem,5.2vw,5rem)] [overflow-wrap:anywhere] font-[720] leading-none tracking-[-0.03em] underline decoration-amber decoration-[3px] underline-offset-[0.14em] transition-colors [font-stretch:108%] hover:text-amber-ink"
          >
            {profile.email.split("@")[0]}
            <wbr />@{profile.email.split("@")[1]}
          </a>
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-amber" onClick={() => copyText(profile.email, "Email copied")}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
            </svg>
            Copy email
          </button>
          <a className="btn" href={profile.linkedin} rel="me">LinkedIn</a>
          <a className="btn" href={profile.github} rel="me">GitHub</a>
        </div>
        {profile.cvUrl ? (
          <a
            href={profile.cvUrl}
            download={profile.cvUrl.split("/").pop()}
            className="group mt-12 flex max-w-xl items-center gap-5 rounded-[18px] border border-line-2 bg-surface/60 p-4 pr-6 transition-colors hover:border-amber"
          >
            <span className="relative grid h-[4.5rem] w-14 flex-none place-items-end rounded-md border border-line-2 bg-surface-2 p-1.5" aria-hidden="true">
              <span className="absolute inset-x-2 top-2 h-1 rounded bg-[#1f4e9c]" />
              <span className="absolute inset-x-2 top-5 h-0.5 rounded bg-line-2" />
              <span className="absolute inset-x-2 top-7 h-0.5 w-6 rounded bg-line-2" />
              <span className="absolute inset-x-2 top-9 h-0.5 rounded bg-line-2" />
              <span className="mono rounded bg-amber px-1 text-[0.55rem] font-[700] text-[var(--on-amber)]">PDF</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[1.1rem] font-[680] [font-stretch:106%]">Download my CV</span>
              <span className="block text-[0.92rem] text-muted">{profile.cvLabel}. Updated November 2026.</span>
            </span>
            <span className="grid h-11 w-11 flex-none place-items-center rounded-full border border-line-2 transition-colors group-hover:border-amber group-hover:bg-amber group-hover:text-[var(--on-amber)]">
              <DownloadIcon />
            </span>
          </a>
        ) : null}
        <TimeOverlap />
        <p className="mono mt-8 text-[0.75rem] text-muted">
          {profile.location}, local time <LocalTime className="text-ink" />
        </p>
      </div>
    </section>
  );
}
