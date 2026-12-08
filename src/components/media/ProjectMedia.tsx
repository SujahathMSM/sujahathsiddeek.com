"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/content/projects";
import { cn } from "@/lib/cn";
import { McpTerminal } from "./McpTerminal";
import { Rs485Visual } from "./Rs485Visual";
import { DistanceGateVisual } from "./DistanceGateVisual";
import { Diagram } from "@/components/work/Diagram";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

type Props = {
  media: Media;
  active?: boolean;
  priority?: boolean;
  className?: string;
  /** "stage" fills a fixed-height box; "natural" keeps the media's own shape */
  layout?: "stage" | "natural";
  showCaption?: boolean;
};

export function ProjectMedia({ media, active = true, priority, className, layout = "natural", showCaption = true }: Props) {
  return (
    <figure className={cn("flex flex-col", layout === "stage" && "h-full", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-[22px] border border-line",
          layout === "stage" && "min-h-0 flex-1",
          "light" in media && media.light ? "bg-[#e9edef]" : "bg-surface",
        )}
        style={{ boxShadow: "var(--shadow)" }}
      >
        {media.kind === "image" ? (
          layout === "stage" ? (
            <Image
              src={media.src}
              alt={media.alt}
              fill
              preload={priority}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className={cn(media.light ? "object-contain p-4 md:p-6" : "object-cover")}
            />
          ) : (
            <Image src={media.src} alt={media.alt} width={media.width} height={media.height} preload={priority} sizes="100vw" className="h-auto w-full" />
          )
        ) : media.kind === "video" ? (
          <AutoVideo src={media.src} poster={media.poster} active={active} stage={layout === "stage"} />
        ) : media.kind === "diagram" ? (
          <div className={cn("diagram flex items-center overflow-x-auto p-4 md:p-8", layout === "stage" && "h-full")} tabIndex={active ? 0 : -1} aria-label={`${media.title}, scrolls sideways on small screens`}>
            <div className="mx-auto w-full min-w-[640px] max-w-[960px]"><Diagram spec={media.spec} id={`m-${media.title.replace(/\W+/g, "-")}`} title={media.title} /></div>
          </div>
        ) : media.id === "mcp-terminal" ? (
          <McpTerminal active={active} />
        ) : media.id === "rs485" ? (
          <Rs485Visual />
        ) : (
          <DistanceGateVisual />
        )}
      </div>
      {showCaption ? <figcaption className="mt-3 max-w-[70ch] text-sm text-muted">{media.caption}</figcaption> : null}
    </figure>
  );
}

function AutoVideo({ src, poster, active, stage }: { src: string; poster: string; active: boolean; stage: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting && e.intersectionRatio > 0.2);
        if (e.isIntersecting) setNear(true);
      },
      { threshold: [0, 0.25], rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (active && visible) el.play().catch(() => {});
    else el.pause();
  }, [active, visible, reduce, near]);

  return (
    <div ref={box} className={cn(stage ? "absolute inset-0" : "aspect-video w-full")}>
      {near ? (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      controls={!!reduce}
      aria-label="Animated explainer of the CGNAT tunnel, from the project repository"
      className={cn("w-full", stage ? "absolute inset-0 h-full object-contain p-4" : "h-auto")}
    />
      ) : null}
    </div>
  );
}
