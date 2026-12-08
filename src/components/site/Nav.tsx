"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { CvLink } from "./CvLink";
import { togglePalette } from "./palette-store";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

const links = [
  { id: "work", label: "Work", href: "/#work" },
  { id: "experience", label: "Experience", href: "/#experience" },
  { id: "services", label: "Services", href: "/services/" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isMac, setIsMac] = useState(true);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // highlight the section in view (home page only)
  useEffect(() => {
    if (!isHome) {
      setActive(pathname.startsWith("/work") ? "work" : pathname.startsWith("/services") ? "services" : null);
      return;
    }
    const sections = links.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    const onTop = () => window.scrollY < 300 && setActive(null);
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [isHome, pathname]);

  const pill = cn(
    "flex h-12 items-center rounded-full border transition-colors duration-300",
    scrolled ? "border-line-2 bg-surface/80 backdrop-blur-xl" : "border-line bg-surface/50 backdrop-blur-md",
  );

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50">
      <div className="wrap flex items-center justify-between gap-3 pt-3">
        <Link
          href="/"
          className={cn(pill, "gap-2.5 pl-2 pr-4 font-[640] text-ink [font-stretch:108%]")}
          aria-label="Sujahath Siddeek, home"
          onClick={(e) => {
            // already on the home page: go back to the top instead of doing nothing
            if (!isHome || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
            if (window.location.hash) history.replaceState(null, "", "/" + window.location.search);
            document.getElementById("main")?.focus({ preventScroll: true });
          }}
        >
          <BrandMark />
          <span className="whitespace-nowrap text-[0.95rem]">Sujahath Siddeek</span>
        </Link>

        <nav aria-label="Main" className={cn(pill, "hidden px-1.5 md:flex")}>
          <ul className="flex items-center">
            {links.map((l) => {
              const isActive = active === l.id;
              return (
                <li key={l.id} className="relative">
                  <Link
                    href={l.href}
                    aria-current={isActive ? "true" : undefined}
                    className={cn("relative z-10 block rounded-full px-4 py-2 text-[0.92rem] font-[560] transition-colors", isActive ? "text-ink" : "text-ink-2 hover:text-ink")}
                  >
                    {l.label}
                  </Link>
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full bg-surface-2 ring-1 ring-line-2"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={cn(pill, "gap-0.5 px-1")}>
          <button
            type="button"
            onClick={togglePalette}
            className="flex h-10 items-center gap-2 rounded-full px-3 text-[0.9rem] font-[560] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m20 20-4.2-4.2" />
            </svg>
            <span className="md:hidden">Menu</span>
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden md:inline-grid" aria-hidden="true">{isMac ? "⌘K" : "Ctrl K"}</kbd>
          </button>
          <CvLink
            iconOnly
            className="hidden h-10 w-10 place-items-center rounded-full text-ink-2 sm:grid transition-colors hover:bg-surface-2 hover:text-ink"
          />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
