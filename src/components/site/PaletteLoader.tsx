"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { setPaletteOpen, togglePalette, usePaletteOpen } from "./palette-store";

const CommandPalette = dynamic(() => import("./CommandPalette").then((m) => m.CommandPalette), { ssr: false });

/** Keyboard shortcuts are always on; the palette's code loads on first use. */
export function PaletteLoader() {
  const open = usePaletteOpen();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (open) setLoaded(true);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        togglePalette();
        return;
      }
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    // load and mount it (closed) when the browser is idle, so the first open is instant
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const warm = () => import("./CommandPalette").then(() => setLoaded(true));
    const id = w.requestIdleCallback ? w.requestIdleCallback(warm) : window.setTimeout(warm, 2500);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (!w.requestIdleCallback) clearTimeout(id);
    };
  }, []);

  return loaded ? <CommandPalette /> : null;
}
