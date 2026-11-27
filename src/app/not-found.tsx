import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[80vh] flex-col justify-center pt-28">
      <div className="scope-panel max-w-xl" aria-hidden="true">
        <div className="scope-head"><span>CH1</span><span className="scope-head-right"><span className="scope-state is-stop">No signal</span></span></div>
        <div className="scope-screen h-40">
          <svg viewBox="0 0 600 160" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            <path d="M0 80 H600" stroke="#FFB547" strokeWidth="2" style={{ filter: "drop-shadow(0 0 6px #FFB547)" }} />
          </svg>
        </div>
      </div>
      <h1 className="display mt-12 text-[clamp(2.6rem,6vw,5rem)]">No signal on this page</h1>
      <p className="mt-5 max-w-[48ch] text-lg text-ink-2">This address doesn&apos;t exist. It may have moved when I rebuilt the site.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-amber">Go to the home page</Link>
        <Link href="/#work" className="btn">See the work</Link>
      </div>
    </section>
  );
}
