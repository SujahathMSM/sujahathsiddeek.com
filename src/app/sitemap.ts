import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${profile.site}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${profile.site}/services/`, changeFrequency: "monthly", priority: 0.9 },
    ...projects.map((p) => ({ url: `${profile.site}/work/${p.slug}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
