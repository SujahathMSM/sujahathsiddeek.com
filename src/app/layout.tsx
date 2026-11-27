import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/site/Providers";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { profile } from "@/content/profile";
import "./globals.css";

const sans = localFont({
  src: "../fonts/mona-sans.woff2",
  variable: "--font-sans",
  weight: "200 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
  fallback: ["ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
});

const mono = localFont({
  src: "../fonts/martian-mono.woff2",
  variable: "--font-mono",
  weight: "100 800",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 112.5%" }],
  fallback: ["ui-monospace", "Cascadia Mono", "Menlo", "Consolas", "monospace"],
});

export const metadata: Metadata = {
  metadataBase: new URL(profile.site),
  title: { default: "Sujahath Siddeek: backend and AI engineer", template: "%s · Sujahath Siddeek" },
  description:
    "Backend and AI engineer in Sri Lanka. FastAPI services, RAG systems and AI agents, measured against real data and real hardware.",
  openGraph: {
    type: "website",
    url: profile.site,
    title: "Sujahath Siddeek: backend and AI engineer",
    description: "FastAPI services, RAG systems and AI agents, measured against real data and real hardware.",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/og-image.png"] },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0e10" },
    { media: "(prefers-color-scheme: light)", color: "#eef1f2" },
  ],
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: profile.legalName,
  jobTitle: "Software Engineer, Backend & AI",
  url: profile.site,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressCountry: "LK" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Moratuwa" },
  sameAs: [profile.github, profile.linkedin],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
        <Providers>
          <a className="skip-link" href="#main">Skip to content</a>
          <Nav />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
