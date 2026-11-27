import { moreProjects } from "@/content/projects";

export function MoreWork() {
  return (
    <section className="pb-24 md:pb-32" aria-labelledby="more-title">
      <div className="wrap">
        <h2 id="more-title" className="text-[1.5rem] font-[700] [font-stretch:110%]">Smaller and in-progress work</h2>
        <ul className="mt-6 border-b border-line">
          {moreProjects.map((m) => (
            <li key={m.title} className="grid gap-2 border-t border-line py-6 md:grid-cols-[16rem_minmax(0,1fr)_9rem] md:gap-10">
              <div>
                <h3 className="font-[650] [font-stretch:106%]">{m.title}</h3>
                {"status" in m && m.status ? <p className="mono mt-1 text-[0.7rem] text-muted">{m.status}</p> : null}
              </div>
              <p className="max-w-[68ch] text-ink-2">{m.text}</p>
              <div className="md:text-right">
                {"href" in m && m.href ? (
                  <a className="link text-[0.95rem] font-[600]" href={m.href}>Code on GitHub<span className="sr-only">: {m.title}</span></a>
                ) : (
                  <span className="text-[0.95rem] text-muted">{"privateLabel" in m ? m.privateLabel : "Private"}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
