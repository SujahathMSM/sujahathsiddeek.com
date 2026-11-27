import { profile } from "@/content/profile";
import { cn } from "@/lib/cn";

export function DownloadIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

/** A direct download of the CV PDF. Renders nothing when no CV is set. */
export function CvLink({ className, children, iconOnly = false }: { className?: string; children?: React.ReactNode; iconOnly?: boolean }) {
  if (!profile.cvUrl) return null;
  const file = profile.cvUrl.split("/").pop();
  return (
    <a
      href={profile.cvUrl}
      download={file}
      className={cn(className)}
      aria-label={iconOnly ? `Download CV (${profile.cvLabel})` : undefined}
      title={iconOnly ? `Download CV: ${profile.cvLabel}` : undefined}
    >
      <DownloadIcon />
      {iconOnly ? null : children ?? "Download CV"}
    </a>
  );
}
