"use client";

import { usePathname, useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import { projects } from "@/content/projects";
import { profile, writeupName } from "@/content/profile";
import { setPaletteOpen, usePaletteOpen } from "./palette-store";
import { copyText } from "./copy";
import { FOCUS_EVENT } from "@/lib/work-events";

export function CommandPalette() {
  const open = usePaletteOpen();
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();


  const run = (fn: () => void) => {
    setPaletteOpen(false);
    // let the dialog close before navigating, so focus restores cleanly
    setTimeout(fn, 10);
  };
  const go = (href: string) => run(() => router.push(href));
  // set the work filter in place on the home page, or open home with it
  const showWork = (focus: string) =>
    run(() => {
      if (pathname === "/") {
        window.dispatchEvent(new CustomEvent(FOCUS_EVENT, { detail: focus }));
        document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
      } else {
        router.push(focus === "all" ? "/#work" : `/?hiring=${focus}#work`);
      }
    });
  const openExternal = (href: string) => run(() => window.open(href, "_blank", "noopener"));

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setPaletteOpen}
      label="Go to a page or run an action"
      overlayClassName="cmdk-overlay"
      contentClassName="cmdk-dialog"
      loop
      filter={filter}
    >
      <Command.Input placeholder="Search projects, sections and actions" />
      <Command.List>
        <Command.Empty>Nothing matches. Try “GridTwin” or “email”.</Command.Empty>

        <Command.Group heading="Go to">
          <Item onSelect={() => go("/")} hint="Home">Home</Item>
          <Item onSelect={() => go("/#work")}>Selected work</Item>
          <Item onSelect={() => go("/#stack")}>Stack</Item>
          <Item onSelect={() => go("/#experience")}>Experience</Item>
          <Item onSelect={() => go("/services/")} value="Services freelance hire work with me">Services</Item>
          <Item onSelect={() => go("/#approach")}>How I build</Item>
          <Item onSelect={() => go("/#contact")}>Contact</Item>
        </Command.Group>

        <Command.Group heading={writeupName.many[0].toUpperCase() + writeupName.many.slice(1)}>
          {projects.map((p) => (
            <Item key={p.slug} value={`${p.title} ${p.short} ${p.pitch} ${p.stack.join(" ")}`} onSelect={() => go(`/work/${p.slug}/`)} hint={p.short}>
              {p.title}
            </Item>
          ))}
        </Command.Group>

        <Command.Group heading="Show work for">
          <Item onSelect={() => showWork("ai")} value="AI engineering roles work filter hiring">AI engineering roles</Item>
          <Item onSelect={() => showWork("backend")} value="Backend roles work filter hiring">Backend roles</Item>
          <Item onSelect={() => showWork("hardware")} value="Hardware and IoT roles embedded work filter hiring">Hardware and IoT roles</Item>
          <Item onSelect={() => showWork("infra")} value="Infrastructure and DevOps roles work filter hiring">Infrastructure and DevOps roles</Item>
          <Item onSelect={() => showWork("all")} value="All projects work everything filter">All projects</Item>
        </Command.Group>

        <Command.Group heading="Actions">
          <Item onSelect={() => run(() => copyText(profile.email, "Email copied"))} hint={profile.email}>Copy email address</Item>
          <Item onSelect={() => run(() => (window.location.href = `mailto:${profile.email}`))}>Write an email</Item>
          <Item onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))} hint={resolvedTheme === "dark" ? "Dark now" : "Light now"}>
            Switch to {resolvedTheme === "dark" ? "light" : "dark"} theme
          </Item>
          <Item onSelect={() => openExternal(profile.github)} hint="SujahathMSM">Open GitHub</Item>
          <Item onSelect={() => openExternal(profile.linkedin)}>Open LinkedIn</Item>
          {profile.cvUrl ? <Item onSelect={() => run(() => downloadCv())} hint="Europass PDF">Download CV</Item> : null}
        </Command.Group>
      </Command.List>
      <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs text-muted">
        <span className="flex items-center gap-1.5"><kbd>↑</kbd><kbd>↓</kbd> to move, <kbd>↵</kbd> to open</span>
        <span className="flex items-center gap-1.5"><kbd>esc</kbd> to close</span>
      </div>
    </Command.Dialog>
  );
}

function downloadCv() {
  const a = document.createElement("a");
  a.href = profile.cvUrl;
  a.download = profile.cvUrl.split("/").pop() || "cv.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Every typed word must appear; items that start with the first word rank higher. */
function filter(value: string, search: string, keywords?: string[]) {
  const hay = `${value} ${(keywords ?? []).join(" ")}`.toLowerCase();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  if (!words.every((w) => hay.includes(w))) return 0;
  return hay.startsWith(words[0]) ? 1 : 0.5;
}

function Item({ children, onSelect, hint, value }: { children: React.ReactNode; onSelect: () => void; hint?: string; value?: string }) {
  const text = typeof children === "string" ? children : Array.isArray(children) ? children.join("") : "";
  return (
    <Command.Item onSelect={onSelect} value={value ?? text} keywords={hint ? [hint] : undefined}>
      <span>{children}</span>
      {hint ? <span className="cmdk-hint">{hint}</span> : null}
    </Command.Item>
  );
}
