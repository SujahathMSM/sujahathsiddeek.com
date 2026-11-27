import Link from "next/link";
import { profile } from "@/content/profile";
import { LocalTime } from "./LocalTime";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="wrap grid gap-8 py-12 md:grid-cols-[1.2fr_1fr_auto] md:items-end">
        <div>
          <p className="text-lg font-[680] [font-stretch:110%]">{profile.name}</p>
          <p className="text-ink-2">{profile.role}, {profile.location}.</p>
        </div>
        <p className="text-ink-2">
          It&apos;s <LocalTime className="mono text-ink" /> in Sri Lanka right now.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 font-[560]">
          <li><a className="link" href={`mailto:${profile.email}`}>Email</a></li>
          <li><a className="link" href={profile.github} rel="me">GitHub</a></li>
          <li><a className="link" href={profile.linkedin} rel="me">LinkedIn</a></li>
          {profile.cvUrl ? <li><a className="link" href={profile.cvUrl} download={profile.cvUrl.split("/").pop()}>CV</a></li> : null}
        </ul>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-3 border-t border-line py-5 text-sm text-muted">
        <p>© 2026 {profile.name}. Built with Next.js, set in Mona Sans and Martian Mono.</p>
        <p className="flex gap-5">
          <a className="hover:text-ink" href="https://github.com/SujahathMSM/SujahathMSM.github.io">Source</a>
          <Link className="hover:text-ink" href="/#top">Back to top</Link>
        </p>
      </div>
    </footer>
  );
}
