"use client";

import { ThemeProvider } from "next-themes";
import { MotionConfig } from "motion/react";
import { PaletteLoader } from "./PaletteLoader";
import { ToastHost } from "./toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        {children}
        <PaletteLoader />
        <ToastHost />
      </MotionConfig>
    </ThemeProvider>
  );
}
